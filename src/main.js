import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import {
  authenticateWithBiometric,
  clearBiometricSecret,
  isBiometricAvailable,
  saveBiometricSecret
} from './services/biometric.js';
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  deriveKey,
  generateDEK,
  generateSalt,
  generateStrongPassword,
  unwrapDEK,
  wrapDEK
} from './services/crypto.js';
import { icon } from './services/icons.js';
import {
  checkAllFilesAccess,
  deleteOriginalMediaBatch,
  getAutoDeletePref,
  openAllFilesAccessSettings,
  pickNativeMedia,
  readNativeMediaBytes,
  setAutoDeletePref
} from './services/mediaVault.js';
import {
  deleteEncryptedFile,
  exportFileToDownloads,
  exportFullVault,
  importFullVault,
  loadDecryptedFile,
  loadVaultData,
  readMeta,
  readNativeFileAsArrayBuffer,
  saveEncryptedFile,
  saveVaultData,
  tryDeleteOriginalFile,
  writeMeta
} from './services/storage.js';
import { checkForUpdate, getApkDownloadUrl, initOtaUpdater } from './services/updater.js';

const AUTO_LOCK_MS = 2 * 60 * 1000; // 2 minutes
const CLIPBOARD_CLEAR_MS = 30 * 1000; // 30 seconds

const MEDIA_EXT_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav'
};

function getExtension(filename = '') {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
}

function resolveFileInfo(file, requestedCategory) {
  const ext = getExtension(file.name);
  const extMime = MEDIA_EXT_MIME[ext] || '';
  const rawType = (file.type || '').trim().toLowerCase();

  let mime = rawType;
  if (!mime || mime === 'application/octet-stream') {
    mime = extMime || 'application/octet-stream';
  }

  const isMedia =
    mime.startsWith('image/') ||
    mime.startsWith('video/') ||
    mime.startsWith('audio/') ||
    Boolean(extMime);

  const category = isMedia ? 'media' : (requestedCategory || 'docs');
  return { mime, category };
}

function readFileAsArrayBuffer(file) {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Không thể đọc tệp từ thiết bị: ' + (reader.error?.message || 'Không rõ')));
    reader.readAsArrayBuffer(file);
  });
}

function validateSecret(secret, lockType) {
  if (lockType === 'pin') {
    if (!/^\d{4,6}$/.test(secret)) {
      return 'Mã PIN phải gồm 4 đến 6 chữ số.';
    }
    return null;
  }
  if (!secret || secret.length < 6) {
    return 'Mật khẩu phải có ít nhất 6 ký tự.';
  }
  return null;
}

function exitAppImmediately() {
  if (Capacitor.isNativePlatform()) {
    try {
      CapApp.exitApp();
      return true;
    } catch {
      return false;
    }
  }
  // Do not call window.close() on web preview (would blank the preview pane)
  return false;
}

const state = {
  unlocked: false,
  key: null,
  isLegacyKey: false,
  currentSecret: null,
  meta: null,
  activeTab: 'passwords',
  vault: {
    passwords: [],
    notes: [],
    media: [],
    docs: []
  },
  inactivityTimer: null,
  clipboardTimer: null,
  pickingFile: false,
  biometricAutoTriggered: false,
  biometricInFlight: false,
  allFilesAccessGranted: false,
  setupLockType: 'password',
  settingsLockType: 'password',
  revealedPasswordIds: new Set(),
  selectionMode: false,
  selectedMediaIds: new Set(),
  lightbox: null,
  modal: null,
  toastMsg: '',
  toastTimer: null
};

const mediaUrlCache = new Map();
const mediaLoadingSet = new Set();

function clearMediaCache() {
  for (const entry of mediaUrlCache.values()) {
    if (entry?.url) URL.revokeObjectURL(entry.url);
  }
  mediaUrlCache.clear();
  mediaLoadingSet.clear();
}

function revokeMediaCacheItem(id) {
  const entry = mediaUrlCache.get(id);
  if (entry?.url) URL.revokeObjectURL(entry.url);
  mediaUrlCache.delete(id);
  mediaLoadingSet.delete(id);
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const appEl = document.getElementById('app');

function showToast(msg, durationMs = 3500) {
  state.toastMsg = msg;
  renderToast();
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    if (state.toastMsg === msg) {
      state.toastMsg = '';
      renderToast();
    }
  }, durationMs);
}

function showErrorDetail(title, detail) {
  state.modal = { type: 'error', title, detail };
  render();
}

function renderToast() {
  let el = document.querySelector('.toast');
  if (!state.toastMsg) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = state.toastMsg;
}

function lockVault(reason = '') {
  state.unlocked = false;
  state.key = null;
  state.isLegacyKey = false;
  state.currentSecret = null;
  state.vault = { passwords: [], notes: [], media: [], docs: [] };
  state.revealedPasswordIds.clear();
  state.selectionMode = false;
  state.selectedMediaIds = new Set();
  state.lightbox = null;
  state.modal = null;
  state.pickingFile = false;
  state.biometricAutoTriggered = false;
  clearMediaCache();
  clearTimeout(state.inactivityTimer);
  render();
  if (reason) showToast(reason);
}

function resetInactivityTimer() {
  if (!state.unlocked) return;
  clearTimeout(state.inactivityTimer);
  state.inactivityTimer = setTimeout(() => {
    lockVault('Đã tự động khóa sau 2 phút không thao tác.');
  }, AUTO_LOCK_MS);
}

['click', 'keydown', 'touchstart', 'scroll'].forEach((evt) => {
  window.addEventListener(evt, resetInactivityTimer, { passive: true });
});

window.addEventListener('focus', () => {
  if (state.pickingFile) {
    setTimeout(() => {
      state.pickingFile = false;
    }, 1500);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.unlocked && !state.pickingFile) {
    lockVault('Đã tự động khóa khi thoát ra màn hình chính.');
  }
});

try {
  CapApp.addListener('appStateChange', ({ isActive }) => {
    if (!isActive && state.unlocked && !state.pickingFile) {
      lockVault('Đã tự động khóa khi thoát ứng dụng.');
    }
  });
} catch {
  // Web environment
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function copyWithAutoClear(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Đã sao chép! Tự động xóa clipboard sau 30 giây.');
    clearTimeout(state.clipboardTimer);
    state.clipboardTimer = setTimeout(async () => {
      try {
        await navigator.clipboard.writeText('');
      } catch {
        // Ignore if app is not focused
      }
    }, CLIPBOARD_CLEAR_MS);
  } catch {
    showToast('Không thể truy cập clipboard.');
  }
}

async function persistVault() {
  if (!state.key) {
    throw new Error('Zero đang bị khóa (thiếu khóa mã hóa).');
  }
  await saveVaultData(state.key, state.vault);
}

async function unlockWithSecret(secret, meta) {
  const salt = new Uint8Array(base64ToArrayBuffer(meta.salt));
  const kek = await deriveKey(secret, salt);

  let dek = kek;
  let isLegacyKey = true;
  if (meta.wrappedDek) {
    dek = await unwrapDEK(kek, meta.wrappedDek);
    isLegacyKey = false;
  }

  const loaded = await loadVaultData(dek);
  state.key = dek;
  state.isLegacyKey = isLegacyKey;
  state.currentSecret = secret;
  state.meta = meta;
  state.settingsLockType = meta.lockType || 'password';
  state.vault = {
    passwords: loaded?.passwords || [],
    notes: loaded?.notes || [],
    media: loaded?.media || [],
    docs: loaded?.docs || []
  };
  state.unlocked = true;
  resetInactivityTimer();
  render();
}

async function triggerBiometricUnlock(meta) {
  if (!meta || state.biometricInFlight || state.unlocked) return;
  state.biometricInFlight = true;
  try {
    const result = await authenticateWithBiometric();
    if (result?.ok && result.secret) {
      await unlockWithSecret(result.secret, meta);
      return;
    }
    const pwInput = document.getElementById('master-pw');
    if (pwInput) pwInput.focus();
    if (result?.reason && !result.cancelled) {
      showToast(result.reason, 5000);
    }
  } catch (err) {
    const pwInput = document.getElementById('master-pw');
    if (pwInput) pwInput.focus();
    showToast('Vui lòng nhập PIN / Mật khẩu để mở khóa.');
  } finally {
    state.biometricInFlight = false;
  }
}

async function renderAuthScreen() {
  const meta = await readMeta();
  state.meta = meta;
  const isSetup = !meta;
  const lockType = isSetup ? state.setupLockType : (meta.lockType || 'password');
  const isPin = lockType === 'pin';
  const biometricEnabled = Boolean(!isSetup && meta.biometricEnabled);
  const autoExitOnFail = isSetup ? false : (meta.autoExitOnFail !== false);

  appEl.innerHTML = `
    <div class="auth-screen">
      <div class="auth-box">
        <div class="auth-logo"><img src="./zero-logo.png" alt="Zero" class="zero-logo-img" /></div>
        <h1 class="auth-title">Zero</h1>
        <p class="auth-desc">
          ${isSetup
            ? 'Thiết lập khóa bảo vệ lần đầu. Dữ liệu được mã hóa AES-GCM 256-bit (PBKDF2 600.000 vòng).'
            : (isPin ? 'Nhập mã PIN (4–6 số) để mở khóa Zero.' : 'Nhập Master Password để mở khóa Zero.')}
        </p>

        ${isSetup ? `
          <div class="segmented">
            <button type="button" class="segmented-btn ${!isPin ? 'active' : ''}" data-setup-type="password">Mật khẩu chữ + số</button>
            <button type="button" class="segmented-btn ${isPin ? 'active' : ''}" data-setup-type="pin">Mã PIN (4–6 số)</button>
          </div>
        ` : ''}

        <form id="auth-form">
          <div class="input-wrap">
            <input
              id="master-pw"
              class="input ${isPin ? 'pin-input' : ''}"
              type="password"
              ${isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"' : 'placeholder="Master Password"'}
              required
              autocomplete="current-password"
            />
            <button type="button" class="input-eye-btn" id="toggle-master-pw-eye" aria-label="Hiện/Ẩn">
              ${icon('Eye', 17)}
            </button>
          </div>
          ${isSetup ? `
            <input
              id="master-pw-confirm"
              class="input ${isPin ? 'pin-input' : ''}"
              type="password"
              ${isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập lại mã PIN"' : 'placeholder="Nhập lại Master Password"'}
              required
            />
          ` : ''}
          <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
            ${icon('Lock', 17)}
            <span>${isSetup ? 'Tạo Zero' : 'Mở Khóa'}</span>
          </button>
        </form>

        ${biometricEnabled ? `
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            ${icon('Fingerprint', 18)}
            <span>Quét vân tay để mở khóa</span>
          </button>
        ` : ''}

        ${!isSetup ? `
          <div style="margin-top: 14px; text-align: center; display: flex; flex-direction: column; gap: 8px; align-items: center;">
            <label class="btn btn-sm" style="cursor: pointer;">
              ${icon('Upload', 16)}
              <span>Khôi phục từ file .vault</span>
              <input type="file" id="auth-restore-input" accept=".vault,application/json" style="display:none;" />
            </label>
            <button type="button" class="btn btn-sm" id="auth-check-update-btn">
              ${icon('RefreshCw', 15)}
              <span>Kiểm tra cập nhật</span>
            </button>
            <div id="auth-update-status" class="card-sub" style="min-height: 16px;"></div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  document.getElementById('toggle-master-pw-eye')?.addEventListener('click', (e) => {
    const input = document.getElementById('master-pw');
    const btn = e.currentTarget;
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = icon(show ? 'EyeOff' : 'Eye', 17);
  });

  if (isSetup) {
    document.querySelectorAll('[data-setup-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.setupLockType = btn.dataset.setupType;
        renderAuthScreen();
      });
    });
  }

  document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('auth-submit');
    const secret = document.getElementById('master-pw').value;
    if (!secret) return;

    if (isSetup) {
      const confirmSecret = document.getElementById('master-pw-confirm').value;
      const errMsg = validateSecret(secret, lockType);
      if (errMsg) {
        showToast(errMsg);
        return;
      }
      if (secret !== confirmSecret) {
        showToast('Xác nhận mật khẩu / mã PIN không khớp.');
        return;
      }
      btn.disabled = true;
      btn.innerHTML = `<span>Đang khởi tạo...</span>`;
      try {
        const salt = generateSalt();
        const kek = await deriveKey(secret, salt);
        const dek = await generateDEK();
        const wrappedDek = await wrapDEK(kek, dek);

        const newMeta = {
          salt: arrayBufferToBase64(salt),
          iterations: 600000,
          lockType,
          wrappedDek,
          biometricEnabled: false,
          autoExitOnFail: true,
          autoDeleteOriginal: true,
          createdAt: new Date().toISOString()
        };
        await writeMeta(newMeta);

        state.meta = newMeta;
        state.key = dek;
        state.isLegacyKey = false;
        state.currentSecret = secret;
        state.settingsLockType = lockType;
        state.vault = { passwords: [], notes: [], media: [], docs: [] };
        await persistVault();
        state.unlocked = true;
        resetInactivityTimer();
        render();
      } catch (err) {
        showToast('Lỗi khởi tạo: ' + (err?.message || String(err)), 6000);
        btn.disabled = false;
        btn.innerHTML = `${icon('Lock', 17)}<span>Tạo Zero</span>`;
      }
    } else {
      btn.disabled = true;
      btn.innerHTML = `<span>Đang giải mã...</span>`;
      try {
        await unlockWithSecret(secret, meta);
      } catch {
        if (autoExitOnFail && exitAppImmediately()) {
          return;
        }
        showToast(isPin ? 'Sai mã PIN.' : 'Sai Master Password.');
        btn.disabled = false;
        btn.innerHTML = `${icon('Lock', 17)}<span>Mở Khóa</span>`;
      }
    }
  });

  document.getElementById('biometric-unlock-btn')?.addEventListener('click', () => {
    if (meta) triggerBiometricUnlock(meta);
  });

  document.getElementById('auth-check-update-btn')?.addEventListener('click', async () => {
    const statusEl = document.getElementById('auth-update-status');
    const res = await checkForUpdate(true, (msg) => {
      if (statusEl) statusEl.textContent = msg;
    });
    if (statusEl && res?.message) {
      statusEl.innerHTML = `${escapeHtml(res.message)} · <a href="${escapeHtml(res.apkUrl || getApkDownloadUrl())}" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:none;font-weight:600;">Tải APK</a>`;
    }
  });

  const restoreInput = document.getElementById('auth-restore-input');
  if (restoreInput) {
    restoreInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importFullVault(text);
        state.biometricAutoTriggered = false;
        showToast('Đã khôi phục file .vault! Hãy mở khóa Zero.');
        render();
      } catch (err) {
        showToast('Lỗi khôi phục: ' + (err?.message || String(err)), 6000);
      }
    });
  }

  if (biometricEnabled && !state.biometricAutoTriggered) {
    state.biometricAutoTriggered = true;
    setTimeout(() => {
      if (!state.unlocked && !state.biometricInFlight) {
        triggerBiometricUnlock(meta);
      }
    }, 450);
  }
}

function renderPasswordsTab() {
  const list = state.vault.passwords;
  return `
    <div class="toolbar">
      <strong>Mật khẩu (${list.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-pw-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có mật khẩu nào được lưu.</div>' : ''}
    ${list.map((item) => {
      const isRevealed = state.revealedPasswordIds.has(item.id);
      return `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(item.title)}</div>
              <div class="card-sub">${escapeHtml(item.username)}</div>
            </div>
            <button class="btn btn-danger btn-sm btn-icon" data-del-pw="${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>
          </div>
          ${isRevealed ? `<div class="pw-reveal-box"><span>${escapeHtml(item.password)}</span></div>` : ''}
          <div class="row-wrap">
            <button class="btn btn-sm" data-toggle-pw="${item.id}">${icon(isRevealed ? 'EyeOff' : 'Eye', 16)}<span>${isRevealed ? 'Ẩn' : 'Xem'}</span></button>
            <button class="btn btn-sm" data-copy-user="${item.id}">${icon('Copy', 16)}<span>Copy TK</span></button>
            <button class="btn btn-primary btn-sm" data-copy-pw="${item.id}">${icon('Copy', 16)}<span>Copy MK (30s)</span></button>
          </div>
        </div>
      `;
    }).join('')}
  `;
}

function renderNotesTab() {
  const list = state.vault.notes;
  return `
    <div class="toolbar">
      <strong>Ghi chú mật (${list.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-note-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có ghi chú nào.</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div class="card-title">${escapeHtml(item.title)}</div>
          <button class="btn btn-danger btn-sm btn-icon" data-del-note="${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>
        </div>
        <div class="card-sub" style="white-space: pre-wrap;">${escapeHtml(item.content)}</div>
      </div>
    `).join('')}
  `;
}

function renderMediaCellInner(item, cached) {
  const { mime } = resolveFileInfo({ name: item.name, type: item.mime }, 'media');
  const isSelected = state.selectedMediaIds.has(item.id);
  const checkHtml = state.selectionMode
    ? `<div class="media-select-check">${isSelected ? icon('Check', 14) : ''}</div>`
    : '';

  if (!cached) {
    const placeholderIcon = mime.startsWith('video/')
      ? icon('Film', 22)
      : mime.startsWith('audio/')
        ? icon('Music', 22)
        : icon('Image', 22);
    return `
      <div class="media-thumb-placeholder">
        ${placeholderIcon}
        <span>Đang tải...</span>
      </div>
      ${checkHtml}
    `;
  }

  if (mime.startsWith('image/')) {
    return `<img class="media-thumb" src="${cached.url}" alt="${escapeHtml(item.name)}" loading="lazy" />${checkHtml}`;
  }
  if (mime.startsWith('video/')) {
    return `
      <video class="media-thumb" src="${cached.url}#t=0.1" muted playsinline preload="metadata" data-video-thumb="${item.id}"></video>
      <div class="media-video-badge" data-video-badge="${item.id}">${icon('Play', 11)}${cached.duration ? '<span>' + cached.duration + '</span>' : ''}</div>
      ${checkHtml}
    `;
  }
  return `
    <div class="media-thumb-placeholder">
      ${icon('Music', 24)}
      <span>${escapeHtml(item.name)}</span>
    </div>
    ${checkHtml}
  `;
}

async function ensureMediaCached(item) {
  if (mediaUrlCache.has(item.id)) return mediaUrlCache.get(item.id);
  if (!state.unlocked || !state.key) throw new Error('Zero đang bị khóa.');
  const buf = await loadDecryptedFile(state.key, item.id);
  const { mime } = resolveFileInfo({ name: item.name, type: item.mime }, 'media');
  const blob = new Blob([buf], { type: mime });
  const url = URL.createObjectURL(blob);
  const entry = { url, mime, duration: '' };
  mediaUrlCache.set(item.id, entry);
  return entry;
}

function hydrateMediaThumbnails() {
  if (!state.unlocked || state.activeTab !== 'media') return;
  for (const item of state.vault.media) {
    if (mediaUrlCache.has(item.id) || mediaLoadingSet.has(item.id)) continue;
    mediaLoadingSet.add(item.id);
    ensureMediaCached(item)
      .then((cached) => {
        mediaLoadingSet.delete(item.id);
        if (!state.unlocked || state.activeTab !== 'media') return;
        const cell = document.querySelector(`.media-cell[data-media-id="${item.id}"]`);
        if (cell) {
          cell.innerHTML = renderMediaCellInner(item, cached);
          const vid = cell.querySelector(`video[data-video-thumb="${item.id}"]`);
          if (vid) {
            vid.addEventListener('loadedmetadata', () => {
              const dur = formatDuration(vid.duration);
              if (dur) {
                cached.duration = dur;
                const badge = cell.querySelector(`[data-video-badge="${item.id}"]`);
                if (badge) badge.innerHTML = `${icon('Play', 11)}<span>${dur}</span>`;
              }
            }, { once: true });
          }
        }
      })
      .catch(() => {
        mediaLoadingSet.delete(item.id);
      });
  }
}

function renderMediaTab() {
  const list = state.vault.media;
  const selectedCount = state.selectedMediaIds.size;
  const isNative = Capacitor.isNativePlatform();

  return `
    <div class="toolbar">
      <strong>Media (${list.length})</strong>
      <div class="row">
        ${list.length > 0 ? `
          <button class="btn btn-sm" id="toggle-select-media-btn">
            ${icon('CheckSquare', 16)}
            <span>${state.selectionMode ? 'Xong' : 'Chọn'}</span>
          </button>
        ` : ''}
        ${isNative ? `
          <button class="btn btn-primary btn-sm" id="native-add-media-btn">${icon('Plus', 16)}<span>Nhập Media</span></button>
        ` : `
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${icon('Plus', 16)}<span>Nhập Media</span>
            <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>

    ${state.selectionMode ? `
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${selectedCount}</span>
        <div class="row">
          <button class="btn btn-sm" id="batch-select-all-btn">${selectedCount === list.length ? 'Bỏ chọn' : 'Tất cả'}</button>
          <button class="btn btn-primary btn-sm" id="batch-export-btn" ${selectedCount === 0 ? 'disabled' : ''}>${icon('Download', 15)}<span>Xuất (${selectedCount})</span></button>
          <button class="btn btn-danger btn-sm" id="batch-delete-btn" ${selectedCount === 0 ? 'disabled' : ''}>${icon('Trash2', 15)}<span>Xóa (${selectedCount})</span></button>
        </div>
      </div>
    ` : ''}

    ${list.length === 0 ? '<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào.</div>' : `
      <div class="media-grid">
        ${list.map((item) => {
          const cached = mediaUrlCache.get(item.id);
          const isSelected = state.selectedMediaIds.has(item.id);
          return `
            <div class="media-cell ${isSelected ? 'selected' : ''}" data-media-id="${item.id}">
              ${renderMediaCellInner(item, cached)}
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;
}

function renderLightbox() {
  if (!state.lightbox) return '';
  const list = state.vault.media;
  const idx = state.lightbox.index;
  const item = list[idx];
  if (!item) return '';

  const cached = mediaUrlCache.get(item.id);
  const { mime } = resolveFileInfo({ name: item.name, type: item.mime }, 'media');

  let mediaEl = `<div class="empty-state" style="color:#fff;">Đang giải mã...</div>`;
  if (cached) {
    if (mime.startsWith('image/')) {
      mediaEl = `<img class="lightbox-media" src="${cached.url}" alt="${escapeHtml(item.name)}" />`;
    } else if (mime.startsWith('video/')) {
      mediaEl = `<video class="lightbox-media" src="${cached.url}" controls autoplay playsinline></video>`;
    } else if (mime.startsWith('audio/')) {
      mediaEl = `
        <div style="width:90%;max-width:420px;text-align:center;color:#fff;">
          <div style="margin-bottom:14px;color:var(--gold);">${icon('Music', 48)}</div>
          <audio style="width:100%;" src="${cached.url}" controls autoplay></audio>
        </div>
      `;
    } else {
      mediaEl = `<div class="empty-state" style="color:#fff;">Không hỗ trợ xem trực tiếp (${escapeHtml(mime)}).</div>`;
    }
  }

  return `
    <div class="lightbox" id="lightbox-root">
      <div class="lightbox-top">
        <button class="btn btn-sm btn-icon" id="lb-close-btn" aria-label="Đóng">${icon('X', 18)}</button>
        <div class="lightbox-title">${escapeHtml(item.name)}</div>
        <div class="lightbox-counter">${idx + 1} / ${list.length}</div>
      </div>
      <div class="lightbox-stage" id="lb-stage">
        ${idx > 0 ? `<button class="lightbox-nav prev" id="lb-prev-btn" aria-label="Trước">${icon('ChevronLeft', 22)}</button>` : ''}
        ${mediaEl}
        ${idx < list.length - 1 ? `<button class="lightbox-nav next" id="lb-next-btn" aria-label="Tiếp">${icon('ChevronRight', 22)}</button>` : ''}
      </div>
      <div class="lightbox-bottom">
        <button class="lightbox-action-btn" id="lb-export-btn">${icon('Download', 17)}<span>Xuất ra Download</span></button>
        <button class="lightbox-action-btn danger" id="lb-delete-btn">${icon('Trash2', 17)}<span>Xóa khỏi Zero</span></button>
      </div>
    </div>
  `;
}

function renderDocsTab() {
  const list = state.vault.docs;
  const isNative = Capacitor.isNativePlatform();
  return `
    <div class="toolbar">
      <strong>Tài liệu (${list.length})</strong>
      ${isNative ? `
        <button class="btn btn-primary btn-sm" id="native-add-doc-btn">${icon('Plus', 16)}<span>Nhập Tài liệu</span></button>
      ` : `
        <label class="btn btn-primary btn-sm" style="cursor:pointer;">
          ${icon('Plus', 16)}<span>Nhập Tài liệu</span>
          <input type="file" id="add-doc-input" multiple style="display:none;" />
        </label>
      `}
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có tài liệu nào (PDF, Word, Excel, ZIP...).</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(item.name)}</div>
            <div class="card-sub">${escapeHtml(item.mime || 'Tệp tin')} • ${formatSize(item.size)}</div>
          </div>
          <button class="btn btn-danger btn-sm btn-icon" data-del-file="docs:${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary btn-sm" data-export-file="docs:${item.id}">${icon('Download', 16)}<span>Xuất ra Download</span></button>
        </div>
      </div>
    `).join('')}
  `;
}

function renderModal() {
  if (!state.modal) return '';
  if (state.modal.type === 'error') {
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title" style="color: #F87171;">${icon('AlertTriangle', 18)}<span>${escapeHtml(state.modal.title)}</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <div class="card-sub" style="white-space: pre-wrap; margin-bottom: 14px; color: var(--text);">${escapeHtml(state.modal.detail)}</div>
          <button class="btn btn-primary btn-block" id="close-modal-ok">Đóng</button>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'add-pw') {
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm tài khoản</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <form id="pw-form">
            <input class="input" id="pw-title" placeholder="Tên dịch vụ (VD: Gmail, Facebook)" required />
            <input class="input" id="pw-user" placeholder="Tên đăng nhập / Email" required />
            <div class="row" style="margin-bottom: 10px;">
              <input class="input" id="pw-pass" style="margin-bottom:0;" placeholder="Mật khẩu" required />
              <button type="button" class="btn btn-sm" id="gen-pw-btn">${icon('Dices', 16)}<span>Tạo mạnh</span></button>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${icon('Check', 16)}<span>Lưu vào Zero</span></button>
          </form>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'add-note') {
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm ghi chú mật</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <form id="note-form">
            <input class="input" id="note-title" placeholder="Tiêu đề ghi chú" required />
            <textarea class="textarea" id="note-content" placeholder="Nội dung bí mật..." required></textarea>
            <button type="submit" class="btn btn-primary btn-block">${icon('Check', 16)}<span>Lưu ghi chú</span></button>
          </form>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'backup') {
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Sao lưu & Khôi phục (.vault)</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <p class="card-sub" style="margin-bottom: 14px;">
            Xuất toàn bộ mật khẩu, ghi chú và các file mã hóa (.enc) của Zero thành 1 file <code>.vault</code> duy nhất để dự phòng.
          </p>
          <button class="btn btn-primary btn-block" id="export-vault-btn" style="margin-bottom: 10px;">
            ${icon('Download', 17)}<span>Xuất toàn bộ dữ liệu Zero (.vault)</span>
          </button>
          <label class="btn btn-block" style="cursor:pointer;">
            ${icon('Upload', 17)}<span>Nhập file .vault dự phòng</span>
            <input type="file" id="import-vault-input" accept=".vault,application/json" style="display:none;" />
          </label>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'settings') {
    const bioEnabled = Boolean(state.meta?.biometricEnabled);
    const autoExitEnabled = state.meta?.autoExitOnFail !== false;
    const autoDeleteEnabled = getAutoDeletePref(state.meta);
    const isPin = state.settingsLockType === 'pin';
    const isNative = Capacitor.isNativePlatform();

    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">${icon('Settings', 18)}<span>Cài đặt bảo mật Zero</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mở khóa bằng vân tay</div>
              <div class="setting-desc">Tự động quét vân tay khi mở Zero</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-biometric" ${bioEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự thoát ứng dụng khi nhập sai</div>
              <div class="setting-desc">Đóng hẳn Zero nếu sai mật khẩu, mã PIN hoặc vân tay</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-exit" ${autoExitEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự động xóa file gốc sau khi nhập</div>
              <div class="setting-desc">Xóa ảnh/video khỏi Bộ sưu tập sau khi mã hóa & xác minh lưu thành công.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-delete" ${autoDeleteEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          ${isNative ? `
            <div class="setting-row">
              <div>
                <div class="setting-label">Quyền xóa ngầm không cần hỏi lại (All Files Access)</div>
                <div class="setting-desc" style="color: ${state.allFilesAccessGranted ? 'var(--success)' : 'var(--gold)'}; font-weight: 600;">
                  ${state.allFilesAccessGranted ? 'Đã cấp quyền — Xóa ngầm tức thì' : 'Chưa cấp quyền — Sẽ hiện hộp thoại xác nhận của Android'}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="open-all-files-btn">
                ${icon('Settings', 15)}<span>Cài đặt</span>
              </button>
            </div>
          ` : ''}

          <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
            <button type="button" class="btn btn-block" id="check-ota-btn" style="margin-bottom: 8px;">
              ${icon('RefreshCw', 16)}<span>Kiểm tra cập nhật</span>
            </button>
            <div id="ota-status-text" class="card-sub" style="text-align: center; margin-bottom: 8px;"></div>
            <a class="btn btn-sm btn-block" href="${escapeHtml(getApkDownloadUrl())}" target="_blank" rel="noopener" style="text-decoration: none; margin-bottom: 12px;">
              ${icon('Download', 15)}<span>Tải file app-debug.apk mới nhất</span>
            </a>
          </div>

          <div style="padding-top: 12px; border-top: 1px solid var(--border);">
            <div class="setting-label" style="margin-bottom: 8px;">Phương thức khóa</div>
            <div class="segmented">
              <button type="button" class="segmented-btn ${!isPin ? 'active' : ''}" data-settings-lock="password">Mật khẩu chữ + số</button>
              <button type="button" class="segmented-btn ${isPin ? 'active' : ''}" data-settings-lock="pin">Mã PIN (4–6 số)</button>
            </div>
            <form id="change-lock-form">
              <input
                id="new-lock-secret"
                class="input ${isPin ? 'pin-input' : ''}"
                type="password"
                ${isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập mã PIN mới (4–6 số)"' : 'placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"'}
                required
              />
              <input
                id="confirm-lock-secret"
                class="input ${isPin ? 'pin-input' : ''}"
                type="password"
                ${isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Xác nhận mã PIN mới"' : 'placeholder="Xác nhận mật khẩu mới"'}
                required
              />
              <button type="submit" class="btn btn-primary btn-block" id="save-lock-btn">
                ${icon('Check', 16)}<span>Lưu phương thức khóa</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  }
  return '';
}

function render() {
  if (!state.unlocked) {
    renderAuthScreen();
    return;
  }

  let content = '';
  if (state.activeTab === 'passwords') content = renderPasswordsTab();
  else if (state.activeTab === 'notes') content = renderNotesTab();
  else if (state.activeTab === 'media') content = renderMediaTab();
  else if (state.activeTab === 'docs') content = renderDocsTab();

  appEl.innerHTML = `
    <div class="app-shell">
      <header class="header">
        <div class="header-title"><img src="./zero-logo.png" alt="Zero" class="header-logo-img" /> Zero</div>
        <div class="header-actions">
          <button class="btn btn-sm btn-icon" id="settings-btn" aria-label="Cài đặt">${icon('Settings', 17)}</button>
          <button class="btn btn-sm" id="backup-btn">${icon('Download', 16)}<span>Sao lưu</span></button>
          <button class="btn btn-danger btn-sm" id="lock-btn">${icon('Lock', 16)}<span>Khóa</span></button>
        </div>
      </header>
      <main class="main-content">${content}</main>
      <nav class="bottom-nav">
        <button class="nav-btn ${state.activeTab === 'passwords' ? 'active' : ''}" data-tab="passwords">
          <span class="nav-icon">${icon('KeyRound', 20)}</span><span>Mật khẩu</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'notes' ? 'active' : ''}" data-tab="notes">
          <span class="nav-icon">${icon('FileText', 20)}</span><span>Ghi chú</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'media' ? 'active' : ''}" data-tab="media">
          <span class="nav-icon">${icon('Image', 20)}</span><span>Media</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'docs' ? 'active' : ''}" data-tab="docs">
          <span class="nav-icon">${icon('Folder', 20)}</span><span>Tài liệu</span>
        </button>
      </nav>
    </div>
    ${renderLightbox()}
    ${renderModal()}
  `;

  bindEvents();
  if (state.activeTab === 'media') {
    hydrateMediaThumbnails();
  }
}

function bindEvents() {
  document.getElementById('lock-btn')?.addEventListener('click', () => lockVault('Đã khóa Zero.'));
  document.getElementById('backup-btn')?.addEventListener('click', () => {
    state.modal = { type: 'backup' };
    render();
  });
  document.getElementById('settings-btn')?.addEventListener('click', async () => {
    state.settingsLockType = state.meta?.lockType || 'password';
    const access = await checkAllFilesAccess();
    state.allFilesAccessGranted = Boolean(access?.granted);
    state.modal = { type: 'settings' };
    render();
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      render();
    });
  });

  // Passwords
  document.getElementById('add-pw-btn')?.addEventListener('click', () => {
    state.modal = { type: 'add-pw' };
    render();
  });
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.togglePw;
      if (state.revealedPasswordIds.has(id)) {
        state.revealedPasswordIds.delete(id);
      } else {
        state.revealedPasswordIds.add(id);
      }
      render();
    });
  });
  document.querySelectorAll('[data-copy-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.vault.passwords.find((p) => p.id === btn.dataset.copyUser);
      if (item) copyWithAutoClear(item.username);
    });
  });
  document.querySelectorAll('[data-copy-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.vault.passwords.find((p) => p.id === btn.dataset.copyPw);
      if (item) copyWithAutoClear(item.password);
    });
  });
  document.querySelectorAll('[data-del-pw]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        state.revealedPasswordIds.delete(btn.dataset.delPw);
        state.vault.passwords = state.vault.passwords.filter((p) => p.id !== btn.dataset.delPw);
        await persistVault();
        render();
      } catch (err) {
        showErrorDetail('Lỗi xóa mật khẩu', err?.message || String(err));
      }
    });
  });

  // Notes
  document.getElementById('add-note-btn')?.addEventListener('click', () => {
    state.modal = { type: 'add-note' };
    render();
  });
  document.querySelectorAll('[data-del-note]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        state.vault.notes = state.vault.notes.filter((n) => n.id !== btn.dataset.delNote);
        await persistVault();
        render();
      } catch (err) {
        showErrorDetail('Lỗi xóa ghi chú', err?.message || String(err));
      }
    });
  });

  // Media & Docs import (Web File API + Native Capacitor FilePicker)
  const importOneEntry = async ({ name, mimeType, size, path, getBuffer }, requestedCategory) => {
    const { mime, category } = resolveFileInfo({ name, type: mimeType }, requestedCategory);
    const id = crypto.randomUUID();
    let fileSaved = false;

    const buffer = await getBuffer();
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.');
    }

    await saveEncryptedFile(state.key, id, buffer);
    fileSaved = true;

    const entry = {
      id,
      name: name || `file-${id.slice(0, 8)}`,
      mime,
      size: size || buffer.byteLength,
      addedAt: new Date().toISOString()
    };
    state.vault[category].push(entry);

    try {
      await persistVault();
    } catch (persistErr) {
      state.vault[category] = state.vault[category].filter((item) => item.id !== id);
      await deleteEncryptedFile(id);
      throw persistErr;
    }

    let deleteWarning = '';
    const autoDelete = state.meta?.autoDeleteOriginal !== false;
    if (autoDelete && path) {
      const delRes = await tryDeleteOriginalFile(path);
      if (!delRes.deleted) {
        deleteWarning = `Không thể tự xóa tệp gốc "${name}" (hãy cấp quyền Quản lý tất cả tệp cho Zero trong Cài đặt Android).`;
      }
    }

    return { category, fileSaved, deleteWarning };
  };

  const handleFileImport = async (fileList, requestedCategory) => {
    state.pickingFile = false;
    const files = Array.from(fileList || []);
    if (!files.length) return;

    if (!state.unlocked || !state.key) {
      showErrorDetail('Zero đã bị khóa', 'Vui lòng mở khóa lại Zero trước khi nhập tệp.');
      return;
    }

    showToast(`Đang mã hóa và lưu ${files.length} tệp...`, 10000);

    let successCount = 0;
    const errors = [];
    const warnings = [];
    let lastTargetCategory = requestedCategory;

    for (const file of files) {
      try {
        const res = await importOneEntry({
          name: file.name,
          mimeType: file.type,
          size: file.size,
          path: file.path || null,
          getBuffer: () => readFileAsArrayBuffer(file)
        }, requestedCategory);
        lastTargetCategory = res.category;
        if (res.deleteWarning) warnings.push(res.deleteWarning);
        successCount++;
      } catch (err) {
        errors.push(`• ${file.name || 'Tệp không tên'}: ${err?.message || String(err)}`);
      }
    }

    if (successCount > 0 && state.activeTab !== lastTargetCategory) {
      state.activeTab = lastTargetCategory;
    }

    if (errors.length > 0) {
      const summary = successCount > 0 ? `Đã lưu thành công ${successCount} tệp.\n\nCác tệp bị lỗi:\n` : '';
      showErrorDetail('Lỗi khi nhập tệp vào Zero', summary + errors.join('\n'));
    } else if (warnings.length > 0) {
      showToast(`Đã lưu ${successCount} tệp. ${warnings[0]}`, 5000);
      render();
    } else if (successCount > 0) {
      showToast(`Đã mã hóa và lưu thành công ${successCount} tệp vào Zero!`);
      render();
    } else {
      render();
    }
  };

  const handleNativePick = async (requestedCategory) => {
    if (!state.unlocked || !state.key) {
      showErrorDetail('Zero đã bị khóa', 'Vui lòng mở khóa lại Zero trước khi nhập tệp.');
      return;
    }

    state.pickingFile = true;
    try {
      const isMediaPick = requestedCategory === 'media';
      const result = isMediaPick
        ? await pickNativeMedia()
        : await FilePicker.pickFiles({ multiple: true });

      const picked = result?.files || [];
      if (!picked.length) return;

      showToast(`Đang mã hóa và lưu ${picked.length} tệp...`, 10000);

      let successCount = 0;
      const errors = [];
      const warnings = [];
      const mediaToDelete = [];
      let lastTargetCategory = requestedCategory;

      for (const f of picked) {
        try {
          const res = await importOneEntry({
            name: f.name,
            mimeType: f.mimeType,
            size: f.size,
            path: isMediaPick ? null : f.path,
            getBuffer: () => {
              if (isMediaPick && f.uri) return readNativeMediaBytes(f.uri);
              if (f.blob) return f.blob.arrayBuffer();
              if (f.path) return readNativeFileAsArrayBuffer(f.path);
              throw new Error('Không lấy được dữ liệu tệp từ trình chọn.');
            }
          }, requestedCategory);
          lastTargetCategory = res.category;
          if (res.deleteWarning) warnings.push(res.deleteWarning);
          if (isMediaPick) {
            mediaToDelete.push({
              uri: f.uri || '',
              mediaStoreUri: f.mediaStoreUri || '',
              filePath: f.filePath || ''
            });
          }
          successCount++;
        } catch (err) {
          errors.push(`• ${f.name || 'Tệp không tên'}: ${err?.message || String(err)}`);
        }
      }

      if (successCount > 0 && state.activeTab !== lastTargetCategory) {
        state.activeTab = lastTargetCategory;
      }

      // Step 3 (Zero Data Loss): Only delete originals after encryption + verification + persistVault succeeded
      let deleteSummary = '';
      const autoDelete = getAutoDeletePref(state.meta);
      if (isMediaPick && autoDelete && mediaToDelete.length > 0) {
        try {
          const delRes = await deleteOriginalMediaBatch(mediaToDelete);
          const delCount = delRes?.deletedCount || 0;
          const failCount = delRes?.failedCount || 0;
          if (delCount > 0 && failCount === 0) {
            deleteSummary = `Đã nhập ${successCount} tệp và xóa sạch ${delCount} bản gốc khỏi Bộ sưu tập!`;
          } else if (delCount > 0 && failCount > 0) {
            deleteSummary = `Đã nhập ${successCount} tệp; xóa ${delCount} bản gốc, còn ${failCount} tệp chưa xóa được.`;
          } else if (failCount > 0) {
            deleteSummary = `Đã nhập ${successCount} tệp vào Zero (${delRes?.errorReason || 'chưa xóa được bản gốc'}).`;
          }
        } catch (delErr) {
          deleteSummary = `Đã nhập ${successCount} tệp vào Zero (lỗi xóa bản gốc: ${delErr?.message || String(delErr)}).`;
        }
      }

      if (errors.length > 0) {
        const summary = successCount > 0 ? `Đã lưu thành công ${successCount} tệp.\n\nCác tệp bị lỗi:\n` : '';
        showErrorDetail('Lỗi khi nhập tệp vào Zero', summary + errors.join('\n'));
      } else if (deleteSummary) {
        showToast(deleteSummary, 5000);
        render();
      } else if (warnings.length > 0) {
        showToast(`Đã lưu ${successCount} tệp. ${warnings[0]}`, 5000);
        render();
      } else if (successCount > 0) {
        showToast(`Đã mã hóa và lưu thành công ${successCount} tệp vào Zero!`);
        render();
      }
    } catch (err) {
      const msg = err?.message || String(err);
      if (!/cancel/i.test(msg)) {
        showErrorDetail('Lỗi chọn tệp', msg);
      }
    } finally {
      state.pickingFile = false;
    }
  };

  document.getElementById('native-add-media-btn')?.addEventListener('click', () => handleNativePick('media'));
  document.getElementById('native-add-doc-btn')?.addEventListener('click', () => handleNativePick('docs'));

  const mediaInput = document.getElementById('add-media-input');
  mediaInput?.addEventListener('click', () => {
    state.pickingFile = true;
  });
  mediaInput?.addEventListener('change', async (e) => {
    const files = e.target.files;
    await handleFileImport(files, 'media');
    e.target.value = '';
  });

  const docInput = document.getElementById('add-doc-input');
  docInput?.addEventListener('click', () => {
    state.pickingFile = true;
  });
  docInput?.addEventListener('change', async (e) => {
    const files = e.target.files;
    await handleFileImport(files, 'docs');
    e.target.value = '';
  });

  // Media Gallery Grid, Selection & Lightbox
  document.getElementById('toggle-select-media-btn')?.addEventListener('click', () => {
    state.selectionMode = !state.selectionMode;
    if (!state.selectionMode) state.selectedMediaIds.clear();
    render();
  });

  document.getElementById('batch-select-all-btn')?.addEventListener('click', () => {
    if (state.selectedMediaIds.size === state.vault.media.length) {
      state.selectedMediaIds.clear();
    } else {
      state.selectedMediaIds = new Set(state.vault.media.map((m) => m.id));
    }
    render();
  });

  document.getElementById('batch-export-btn')?.addEventListener('click', async () => {
    const ids = Array.from(state.selectedMediaIds);
    if (!ids.length) return;
    showToast(`Đang xuất ${ids.length} tệp ra Download...`, 8000);
    let ok = 0;
    for (const id of ids) {
      const item = state.vault.media.find((m) => m.id === id);
      if (!item) continue;
      try {
        const buf = await loadDecryptedFile(state.key, item.id);
        await exportFileToDownloads(item.name, buf, item.mime);
        ok++;
      } catch (err) {
        showErrorDetail('Lỗi xuất tệp hàng loạt', `${item.name}: ${err?.message || String(err)}`);
        return;
      }
    }
    state.selectionMode = false;
    state.selectedMediaIds.clear();
    showToast(`Đã xuất ${ok} tệp ra thư mục Download!`);
    render();
  });

  document.getElementById('batch-delete-btn')?.addEventListener('click', async () => {
    const ids = Array.from(state.selectedMediaIds);
    if (!ids.length) return;
    try {
      for (const id of ids) {
        await deleteEncryptedFile(id);
        revokeMediaCacheItem(id);
      }
      state.vault.media = state.vault.media.filter((m) => !state.selectedMediaIds.has(m.id));
      await persistVault();
      state.selectionMode = false;
      state.selectedMediaIds.clear();
      showToast(`Đã xóa ${ids.length} tệp khỏi Zero.`);
      render();
    } catch (err) {
      showErrorDetail('Lỗi xóa hàng loạt', err?.message || String(err));
    }
  });

  document.querySelectorAll('.media-cell').forEach((cell) => {
    const id = cell.dataset.mediaId;
    let pressTimer = null;
    let longPressed = false;

    cell.addEventListener('pointerdown', () => {
      longPressed = false;
      pressTimer = setTimeout(() => {
        longPressed = true;
        state.selectionMode = true;
        state.selectedMediaIds.add(id);
        render();
      }, 480);
    });

    const cancelPress = () => {
      clearTimeout(pressTimer);
    };
    cell.addEventListener('pointerup', cancelPress);
    cell.addEventListener('pointercancel', cancelPress);
    cell.addEventListener('pointermove', cancelPress);

    cell.addEventListener('click', async () => {
      if (longPressed) return;
      if (state.selectionMode) {
        if (state.selectedMediaIds.has(id)) {
          state.selectedMediaIds.delete(id);
        } else {
          state.selectedMediaIds.add(id);
        }
        render();
        return;
      }
      const idx = state.vault.media.findIndex((m) => m.id === id);
      if (idx < 0) return;
      state.lightbox = { index: idx };
      render();
      const item = state.vault.media[idx];
      if (item && !mediaUrlCache.has(item.id)) {
        try {
          await ensureMediaCached(item);
          if (state.lightbox?.index === idx) render();
        } catch (err) {
          showErrorDetail('Lỗi mở Media', err?.message || String(err));
        }
      }
    });
  });

  const openLightboxIndex = async (newIdx) => {
    if (newIdx < 0 || newIdx >= state.vault.media.length) return;
    state.lightbox = { index: newIdx };
    render();
    const item = state.vault.media[newIdx];
    if (item && !mediaUrlCache.has(item.id)) {
      try {
        await ensureMediaCached(item);
        if (state.lightbox?.index === newIdx) render();
      } catch (err) {
        showErrorDetail('Lỗi mở Media', err?.message || String(err));
      }
    }
  };

  document.getElementById('lb-close-btn')?.addEventListener('click', () => {
    state.lightbox = null;
    render();
  });
  document.getElementById('lb-prev-btn')?.addEventListener('click', () => {
    if (state.lightbox) openLightboxIndex(state.lightbox.index - 1);
  });
  document.getElementById('lb-next-btn')?.addEventListener('click', () => {
    if (state.lightbox) openLightboxIndex(state.lightbox.index + 1);
  });

  const lbStage = document.getElementById('lb-stage');
  if (lbStage) {
    let touchStartX = 0;
    lbStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lbStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45 && state.lightbox) {
        if (dx < 0) openLightboxIndex(state.lightbox.index + 1);
        else openLightboxIndex(state.lightbox.index - 1);
      }
    }, { passive: true });
  }

  document.getElementById('lb-export-btn')?.addEventListener('click', async () => {
    const item = state.vault.media[state.lightbox?.index];
    if (!item) return;
    try {
      showToast('Đang xuất tệp ra Download...', 4000);
      const buf = await loadDecryptedFile(state.key, item.id);
      const savedPath = await exportFileToDownloads(item.name, buf, item.mime);
      showToast(`Đã xuất ra: ${savedPath}`);
    } catch (err) {
      showErrorDetail('Lỗi xuất tệp', err?.message || String(err));
    }
  });

  document.getElementById('lb-delete-btn')?.addEventListener('click', async () => {
    const idx = state.lightbox?.index;
    const item = state.vault.media[idx];
    if (!item) return;
    try {
      state.vault.media = state.vault.media.filter((m) => m.id !== item.id);
      await deleteEncryptedFile(item.id);
      revokeMediaCacheItem(item.id);
      await persistVault();
      if (state.vault.media.length === 0) {
        state.lightbox = null;
      } else {
        state.lightbox = { index: Math.min(idx, state.vault.media.length - 1) };
      }
      showToast('Đã xóa khỏi Zero.');
      render();
    } catch (err) {
      showErrorDetail('Lỗi xóa tệp', err?.message || String(err));
    }
  });

  // Export File to Downloads (Docs)
  document.querySelectorAll('[data-export-file]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [cat, id] = btn.dataset.exportFile.split(':');
      const item = state.vault[cat]?.find((f) => f.id === id);
      if (!item) return;
      try {
        showToast('Đang giải mã và xuất tệp...', 5000);
        const buf = await loadDecryptedFile(state.key, item.id);
        const savedPath = await exportFileToDownloads(item.name, buf, item.mime);
        showToast(`Đã xuất ra: ${savedPath}`);
      } catch (err) {
        showErrorDetail('Lỗi xuất tệp', err?.message || String(err));
      }
    });
  });

  // Delete File (Docs)
  document.querySelectorAll('[data-del-file]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const [cat, id] = btn.dataset.delFile.split(':');
        state.vault[cat] = state.vault[cat].filter((f) => f.id !== id);
        await deleteEncryptedFile(id);
        await persistVault();
        render();
      } catch (err) {
        showErrorDetail('Lỗi xóa tệp', err?.message || String(err));
      }
    });
  });

  // Modal events
  const closeModal = () => {
    if (state.modal?.url) URL.revokeObjectURL(state.modal.url);
    state.modal = null;
    render();
  };
  document.getElementById('close-modal')?.addEventListener('click', closeModal);
  document.getElementById('close-modal-ok')?.addEventListener('click', closeModal);

  document.getElementById('gen-pw-btn')?.addEventListener('click', () => {
    document.getElementById('pw-pass').value = generateStrongPassword(16);
  });

  document.getElementById('pw-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      state.vault.passwords.push({
        id: crypto.randomUUID(),
        title: document.getElementById('pw-title').value.trim(),
        username: document.getElementById('pw-user').value.trim(),
        password: document.getElementById('pw-pass').value
      });
      await persistVault();
      state.modal = null;
      render();
    } catch (err) {
      showErrorDetail('Lỗi lưu mật khẩu', err?.message || String(err));
    }
  });

  document.getElementById('note-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      state.vault.notes.push({
        id: crypto.randomUUID(),
        title: document.getElementById('note-title').value.trim(),
        content: document.getElementById('note-content').value
      });
      await persistVault();
      state.modal = null;
      render();
    } catch (err) {
      showErrorDetail('Lỗi lưu ghi chú', err?.message || String(err));
    }
  });

  document.getElementById('export-vault-btn')?.addEventListener('click', async () => {
    try {
      showToast('Đang xuất toàn bộ dữ liệu Zero...', 5000);
      const path = await exportFullVault(state.vault);
      showToast(`Đã xuất file dự phòng: ${path}`);
    } catch (err) {
      showErrorDetail('Lỗi xuất file (.vault)', err?.message || String(err));
    }
  });

  const importVaultInput = document.getElementById('import-vault-input');
  importVaultInput?.addEventListener('click', () => {
    state.pickingFile = true;
  });
  importVaultInput?.addEventListener('change', async (e) => {
    state.pickingFile = false;
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importFullVault(text);
      lockVault('Đã nhập file .vault! Vui lòng mở khóa lại Zero.');
    } catch (err) {
      showErrorDetail('Lỗi nhập file .vault', err?.message || String(err));
    }
  });

  // Settings events
  document.getElementById('toggle-biometric')?.addEventListener('change', async (e) => {
    const enabled = e.target.checked;
    if (enabled) {
      const avail = await isBiometricAvailable();
      if (!avail.available) {
        e.target.checked = false;
        showToast(avail.reason || 'Thiết bị không hỗ trợ mở khóa bằng vân tay.');
        return;
      }
      try {
        await saveBiometricSecret(state.currentSecret);
        state.meta.biometricEnabled = true;
        await writeMeta(state.meta);
        showToast('Đã bật mở khóa bằng vân tay.');
      } catch (err) {
        e.target.checked = false;
        showErrorDetail('Không thể bật vân tay', err?.message || String(err));
      }
    } else {
      await clearBiometricSecret();
      state.meta.biometricEnabled = false;
      await writeMeta(state.meta);
      showToast('Đã tắt mở khóa bằng vân tay.');
    }
  });

  document.getElementById('toggle-auto-exit')?.addEventListener('change', async (e) => {
    state.meta.autoExitOnFail = e.target.checked;
    await writeMeta(state.meta);
    showToast(e.target.checked ? 'Đã bật tự thoát khi nhập sai.' : 'Đã tắt tự thoát khi nhập sai.');
  });

  document.getElementById('toggle-auto-delete')?.addEventListener('change', async (e) => {
    const enabled = e.target.checked;
    setAutoDeletePref(enabled);
    state.meta.autoDeleteOriginal = enabled;
    await writeMeta(state.meta);
    showToast(enabled ? 'Đã bật tự động xóa file gốc sau khi nhập.' : 'Đã tắt tự động xóa file gốc.');
  });

  document.getElementById('open-all-files-btn')?.addEventListener('click', async () => {
    try {
      await openAllFilesAccessSettings();
    } catch (err) {
      showErrorDetail('Lỗi mở Cài đặt', err?.message || String(err));
    }
  });

  document.getElementById('check-ota-btn')?.addEventListener('click', async () => {
    const statusEl = document.getElementById('ota-status-text');
    const res = await checkForUpdate(true, (msg) => {
      if (statusEl) statusEl.textContent = msg;
    });
    if (statusEl && res?.message) statusEl.textContent = res.message;
    showToast(res?.message || 'Hoàn tất kiểm tra cập nhật.');
  });

  document.querySelectorAll('[data-settings-lock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settingsLockType = btn.dataset.settingsLock;
      render();
    });
  });

  document.getElementById('change-lock-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newSecret = document.getElementById('new-lock-secret').value;
    const confirmSecret = document.getElementById('confirm-lock-secret').value;
    const lockType = state.settingsLockType;

    const errMsg = validateSecret(newSecret, lockType);
    if (errMsg) {
      showToast(errMsg);
      return;
    }
    if (newSecret !== confirmSecret) {
      showToast('Xác nhận mật khẩu / mã PIN không khớp.');
      return;
    }

    const saveBtn = document.getElementById('save-lock-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Đang cập nhật...';

    try {
      const newSalt = generateSalt();
      const newKek = await deriveKey(newSecret, newSalt);

      let activeDek = state.key;
      if (state.isLegacyKey) {
        const newDek = await generateDEK();
        const allFiles = [...(state.vault.media || []), ...(state.vault.docs || [])];
        for (const item of allFiles) {
          const plainBuf = await loadDecryptedFile(state.key, item.id);
          await saveEncryptedFile(newDek, item.id, plainBuf);
        }
        state.key = newDek;
        state.isLegacyKey = false;
        activeDek = newDek;
        await persistVault();
      }

      const wrappedDek = await wrapDEK(newKek, activeDek);
      const updatedMeta = {
        ...(state.meta || {}),
        salt: arrayBufferToBase64(newSalt),
        iterations: 600000,
        lockType,
        wrappedDek
      };
      await writeMeta(updatedMeta);
      state.meta = updatedMeta;
      state.currentSecret = newSecret;

      if (updatedMeta.biometricEnabled) {
        await saveBiometricSecret(newSecret);
      }

      showToast(lockType === 'pin' ? 'Đã chuyển sang Mã PIN nhanh!' : 'Đã chuyển sang Mật khẩu chữ + số!');
      state.modal = null;
      render();
    } catch (err) {
      showErrorDetail('Lỗi đổi phương thức khóa', err?.message || String(err));
      saveBtn.disabled = false;
      saveBtn.textContent = 'Lưu phương thức khóa';
    }
  });
}

initOtaUpdater().then(() => {
  checkForUpdate(false);
});
render();
