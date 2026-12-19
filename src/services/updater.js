import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_VERSION_KEY = 'zero_ota_version';
const RELEASE_API_URLS = [
  'https://api.github.com/repos/NgThien52/Zero/releases/tags/latest',
  'https://api.github.com/repos/NgThien52/KetSatApp/releases/tags/latest'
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
 * Check GitHub Releases (tag: latest) for dist.zip and apply OTA update if newer.
 */
export async function checkForOtaUpdate(silent = true) {
  if (!Capacitor.isNativePlatform()) {
    if (!silent) {
      return { updated: false, message: 'OTA chỉ hoạt động trên ứng dụng Android.' };
    }
    return { updated: false };
  }

  try {
    let release = null;
    for (const url of RELEASE_API_URLS) {
      const res = await fetch(url, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store'
      });
      if (res.ok) {
        release = await res.json();
        break;
      }
    }

    if (!release) {
      return { updated: false, message: 'Không thể kết nối máy chủ cập nhật.' };
    }

    const distAsset = (release.assets || []).find((a) => a.name === 'dist.zip');
    if (!distAsset) {
      return { updated: false, message: 'Chưa có gói cập nhật giao diện (dist.zip).' };
    }

    const remoteVersion = `${distAsset.id}-${distAsset.updated_at || release.published_at || ''}`;
    const currentVersion = localStorage.getItem(OTA_VERSION_KEY);
    if (currentVersion === remoteVersion) {
      return { updated: false, message: 'Bạn đang sử dụng phiên bản mới nhất.' };
    }

    const bundle = await CapacitorUpdater.download({
      url: distAsset.browser_download_url,
      version: remoteVersion
    });

    localStorage.setItem(OTA_VERSION_KEY, remoteVersion);
    await CapacitorUpdater.set(bundle);
    return { updated: true, message: 'Đã cập nhật giao diện mới!' };
  } catch (err) {
    return { updated: false, message: 'Lỗi kiểm tra cập nhật: ' + (err?.message || String(err)) };
  }
}
