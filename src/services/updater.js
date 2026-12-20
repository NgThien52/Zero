import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_VERSION_KEY = 'zero_ota_version';
const DEFAULT_APK_URL = 'https://github.com/NgThien52/Zero/releases/latest/download/app-debug.apk';
const VERSION_URL = 'https://ngthien52.github.io/Zero/version.json';

let otaInFlight = false;

/**
 * Notify CapacitorUpdater immediately on startup so the current bundle is marked ready.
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
 * Check GitHub Pages version.json for a newer bundle.zip, download, and apply immediately.
 */
export async function checkAndApplyOtaUpdate(isManual = false, onStatus = null, onToast = null) {
  const report = (msg) => {
    if (typeof onStatus === 'function') onStatus(msg);
  };
  const toast = (msg) => {
    if (typeof onToast === 'function') onToast(msg);
  };

  if (!Capacitor.isNativePlatform()) {
    const msg = 'Bạn đang dùng bản Web Preview (OTA chỉ chạy trên Android).';
    if (isManual) report(msg);
    return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
  }

  if (otaInFlight) {
    return { updated: false, message: 'Đang kiểm tra cập nhật...', apkUrl: DEFAULT_APK_URL };
  }

  otaInFlight = true;
  try {
    if (isManual) report('Đang kiểm tra...');

    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' }
    });

    if (!res.ok) {
      const msg = 'Không thể kiểm tra phiên bản mới.';
      if (isManual) report(msg);
      return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
    }

    const data = await res.json();
    const apkUrl = getApkDownloadUrl(data);
    const remoteVersion = Number(data?.version || 0);
    const currentOtaVersion = Number(localStorage.getItem(OTA_VERSION_KEY) || '0');

    if (!data?.url || !remoteVersion || remoteVersion <= currentOtaVersion) {
      const msg = 'Bạn đang dùng bản mới nhất';
      if (isManual) report(msg);
      return { updated: false, message: msg, apkUrl, version: String(remoteVersion || currentOtaVersion) };
    }

    const downloadingMsg = `Đang tải bản cập nhật mới (v${remoteVersion})...`;
    report(downloadingMsg);
    toast(downloadingMsg);

    const version = await CapacitorUpdater.download({
      url: data.url,
      version: String(remoteVersion)
    });

    localStorage.setItem(OTA_VERSION_KEY, String(remoteVersion));
    const applyingMsg = 'Đang áp dụng bản cập nhật mới...';
    report(applyingMsg);
    toast(applyingMsg);

    await CapacitorUpdater.set(version);
    setTimeout(() => {
      try {
        window.location.reload();
      } catch {
        // Already reloaded by CapacitorUpdater.set
      }
    }, 500);

    return { updated: true, message: `Đã cập nhật bản mới (v${remoteVersion})!`, apkUrl, version: String(remoteVersion) };
  } catch (err) {
    const msg = 'Lỗi kiểm tra cập nhật: ' + (err?.message || String(err));
    if (isManual) report(msg);
    return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
  } finally {
    otaInFlight = false;
  }
}
