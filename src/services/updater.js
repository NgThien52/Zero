import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_VERSION_KEY = 'zero_ota_version';
const DEFAULT_APK_URL = 'https://github.com/NgThien52/Zero/releases/latest/download/app-debug.apk';
const OTA_VERSION_URLS = [
  'https://ngthien52.github.io/Zero/version.json',
  'https://ngthien52.github.io/KetSatApp/version.json'
];

/**
 * Notify CapacitorUpdater that the current bundle booted successfully.
 */
export async function initOtaUpdater() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapacitorUpdater.notifyAppReady();
  } catch {
    // Ignore if running on web or plugin not ready
  }
}

export function getApkDownloadUrl(manifest = null) {
  return manifest?.apkUrl || DEFAULT_APK_URL;
}

/**
 * Check GitHub Pages (gh-pages) version.json for bundle.zip and apply OTA update if newer.
 */
export async function checkForUpdate(isManual = false, onStatus = null) {
  const report = (msg) => {
    if (typeof onStatus === 'function') onStatus(msg);
  };

  if (!Capacitor.isNativePlatform()) {
    const msg = 'Bạn đang dùng bản Web Preview (OTA chỉ chạy trên Android).';
    if (isManual) report(msg);
    return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
  }

  try {
    if (isManual) report('Đang kiểm tra...');

    let manifest = null;
    for (const url of OTA_VERSION_URLS) {
      try {
        const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          manifest = await res.json();
          break;
        }
      } catch {
        // Try next URL
      }
    }

    const apkUrl = getApkDownloadUrl(manifest);

    if (!manifest || !manifest.version || !manifest.url) {
      const msg = 'Chưa tìm thấy thông tin phiên bản mới.';
      if (isManual) report(msg);
      return { updated: false, message: msg, apkUrl };
    }

    const remoteVersion = String(manifest.version);
    const currentVersion = localStorage.getItem(OTA_VERSION_KEY);
    if (currentVersion === remoteVersion) {
      const msg = 'Bạn đang dùng bản mới nhất';
      if (isManual) report(msg);
      return { updated: false, message: msg, apkUrl, version: remoteVersion };
    }

    if (isManual) report('Đang tải bản cập nhật...');
    const bundle = await CapacitorUpdater.download({
      url: manifest.url,
      version: remoteVersion
    });

    localStorage.setItem(OTA_VERSION_KEY, remoteVersion);
    await CapacitorUpdater.set(bundle);
    try {
      window.location.reload();
    } catch {
      // CapacitorUpdater.set already switches bundle
    }
    return { updated: true, message: `Đã cập nhật bản mới (v${remoteVersion})!`, apkUrl, version: remoteVersion };
  } catch (err) {
    const msg = 'Lỗi kiểm tra cập nhật: ' + (err?.message || String(err));
    if (isManual) report(msg);
    return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
  }
}
