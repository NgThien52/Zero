import { Capacitor, registerPlugin } from '@capacitor/core';
import { base64ToArrayBufferAsync } from './crypto.js';

const MediaVault = registerPlugin('MediaVault');

const AUTO_DELETE_STORAGE_KEY = 'zero_auto_delete_original';

export function getAutoDeletePref(meta = null) {
  const stored = localStorage.getItem(AUTO_DELETE_STORAGE_KEY);
  if (stored !== null) return stored !== 'false';
  if (meta && typeof meta.autoDeleteOriginal === 'boolean') {
    return meta.autoDeleteOriginal;
  }
  return true; // Default enabled
}

export function setAutoDeletePref(enabled) {
  localStorage.setItem(AUTO_DELETE_STORAGE_KEY, enabled ? 'true' : 'false');
}

export async function pickNativeMedia() {
  return MediaVault.pickMedia();
}

export async function readNativeMediaBytes(uri, name = '', mimeType = '') {
  const res = await MediaVault.readMediaBase64({ uri, name, mimeType });
  if (!res?.data) {
    throw new Error('Không đọc được dữ liệu từ tệp gốc.');
  }
  return {
    buffer: await base64ToArrayBufferAsync(res.data),
    convertedMime: res.convertedMime || '',
    convertedExt: res.convertedExt || ''
  };
}

export async function backupHiddenOriginal({ id, uri, filePath, name }) {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    return await MediaVault.backupHiddenOriginal({ id, uri, filePath, name });
  } catch {
    return null;
  }
}

export async function deleteOriginalMediaBatch(items) {
  if (!Capacitor.isNativePlatform() || !items || !items.length) {
    return { deletedCount: 0, failedCount: 0, errorReason: '', mode: 'none' };
  }
  return MediaVault.deleteMediaBatch({ items });
}

export async function restoreOriginalToGallery({ hiddenFileName, originalPath, name, mimeType }) {
  if (!Capacitor.isNativePlatform() || !hiddenFileName) {
    return { restored: false };
  }
  return MediaVault.restoreOriginalToGallery({ hiddenFileName, originalPath, name, mimeType });
}

export async function purgeHiddenOriginal(hiddenFileName) {
  if (!Capacitor.isNativePlatform() || !hiddenFileName) return;
  try {
    await MediaVault.purgeHiddenOriginal({ hiddenFileName });
  } catch {
    // Ignore
  }
}

export async function checkAllFilesAccess() {
  if (!Capacitor.isNativePlatform()) {
    return { granted: false, sdkInt: 0, unsupported: true };
  }
  try {
    return await MediaVault.hasAllFilesAccess();
  } catch {
    return { granted: false, sdkInt: 0 };
  }
}

export async function openAllFilesAccessSettings() {
  if (!Capacitor.isNativePlatform()) return { opened: false };
  return MediaVault.openAllFilesAccessSettings();
}
