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
  await NativeBiometric.setCredentials({
    username: BIOMETRIC_USER,
    password: secret,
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
  await NativeBiometric.verifyIdentity({
    reason: 'Xác thực vân tay để mở khóa Zero',
    title: 'Mở khóa Zero',
    subtitle: 'Quét vân tay để truy cập dữ liệu',
    negativeButtonText: 'Hủy'
  });
  const creds = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
  if (!creds?.password) {
    throw new Error('Không tìm thấy thông tin xác thực vân tay.');
  }
  return creds.password;
}
