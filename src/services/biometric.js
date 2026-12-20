import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';

const BIOMETRIC_SERVER = 'com.ketsat.baomat.zero';
const BIOMETRIC_USER = 'zero_vault_user';

export async function isBiometricAvailable() {
  if (!Capacitor.isNativePlatform()) {
    return { available: false, reason: 'Chỉ hỗ trợ trên thiết bị Android/iOS.' };
  }
  try {
    const res = await NativeBiometric.isAvailable();
    return {
      available: Boolean(res?.isAvailable),
      biometryType: res?.biometryType,
      errorCode: res?.errorCode
    };
  } catch (err) {
    return { available: false, reason: err?.message || 'Thiết bị không hỗ trợ sinh trắc học.' };
  }
}

export async function saveBiometricSecret(secret) {
  if (!secret) throw new Error('Không có mật khẩu/PIN để lưu.');
  await NativeBiometric.setCredentials({
    username: BIOMETRIC_USER,
    password: String(secret),
    server: BIOMETRIC_SERVER
  });
}

export async function clearBiometricSecret() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await NativeBiometric.deleteCredentials({ server: BIOMETRIC_SERVER });
  } catch {
    // Ignore if not stored
  }
}

export async function authenticateWithBiometric() {
  if (!Capacitor.isNativePlatform()) {
    return { ok: false, cancelled: true, reason: 'Chỉ hỗ trợ trên thiết bị Android.' };
  }
  try {
    const avail = await isBiometricAvailable();
    if (!avail.available) {
      return {
        ok: false,
        cancelled: false,
        reason: avail.reason || `Sinh trắc học chưa sẵn sàng (mã ${avail.errorCode ?? 'N/A'}).`
      };
    }

    await NativeBiometric.verifyIdentity({
      reason: 'Xác thực vân tay để mở khóa Zero',
      title: 'Mở khóa Zero',
      subtitle: 'Chạm cảm biến vân tay',
      negativeButtonText: 'Dùng PIN / Mật khẩu',
      maxAttempts: 5
    });

    const creds = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
    if (!creds?.password) {
      return {
        ok: false,
        cancelled: false,
        reason: 'Chưa có dữ liệu vân tay. Hãy mở khóa bằng PIN/Mật khẩu rồi bật lại vân tay trong Cài đặt.'
      };
    }
    return { ok: true, secret: creds.password };
  } catch (err) {
    const code = err?.code != null ? String(err.code) : '';
    const msg = String(err?.message || err || '');
    const cancelled = code === '16' || /cancel|negative|user|dismiss|abort/i.test(msg);
    if (cancelled) {
      return { ok: false, cancelled: true, reason: 'Đã chuyển sang nhập PIN / Mật khẩu.' };
    }
    if (/no credentials|failed to get credentials/i.test(msg)) {
      return {
        ok: false,
        cancelled: false,
        reason: 'Dữ liệu vân tay chưa được lưu hoặc đã thay đổi. Hãy nhập PIN/Mật khẩu và bật lại vân tay trong Cài đặt.'
      };
    }
    return {
      ok: false,
      cancelled: false,
      reason: `Lỗi vân tay${code ? ' (' + code + ')' : ''}: ${msg || 'Vui lòng nhập PIN / Mật khẩu.'}`
    };
  }
}
