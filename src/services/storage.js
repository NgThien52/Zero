import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import {
  arrayBufferToBase64Async,
  base64ToArrayBuffer,
  base64ToArrayBufferAsync,
  decryptFileFromBase64,
  decryptText,
  encryptFileToBase64,
  encryptText
} from './crypto.js';

const META_FILE = 'vault_meta.json';
const DATA_FILE = 'vault_data.enc';
const DECOY_DATA_FILE = 'decoy_data.enc';
const ENC_DIR = 'vault_files';

const isNative = () => Capacitor.isNativePlatform();

function formatError(err) {
  if (!err) return 'Lỗi không xác định';
  if (typeof err === 'string') return err;
  return err.message || err.errorMessage || JSON.stringify(err);
}

// IndexedDB fallback for web preview
const IDB_NAME = 'KetSatVaultDB';
const IDB_STORE = 'files';

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGet(key) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(key) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function ensureEncDir() {
  if (!isNative()) return;
  try {
    await Filesystem.mkdir({
      path: ENC_DIR,
      directory: Directory.Data,
      recursive: true
    });
  } catch {
    // Directory may already exist
  }
}

/**
 * Verify that a file exists in Directory.Data (or IndexedDB on web) and is non-empty.
 */
async function verifyStoredFile(filePath, isIdb = true) {
  if (isNative()) {
    try {
      const stat = await Filesystem.stat({
        path: filePath,
        directory: Directory.Data
      });
      if (!stat || (typeof stat.size === 'number' && stat.size <= 0)) {
        throw new Error(`Tệp "${filePath}" rỗng hoặc chưa được ghi xuống bộ nhớ.`);
      }
      return stat;
    } catch (err) {
      throw new Error(`Xác minh tệp "${filePath}" thất bại: ${formatError(err)}`);
    }
  } else if (isIdb) {
    const stored = await idbGet(filePath);
    if (!stored || stored.length === 0) {
      throw new Error(`Tệp "${filePath}" không tồn tại trong IndexedDB sau khi ghi.`);
    }
  } else {
    const stored = localStorage.getItem(filePath);
    if (!stored || stored.length === 0) {
      throw new Error(`Dữ liệu "${filePath}" không tồn tại trong localStorage sau khi ghi.`);
    }
  }
}

export async function readMeta() {
  if (isNative()) {
    try {
      const res = await Filesystem.readFile({
        path: META_FILE,
        directory: Directory.Data,
        encoding: Encoding.UTF8
      });
      return JSON.parse(res.data);
    } catch {
      return null;
    }
  } else {
    const raw = localStorage.getItem(META_FILE);
    return raw ? JSON.parse(raw) : null;
  }
}

export async function writeMeta(meta) {
  const json = JSON.stringify(meta);
  try {
    if (isNative()) {
      await Filesystem.writeFile({
        path: META_FILE,
        data: json,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true
      });
      await verifyStoredFile(META_FILE, false);
    } else {
      localStorage.setItem(META_FILE, json);
    }
  } catch (err) {
    throw new Error(`Không thể lưu thông tin Zero (${META_FILE}): ${formatError(err)}`);
  }
}

export async function saveVaultData(key, vaultObj) {
  try {
    const payload = await encryptText(key, JSON.stringify(vaultObj));
    const json = JSON.stringify(payload);
    if (isNative()) {
      await Filesystem.writeFile({
        path: DATA_FILE,
        data: json,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true
      });
      await verifyStoredFile(DATA_FILE, false);
    } else {
      localStorage.setItem(DATA_FILE, json);
    }
  } catch (err) {
    throw new Error(`Không thể lưu danh sách dữ liệu Zero (${DATA_FILE}): ${formatError(err)}`);
  }
}

export async function loadVaultData(key) {
  let raw = null;
  try {
    if (isNative()) {
      const res = await Filesystem.readFile({
        path: DATA_FILE,
        directory: Directory.Data,
        encoding: Encoding.UTF8
      });
      raw = res.data;
    } else {
      raw = localStorage.getItem(DATA_FILE);
    }
  } catch (err) {
    throw new Error(`Không thể đọc dữ liệu Zero (${DATA_FILE}): ${formatError(err)}`);
  }
  if (!raw) return null;
  const payload = JSON.parse(raw);
  const plain = await decryptText(key, payload);
  return JSON.parse(plain);
}

export async function saveDecoyData(key, decoyObj) {
  try {
    const payload = await encryptText(key, JSON.stringify(decoyObj));
    const json = JSON.stringify(payload);
    if (isNative()) {
      await Filesystem.writeFile({
        path: DECOY_DATA_FILE,
        data: json,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true
      });
      await verifyStoredFile(DECOY_DATA_FILE, false);
    } else {
      localStorage.setItem(DECOY_DATA_FILE, json);
    }
  } catch (err) {
    throw new Error(`Không thể lưu dữ liệu két mồi (${DECOY_DATA_FILE}): ${formatError(err)}`);
  }
}

export async function loadDecoyData(key) {
  let raw = null;
  try {
    if (isNative()) {
      const res = await Filesystem.readFile({
        path: DECOY_DATA_FILE,
        directory: Directory.Data,
        encoding: Encoding.UTF8
      });
      raw = res.data;
    } else {
      raw = localStorage.getItem(DECOY_DATA_FILE);
    }
  } catch {
    return null;
  }
  if (!raw) return null;
  const payload = JSON.parse(raw);
  const plain = await decryptText(key, payload);
  return JSON.parse(plain);
}

/**
 * Encrypt an ArrayBuffer, store it as <id>.enc in Directory.Data/vault_files/,
 * and verify the file exists on disk before returning.
 */
export async function saveEncryptedFile(key, fileId, arrayBuffer) {
  const filePath = `${ENC_DIR}/${fileId}.enc`;
  let encBase64;
  try {
    encBase64 = await encryptFileToBase64(key, arrayBuffer);
  } catch (err) {
    throw new Error(`Lỗi mã hóa tệp: ${formatError(err)}`);
  }

  try {
    if (isNative()) {
      await ensureEncDir();
      await Filesystem.writeFile({
        path: filePath,
        data: encBase64,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true
      });
    } else {
      await idbSet(filePath, encBase64);
    }
  } catch (err) {
    throw new Error(`Lỗi ghi tệp mã hóa (${filePath}): ${formatError(err)}`);
  }

  // Verify the encrypted file actually exists and is non-empty
  await verifyStoredFile(filePath, true);
}

/**
 * Read and decrypt <id>.enc from Directory.Data/vault_files/
 */
export async function loadDecryptedFile(key, fileId) {
  const filePath = `${ENC_DIR}/${fileId}.enc`;
  let encBase64 = null;
  try {
    if (isNative()) {
      const res = await Filesystem.readFile({
        path: filePath,
        directory: Directory.Data,
        encoding: Encoding.UTF8
      });
      encBase64 = res.data;
    } else {
      encBase64 = await idbGet(filePath);
    }
  } catch (err) {
    throw new Error(`Không thể đọc tệp mã hóa (${filePath}): ${formatError(err)}`);
  }

  if (!encBase64) {
    throw new Error(`Không tìm thấy tệp mã hóa (${filePath}).`);
  }

  try {
    return await decryptFileFromBase64(key, encBase64);
  } catch (err) {
    throw new Error(`Không thể giải mã tệp (${filePath}): ${formatError(err)}`);
  }
}

export async function deleteEncryptedFile(fileId) {
  const filePath = `${ENC_DIR}/${fileId}.enc`;
  if (isNative()) {
    try {
      await Filesystem.deleteFile({
        path: filePath,
        directory: Directory.Data
      });
    } catch {
      // Ignore if already deleted
    }
  } else {
    await idbDelete(filePath);
  }
}

/**
 * Read a native Android file URI/path (content:// or file://) into an ArrayBuffer.
 */
export async function readNativeFileAsArrayBuffer(nativePathOrUri) {
  const res = await Filesystem.readFile({ path: nativePathOrUri });
  if (!res?.data) {
    throw new Error('Không đọc được dữ liệu từ tệp gốc trên thiết bị.');
  }
  return base64ToArrayBufferAsync(res.data);
}

/**
 * Attempt to delete original file on Android after successful encryption.
 * Works when given a native file URI/path.
 */
export async function tryDeleteOriginalFile(nativePathOrUri) {
  if (!isNative() || !nativePathOrUri) return { deleted: false };
  try {
    await Filesystem.deleteFile({ path: nativePathOrUri });
    return { deleted: true };
  } catch (err) {
    return { deleted: false, error: formatError(err) };
  }
}

/**
 * Export a decrypted file to Android Download folder (or browser download).
 */
export async function exportFileToDownloads(filename, arrayBuffer, mimeType = 'application/octet-stream') {
  try {
    if (isNative()) {
      const base64Data = await arrayBufferToBase64Async(arrayBuffer);
      const targetPath = `Download/KetSatBaoMat/${filename}`;
      try {
        await Filesystem.mkdir({
          path: 'Download/KetSatBaoMat',
          directory: Directory.ExternalStorage,
          recursive: true
        });
      } catch {
        // Ignore if exists
      }
      await Filesystem.writeFile({
        path: targetPath,
        data: base64Data,
        directory: Directory.ExternalStorage,
        recursive: true
      });
      return targetPath;
    } else {
      const blob = new Blob([arrayBuffer], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return filename;
    }
  } catch (err) {
    throw new Error(`Lỗi xuất tệp "${filename}": ${formatError(err)}`);
  }
}

/**
 * Export entire vault (meta + encrypted data + all .enc files) into a single .vault JSON string.
 */
export async function exportFullVault(vaultObj) {
  const meta = await readMeta();
  let dataEnc = null;
  if (isNative()) {
    const res = await Filesystem.readFile({
      path: DATA_FILE,
      directory: Directory.Data,
      encoding: Encoding.UTF8
    });
    dataEnc = res.data;
  } else {
    dataEnc = localStorage.getItem(DATA_FILE);
  }

  const files = {};
  const allFileItems = [...(vaultObj.media || []), ...(vaultObj.docs || [])];
  for (const item of allFileItems) {
    const filePath = `${ENC_DIR}/${item.id}.enc`;
    if (isNative()) {
      try {
        const res = await Filesystem.readFile({
          path: filePath,
          directory: Directory.Data,
          encoding: Encoding.UTF8
        });
        files[item.id] = res.data;
      } catch {
        // Skip missing
      }
    } else {
      const val = await idbGet(filePath);
      if (val) files[item.id] = val;
    }
  }

  const bundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    meta,
    dataEnc,
    files
  };

  const jsonStr = JSON.stringify(bundle);
  const encoder = new TextEncoder();
  const fileName = `zero-backup-${new Date().toISOString().slice(0, 10)}.vault`;
  return exportFileToDownloads(fileName, encoder.encode(jsonStr).buffer, 'application/json');
}

/**
 * Import a .vault backup bundle, restoring meta, encrypted data, and all .enc files.
 */
export async function importFullVault(vaultText) {
  const bundle = JSON.parse(vaultText);
  if (!bundle || !bundle.meta || !bundle.dataEnc) {
    throw new Error('File .vault không hợp lệ.');
  }

  await writeMeta(bundle.meta);

  if (isNative()) {
    await Filesystem.writeFile({
      path: DATA_FILE,
      data: bundle.dataEnc,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      recursive: true
    });
    await verifyStoredFile(DATA_FILE, false);
    await ensureEncDir();
    for (const [id, encBase64] of Object.entries(bundle.files || {})) {
      const filePath = `${ENC_DIR}/${id}.enc`;
      await Filesystem.writeFile({
        path: filePath,
        data: encBase64,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true
      });
      await verifyStoredFile(filePath, true);
    }
  } else {
    localStorage.setItem(DATA_FILE, bundle.dataEnc);
    for (const [id, encBase64] of Object.entries(bundle.files || {})) {
      await idbSet(`${ENC_DIR}/${id}.enc`, encBase64);
    }
  }
}

export { base64ToArrayBuffer };
