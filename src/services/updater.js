import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_VERSION_KEY = 'zero_ota_version';
const DEFAULT_APK_URL = 'https://github.com/NgThien52/Zero/releases/latest/download/Zero.apk';
const VERSION_URL = 'https://github.com/NgThien52/Zero/releases/latest/download/version.json';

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

async function fetchVersionManifest() {
  const url = `${VERSION_URL}?t=${Date.now()}`;
  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.get({ url });
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`HTTP ${response.status}`);
    }
    return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

async function getCurrentOtaVersion() {
  let current = Number(localStorage.getItem(OTA_VERSION_KEY) || '0');
  try {
    const cur = await CapacitorUpdater.current();
    const bundleVer = Number(cur?.bundle?.versionName || cur?.bundle?.version || 0);
    if (Number.isFinite(bundleVer) && bundleVer > current) {
      current = bundleVer;
    }
  } catch {
    // Fall back to localStorage
  }
  return current;
}

/**
 * Check GitHub Pages version.json for a newer bundle.zip, download with SHA-256 checksum, set, and reload.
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

    const data = await fetchVersionManifest();
    const apkUrl = getApkDownloadUrl(data);
    const remoteVersion = Number(data?.version || 0);
    const currentOtaVersion = await getCurrentOtaVersion();

    if (!data?.url || !data?.checksum || !remoteVersion || remoteVersion <= currentOtaVersion) {
      const msg = 'Bạn đang dùng bản mới nhất';
      if (isManual) report(msg);
      return { updated: false, message: msg, apkUrl, version: String(remoteVersion || currentOtaVersion) };
    }

    const downloadingMsg = `Đang tải bản cập nhật mới (v${remoteVersion})...`;
    report(downloadingMsg);
    toast(downloadingMsg);

    const bundle = await CapacitorUpdater.download({
      url: data.url,
      version: String(remoteVersion),
      checksum: data.checksum
    });

    localStorage.setItem(OTA_VERSION_KEY, String(remoteVersion));
    const applyingMsg = 'Đang áp dụng bản cập nhật mới...';
    report(applyingMsg);
    toast(applyingMsg);

    await CapacitorUpdater.set(bundle);
    try {
      await CapacitorUpdater.reload();
    } catch {
      window.location.reload();
    }

    return { updated: true, message: `Đã cập nhật bản mới (v${remoteVersion})!`, apkUrl, version: String(remoteVersion) };
  } catch (err) {
    const msg = 'Lỗi kiểm tra cập nhật: ' + (err?.message || String(err));
    if (isManual) report(msg);
    return { updated: false, message: msg, apkUrl: DEFAULT_APK_URL };
  } finally {
    otaInFlight = false;
  }
}
