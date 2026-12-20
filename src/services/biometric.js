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
    return { available: Boolean(res?.isAvailable), biometryType: res?.biometryType };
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
      return { ok: false, cancelled: false, reason: avail.reason || 'Sinh trắc học không khả dụng.' };
    }

    await NativeBiometric.verifyIdentity({
      reason: 'Xác thực vân tay để mở khóa Zero',
      title: 'Mở khóa Zero',
      subtitle: 'Quét vân tay hoặc chọn nhập PIN / Mật khẩu',
      negativeButtonText: 'Dùng PIN / Mật khẩu'
    });

    const creds = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
    if (!creds?.password) {
      return { ok: false, cancelled: false, reason: 'Chưa lưu thông tin vân tay. Vui lòng nhập PIN/Mật khẩu.' };
    }
    return { ok: true, secret: creds.password };
  } catch (err) {
    const msg = String(err?.message || err || '');
    const cancelled = /cancel|negative|user|dismiss|abort/i.test(msg);
    return {
      ok: false,
      cancelled,
      reason: cancelled ? 'Đã chuyển sang nhập PIN / Mật khẩu.' : 'Không thể xác thực vân tay. Vui lòng nhập PIN / Mật khẩu.'
    };
  }
}
