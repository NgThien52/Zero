import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_VERSION_KEY = 'zero_ota_version';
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

/**
 * Check GitHub Pages (gh-pages) version.json for bundle.zip and apply OTA update if newer.
 */
export async function checkForOtaUpdate(silent = true) {
  if (!Capacitor.isNativePlatform()) {
    if (!silent) {
      return { updated: false, message: 'OTA chỉ hoạt động trên ứng dụng Android.' };
    }
    return { updated: false };
  }

  try {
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

    if (!manifest || !manifest.version || !manifest.url) {
      return { updated: false, message: 'Chưa có gói cập nhật giao diện trên GitHub Pages.' };
    }

    const remoteVersion = String(manifest.version);
    const currentVersion = localStorage.getItem(OTA_VERSION_KEY);
    if (currentVersion === remoteVersion) {
      return { updated: false, message: 'Bạn đang sử dụng phiên bản mới nhất.' };
    }

    const bundle = await CapacitorUpdater.download({
      url: manifest.url,
      version: remoteVersion
    });

    localStorage.setItem(OTA_VERSION_KEY, remoteVersion);
    await CapacitorUpdater.set(bundle);
    return { updated: true, message: `Đã cập nhật giao diện mới (v${remoteVersion})!` };
  } catch (err) {
    return { updated: false, message: 'Lỗi kiểm tra cập nhật: ' + (err?.message || String(err)) };
  }
}
