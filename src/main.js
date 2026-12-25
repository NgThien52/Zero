import { App as CapApp } from '@capacitor/app';

// Unregister any legacy Service Workers and clear old browser caches
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
    }
  }).catch(() => {});
}
if (typeof caches !== 'undefined') {
  caches.keys().then((names) => {
    for (const name of names) {
      caches.delete(name);
    }
  }).catch(() => {});
}
import { Capacitor } from '@capacitor/core';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import {
  CARO_SIZE,
  checkWin,
  createEmptyBoard,
  isBoardFull,
  pickBestAiMove
} from './services/caro.js';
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
  backupHiddenOriginal,
  checkAllFilesAccess,
  deleteOriginalMediaBatch,
  getAutoDeletePref,
  openAllFilesAccessSettings,
  pickNativeMedia,
  purgeHiddenOriginal,
  readNativeMediaBytes,
  restoreOriginalToGallery,
  setAutoDeletePref
} from './services/mediaVault.js';
import {
  deleteEncryptedFile,
  exportFileToDownloads,
  exportFullVault,
  importFullVault,
  loadDecoyData,
  loadDecryptedFile,
  loadVaultData,
  readMeta,
  readNativeFileAsArrayBuffer,
  saveDecoyData,
  saveEncryptedFile,
  saveVaultData,
  tryDeleteOriginalFile,
  writeMeta
} from './services/storage.js';
import { checkAndApplyOtaUpdate, getApkDownloadUrl, initOtaUpdater } from './services/updater.js';

const CLIPBOARD_CLEAR_MS = 30 * 1000;
const LONG_PRESS_MS = 400;
const TRASH_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

const MEDIA_EXT_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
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

function heicToJpgName(name = '') {
  if (/\.(heic|heif)$/i.test(name)) {
    return name.replace(/\.(heic|heif)$/i, '.jpg');
  }
  return name ? `${name}.jpg` : 'image.jpg';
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
  return false;
}

function emptyVault() {
  return {
    passwords: [],
    notes: [],
    media: [],
    docs: [],
    folders: { media: [], docs: [] },
    trash: { passwords: [], notes: [], media: [], docs: [] }
  };
}

function normalizeVault(loaded) {
  return {
    passwords: loaded?.passwords || [],
    notes: loaded?.notes || [],
    media: loaded?.media || [],
    docs: loaded?.docs || [],
    folders: {
      media: loaded?.folders?.media || [],
      docs: loaded?.folders?.docs || []
    },
    trash: {
      passwords: loaded?.trash?.passwords || [],
      notes: loaded?.trash?.notes || [],
      media: loaded?.trash?.media || [],
      docs: loaded?.trash?.docs || []
    }
  };
}

const state = {
  unlocked: false,
  isDecoy: false,
  key: null,
  isLegacyKey: false,
  currentSecret: null,
  meta: null,
  activeTab: 'passwords',
  vault: emptyVault(),
  clipboardTimer: null,
  pickingFile: false,
  biometricAutoTriggered: false,
  biometricInFlight: false,
  allFilesAccessGranted: false,
  biometricHardwareReady: false,
  setupLockType: 'password',
  settingsLockType: 'password',
  revealedPasswordIds: new Set(),
  selectionMode: { passwords: false, notes: false, media: false, docs: false },
  selectedIds: { passwords: new Set(), notes: new Set(), media: new Set(), docs: new Set() },
  trashView: { passwords: false, notes: false, media: false, docs: false },
  trashSelectedMedia: new Set(),
  currentFolder: { media: null, docs: null },
  searchQuery: { passwords: '', notes: '', media: '', docs: '' },
  healthReport: '',
  authError: '',
  caro: {
    board: createEmptyBoard(),
    mode: 'ai',
    turn: 'X',
    winner: null,
    winLine: null,
    history: [],
    scores: { X: 0, O: 0 }
  },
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
  state.isDecoy = false;
  state.key = null;
  state.isLegacyKey = false;
  state.currentSecret = null;
  state.vault = emptyVault();
  state.revealedPasswordIds.clear();
  state.selectionMode = { passwords: false, notes: false, media: false, docs: false };
  state.selectedIds = { passwords: new Set(), notes: new Set(), media: new Set(), docs: new Set() };
  state.trashView = { passwords: false, notes: false, media: false, docs: false };
  state.trashSelectedMedia.clear();
  state.currentFolder = { media: null, docs: null };
  state.searchQuery = { passwords: '', notes: '', media: '', docs: '' };
  state.healthReport = '';
  state.lightbox = null;
  state.modal = null;
  state.pickingFile = false;
  state.biometricAutoTriggered = false;
  clearMediaCache();
  render();
  if (reason) showToast(reason);
}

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

let wasAppActive = true;
try {
  CapApp.addListener('appStateChange', ({ isActive }) => {
    if (!isActive && state.unlocked && !state.pickingFile) {
      lockVault('Đã tự động khóa khi thoát ứng dụng.');
    }
    if (isActive && !wasAppActive) {
      checkAndApplyOtaUpdate(false, null, (msg) => showToast(msg, 4000));
    }
    wasAppActive = isActive;
  });

  // Handle Android hardware Back button (close overlays/sub-views before minimizing)
  CapApp.addListener('backButton', () => {
    if (state.lightbox) {
      state.lightbox = null;
      render();
      return;
    }
    if (state.modal) {
      if (state.modal.url) URL.revokeObjectURL(state.modal.url);
      state.modal = null;
      render();
      return;
    }
    if (state.unlocked && !state.isDecoy) {
      const tab = state.activeTab;
      if (state.trashView[tab]) {
        state.trashView[tab] = false;
        state.trashSelectedMedia.clear();
        render();
        return;
      }
      if (state.selectionMode[tab]) {
        state.selectionMode[tab] = false;
        state.selectedIds[tab].clear();
        render();
        return;
      }
      if ((tab === 'media' || tab === 'docs') && state.currentFolder[tab]) {
        state.currentFolder[tab] = null;
        render();
        return;
      }
      if (tab !== 'passwords') {
        state.activeTab = 'passwords';
        render();
        return;
      }
    }
    CapApp.minimizeApp();
  });
} catch {
  // Web environment
}

// Flip-to-Lock (Accelerometer Z-axis face-down detection sustained >= 300ms)
let faceDownSince = 0;
window.addEventListener('devicemotion', (e) => {
  if (!state.unlocked || !state.meta?.flipToLock || state.pickingFile) {
    faceDownSince = 0;
    return;
  }
  const z = e?.accelerationIncludingGravity?.z;
  if (typeof z !== 'number') return;
  if (z < -7.5) {
    const now = Date.now();
    if (!faceDownSince) {
      faceDownSince = now;
    } else if (now - faceDownSince >= 300) {
      faceDownSince = 0;
      lockVault('Đã khóa tức thì khi úp điện thoại.');
    }
  } else {
    faceDownSince = 0;
  }
}, { passive: true });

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
        // Ignore
      }
    }, CLIPBOARD_CLEAR_MS);
  } catch {
    showToast('Không thể truy cập clipboard.');
  }
}

async function cleanupExpiredTrash() {
  const now = Date.now();
  let changed = false;
  for (const cat of ['passwords', 'notes', 'media', 'docs']) {
    const kept = [];
    for (const item of state.vault.trash?.[cat] || []) {
      const deletedMs = item.deletedAt ? new Date(item.deletedAt).getTime() : now;
      if (now - deletedMs >= TRASH_RETENTION_MS) {
        if (cat === 'media' || cat === 'docs') {
          await deleteEncryptedFile(item.id);
          if (item.hiddenFileName) await purgeHiddenOriginal(item.hiddenFileName);
          if (cat === 'media') revokeMediaCacheItem(item.id);
        }
        changed = true;
      } else {
        kept.push(item);
      }
    }
    if (state.vault.trash) state.vault.trash[cat] = kept;
  }
  if (changed) {
    await persistVault();
  }
}

async function moveItemsToTrash(category, ids) {
  const idSet = new Set(ids);
  if (!state.vault.trash) state.vault.trash = { passwords: [], notes: [], media: [], docs: [] };
  if (!state.vault.trash[category]) state.vault.trash[category] = [];
  const nowIso = new Date().toISOString();
  const moved = [];
  const remaining = [];
  for (const item of state.vault[category] || []) {
    if (idSet.has(item.id)) {
      moved.push({ ...item, deletedAt: nowIso });
      if (category === 'media') revokeMediaCacheItem(item.id);
    } else {
      remaining.push(item);
    }
  }
  state.vault[category] = remaining;
  state.vault.trash[category].unshift(...moved);
  await persistVault();
  return moved.length;
}

function daysRemainingInTrash(deletedAt) {
  const elapsed = Date.now() - new Date(deletedAt || Date.now()).getTime();
  return Math.max(1, Math.ceil((TRASH_RETENTION_MS - elapsed) / (24 * 60 * 60 * 1000)));
}

async function persistVault() {
  if (!state.key) {
    throw new Error('Zero đang bị khóa (thiếu khóa mã hóa).');
  }
  await (state.isDecoy ? saveDecoyData(state.key, state.vault) : saveVaultData(state.key, state.vault));
}

function resetCaroGame(keepScores = true) {
  state.caro = {
    board: createEmptyBoard(),
    mode: state.caro?.mode || 'ai',
    turn: 'X',
    winner: null,
    winLine: null,
    history: [],
    scores: keepScores && state.caro?.scores ? state.caro.scores : { X: 0, O: 0 }
  };
}

async function hashDecoyPin(saltB64, pin) {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`${saltB64}:${pin}`));
  return arrayBufferToBase64(digest);
}

async function unlockWithSecret(secret, meta) {
  // 1. Check multi-decoy PIN hashes first -> enter Zero Caro disguise mode
  const decoyList = meta.decoyHashes || [];
  if (decoyList.length > 0) {
    const h = await hashDecoyPin(meta.salt, secret);
    if (decoyList.some((d) => d.hash === h)) {
      state.isDecoy = true;
      state.key = null;
      state.isLegacyKey = false;
      state.currentSecret = null;
      state.meta = meta;
      state.authError = '';
      resetCaroGame(false);
      state.unlocked = true;
      render();
      return;
    }
  }

  // 2. Try unlocking real vault
  const salt = new Uint8Array(base64ToArrayBuffer(meta.salt));
  const kek = await deriveKey(secret, salt);

  let dek = kek;
  let isLegacyKey = true;
  if (meta.wrappedDek) {
    dek = await unwrapDEK(kek, meta.wrappedDek);
    isLegacyKey = false;
  }
  const loaded = await loadVaultData(dek);
  state.isDecoy = false;
  state.key = dek;
  state.isLegacyKey = isLegacyKey;
  state.currentSecret = secret;
  state.meta = meta;
  state.authError = '';
  state.settingsLockType = meta.lockType || 'password';
  state.vault = normalizeVault(loaded);
  state.unlocked = true;
  await cleanupExpiredTrash();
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
  } catch {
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

  appEl.innerHTML = `
    <div class="auth-screen">
      <div class="auth-box">
        <div class="auth-logo"><img src="./zero-logo.png" alt="Zero" class="zero-logo-img" /></div>
        <h1 class="auth-title">Zero</h1>
        <p class="auth-desc">
          ${isSetup
            ? 'Thiết lập khóa bảo vệ lần đầu. Dữ liệu được mã hóa AES-GCM 256-bit (PBKDF2 600.000 vòng).'
            : 'Nhập mã PIN 4 số'}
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
              class="input"
              type="password"
              ${isSetup && isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"' : 'placeholder="••••"'}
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
          <div id="auth-error-msg" class="auth-error">${escapeHtml(state.authError || '')}</div>
          <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
            ${icon('Lock', 17)}
            <span>${isSetup ? 'Tạo Zero' : 'Mở khóa'}</span>
          </button>
        </form>

        ${biometricEnabled ? `
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            ${icon('Fingerprint', 18)}
            <span>Quét vân tay để mở khóa</span>
          </button>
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
          flipToLock: false,
          createdAt: new Date().toISOString()
        };
        await writeMeta(newMeta);

        state.meta = newMeta;
        state.isDecoy = false;
        state.key = dek;
        state.isLegacyKey = false;
        state.currentSecret = secret;
        state.settingsLockType = lockType;
        state.vault = emptyVault();
        await persistVault();
        state.unlocked = true;
        render();
      } catch (err) {
        showToast('Lỗi khởi tạo: ' + (err?.message || String(err)), 6000);
        btn.disabled = false;
        btn.innerHTML = `${icon('Lock', 17)}<span>Tạo Zero</span>`;
      }
    } else {
      state.authError = '';
      btn.disabled = true;
      btn.innerHTML = `<span>Đang giải mã...</span>`;
      try {
        await unlockWithSecret(secret, meta);
      } catch {
        state.authError = 'Mã PIN không chính xác, vui lòng thử lại';
        const errEl = document.getElementById('auth-error-msg');
        if (errEl) errEl.textContent = state.authError;
        btn.disabled = false;
        btn.innerHTML = `${icon('Lock', 17)}<span>Mở khóa</span>`;
      }
    }
  });

  document.getElementById('biometric-unlock-btn')?.addEventListener('click', () => {
    if (meta) triggerBiometricUnlock(meta);
  });

  if (biometricEnabled && !state.biometricAutoTriggered) {
    state.biometricAutoTriggered = true;
    setTimeout(() => {
      if (!state.unlocked && !state.biometricInFlight) {
        triggerBiometricUnlock(meta);
      }
    }, 450);
  }
}

function renderSearchBar(tab, placeholder) {
  const q = state.searchQuery[tab] || '';
  return `
    <div class="search-bar">
      <span class="search-icon">${icon('Search', 16)}</span>
      <input
        type="search"
        class="search-input"
        id="search-input-${tab}"
        data-search-tab="${tab}"
        value="${escapeHtml(q)}"
        placeholder="${escapeHtml(placeholder)}"
      />
    </div>
  `;
}

function renderTrashButton(tab) {
  const count = (state.vault.trash?.[tab] || []).length;
  return `
    <button type="button" class="btn-trash-square" data-open-trash="${tab}" aria-label="Thùng rác">
      ${icon('Trash2', 17)}
      ${count > 0 ? `<span class="trash-badge">${count}</span>` : ''}
    </button>
  `;
}

function renderFolderBar(category) {
  const folders = state.vault.folders?.[category] || [];
  const activeId = state.currentFolder[category];
  return `
    <div class="folder-bar">
      <button class="folder-chip ${activeId === null ? 'active' : ''}" data-select-folder="${category}:">
        ${icon('Folder', 14)}<span>Tất cả</span>
      </button>
      ${folders.map((f) => `
        <button class="folder-chip ${activeId === f.id ? 'active' : ''}" data-select-folder="${category}:${f.id}">
          ${icon('Folder', 14)}<span>${escapeHtml(f.name)}</span>
        </button>
      `).join('')}
      <button class="folder-chip" id="create-folder-btn-${category}">
        ${icon('FolderPlus', 14)}<span>Tạo thư mục</span>
      </button>
      ${activeId ? `
        <button class="folder-chip" id="rename-folder-btn-${category}" title="Đổi tên">${icon('Edit3', 14)}</button>
        <button class="folder-chip" id="delete-folder-btn-${category}" title="Xóa thư mục" style="color:#F87171;">${icon('Trash2', 14)}</button>
      ` : ''}
    </div>
  `;
}

function renderTrashView(category) {
  const list = state.vault.trash?.[category] || [];
  const q = (state.searchQuery[category] || '').trim().toLowerCase();
  const filtered = q
    ? list.filter((i) => ((i.name || i.title || '') + ' ' + (i.username || '')).toLowerCase().includes(q))
    : list;

  if (category === 'media') {
    const selCount = state.trashSelectedMedia.size;
    return `
      <div class="toolbar">
        <div class="row">
          <button class="btn btn-sm btn-icon" data-close-trash="media" aria-label="Quay lại">${icon('ArrowLeft', 16)}</button>
          <strong>Thùng rác Media (${filtered.length})</strong>
        </div>
        ${filtered.length > 0 ? `
          <button class="btn btn-sm" id="trash-media-select-all">
            ${icon('CheckSquare', 15)}<span>${selCount === filtered.length ? 'Bỏ chọn' : 'Chọn tất cả'}</span>
          </button>
        ` : ''}
      </div>
      ${renderSearchBar('media', 'Tìm trong thùng rác...')}
      ${selCount > 0 ? `
        <div class="batch-bar" style="flex-direction:column;align-items:stretch;">
          <div style="font-size:0.8rem;font-weight:600;">Đã chọn ${selCount} mục</div>
          <div class="row-wrap">
            <button class="btn btn-sm" id="trash-media-restore-sel">${icon('RotateCcw', 15)}<span>Khôi phục</span></button>
            <button class="btn btn-primary btn-sm" id="trash-media-gallery-sel">${icon('Eye', 15)}<span>Xóa &amp; Hiện lại ở Bộ sưu tập</span></button>
            <button class="btn btn-danger btn-sm" id="trash-media-purge-sel">${icon('Trash2', 15)}<span>Xóa vĩnh viễn</span></button>
          </div>
        </div>
      ` : ''}
      ${filtered.length === 0 ? '<div class="empty-state">Thùng rác Media đang trống.</div>' : `
        <div class="trash-media-grid">
          ${filtered.map((item) => {
            const cached = mediaUrlCache.get(item.id);
            const isSelected = state.trashSelectedMedia.has(item.id);
            const days = daysRemainingInTrash(item.deletedAt);
            return `
              <div class="trash-media-cell ${isSelected ? 'selected' : ''}" data-trash-media-id="${item.id}">
                ${renderMediaCellInner(item, cached, isSelected, true)}
                <span class="trash-days-badge">${days}d</span>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  return `
    <div class="toolbar">
      <div class="row">
        <button class="btn btn-sm btn-icon" data-close-trash="${category}" aria-label="Quay lại">${icon('ArrowLeft', 16)}</button>
        <strong>Thùng rác (${filtered.length})</strong>
      </div>
      ${list.length > 0 ? `
        <button class="btn btn-danger btn-sm" id="empty-trash-btn" data-empty-trash="${category}">
          ${icon('Trash2', 15)}<span>Dọn sạch</span>
        </button>
      ` : ''}
    </div>
    ${renderSearchBar(category, 'Tìm trong thùng rác...')}
    <p class="card-sub" style="margin-bottom:10px;">Mục trong thùng rác sẽ tự động xóa vĩnh viễn sau 7 ngày.</p>
    ${filtered.length === 0 ? '<div class="empty-state">Thùng rác đang trống.</div>' : ''}
    ${filtered.map((item) => `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(item.name || item.title)}</div>
            <div class="card-sub">${item.username ? escapeHtml(item.username) + ' • ' : (item.size ? formatSize(item.size) + ' • ' : '')}Còn ${daysRemainingInTrash(item.deletedAt)} ngày</div>
          </div>
        </div>
        <div class="row-wrap">
          <button class="btn btn-sm" data-trash-restore="${category}:${item.id}">
            ${icon('RotateCcw', 15)}<span>Khôi phục</span>
          </button>
          ${category === 'docs' ? `
            <button class="btn btn-primary btn-sm" data-trash-gallery="${category}:${item.id}">
              ${icon('Eye', 15)}<span>Xóa &amp; Xuất ra máy</span>
            </button>
          ` : ''}
          <button class="btn btn-danger btn-sm" data-trash-purge="${category}:${item.id}">
            ${icon('Trash2', 15)}<span>Xóa vĩnh viễn</span>
          </button>
        </div>
      </div>
    `).join('')}
  `;
}

function renderPasswordsTab() {
  if (state.trashView.passwords) return renderTrashView('passwords');
  const q = (state.searchQuery.passwords || '').trim().toLowerCase();
  const allList = state.vault.passwords;
  const list = q
    ? allList.filter((p) => (p.title || '').toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q))
    : allList;
  const selMode = state.selectionMode.passwords;
  const selSet = state.selectedIds.passwords;

  return `
    <div class="toolbar">
      <strong>Mật khẩu (${list.length})</strong>
      <div class="row">
        ${allList.length > 0 ? `
          <button class="btn btn-sm" id="toggle-select-passwords-btn">
            ${icon('CheckSquare', 16)}<span>${selMode ? 'Xong' : 'Chọn'}</span>
          </button>
        ` : ''}
        ${renderTrashButton('passwords')}
        <button class="btn btn-primary btn-sm" id="add-pw-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${renderSearchBar('passwords', 'Tìm tài khoản, dịch vụ...')}
    ${selMode ? `
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${selSet.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="passwords">${selSet.size === list.length && list.length > 0 ? 'Bỏ chọn' : 'Tất cả'}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="passwords" ${selSet.size === 0 ? 'disabled' : ''}>${icon('Trash2', 15)}<span>Xóa (${selSet.size})</span></button>
        </div>
      </div>
    ` : ''}
    ${list.length === 0 ? '<div class="empty-state">Chưa có mật khẩu nào phù hợp.</div>' : ''}
    ${list.map((item) => {
      const isRevealed = state.revealedPasswordIds.has(item.id);
      const isSelected = selSet.has(item.id);
      return `
        <div class="card selectable ${isSelected ? 'selected' : ''}" data-longpress="passwords:${item.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(item.title)}</div>
              <div class="card-sub">${escapeHtml(item.username)}</div>
            </div>
            ${selMode
              ? `<span class="card-select-pill">${isSelected ? icon('Check', 13) : ''}</span>`
              : `<button class="btn btn-danger btn-sm btn-icon" data-del-pw="${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>`}
          </div>
          ${!selMode ? `
            ${isRevealed ? `<div class="pw-reveal-box"><span>${escapeHtml(item.password)}</span></div>` : ''}
            <div class="row-wrap">
              <button class="btn btn-sm" data-toggle-pw="${item.id}">${icon(isRevealed ? 'EyeOff' : 'Eye', 16)}<span>${isRevealed ? 'Ẩn' : 'Xem'}</span></button>
              <button class="btn btn-sm" data-copy-user="${item.id}">${icon('Copy', 16)}<span>Copy TK</span></button>
              <button class="btn btn-primary btn-sm" data-copy-pw="${item.id}">${icon('Copy', 16)}<span>Copy MK (30s)</span></button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('')}
  `;
}

function renderNotesTab() {
  if (state.trashView.notes) return renderTrashView('notes');
  const q = (state.searchQuery.notes || '').trim().toLowerCase();
  const allList = state.vault.notes;
  const list = q
    ? allList.filter((n) => (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q))
    : allList;
  const selMode = state.selectionMode.notes;
  const selSet = state.selectedIds.notes;

  return `
    <div class="toolbar">
      <strong>Ghi chú (${list.length})</strong>
      <div class="row">
        ${allList.length > 0 ? `
          <button class="btn btn-sm" id="toggle-select-notes-btn">
            ${icon('CheckSquare', 16)}<span>${selMode ? 'Xong' : 'Chọn'}</span>
          </button>
        ` : ''}
        ${renderTrashButton('notes')}
        <button class="btn btn-primary btn-sm" id="add-note-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${renderSearchBar('notes', 'Tìm tiêu đề, nội dung ghi chú...')}
    ${selMode ? `
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${selSet.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="notes">${selSet.size === list.length && list.length > 0 ? 'Bỏ chọn' : 'Tất cả'}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="notes" ${selSet.size === 0 ? 'disabled' : ''}>${icon('Trash2', 15)}<span>Xóa (${selSet.size})</span></button>
        </div>
      </div>
    ` : ''}
    ${list.length === 0 ? '<div class="empty-state">Chưa có ghi chú nào phù hợp.</div>' : ''}
    ${list.map((item) => {
      const isSelected = selSet.has(item.id);
      return `
        <div class="card selectable ${isSelected ? 'selected' : ''}" data-longpress="notes:${item.id}">
          <div class="card-header">
            <div class="card-title">${escapeHtml(item.title)}</div>
            ${selMode
              ? `<span class="card-select-pill">${isSelected ? icon('Check', 13) : ''}</span>`
              : `<button class="btn btn-danger btn-sm btn-icon" data-del-note="${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>`}
          </div>
          <div class="card-sub" style="white-space: pre-wrap;">${escapeHtml(item.content)}</div>
        </div>
      `;
    }).join('')}
  `;
}

function getFilteredMedia() {
  const folderId = state.currentFolder.media;
  const q = (state.searchQuery.media || '').trim().toLowerCase();
  return state.vault.media.filter((item) => {
    if (folderId && item.folderId !== folderId) return false;
    if (q && !(item.name || '').toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderMediaCellInner(item, cached, forceSelected = null, forceShowCheck = false) {
  const { mime } = resolveFileInfo({ name: item.name, type: item.mime }, 'media');
  const isSelected = forceSelected !== null ? forceSelected : state.selectedIds.media.has(item.id);
  const showCheck = forceShowCheck || state.selectionMode.media;
  const checkHtml = showCheck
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
  const isTrash = state.trashView.media;
  const items = isTrash ? (state.vault.trash?.media || []) : getFilteredMedia();
  for (const item of items) {
    if (mediaUrlCache.has(item.id) || mediaLoadingSet.has(item.id)) continue;
    mediaLoadingSet.add(item.id);
    ensureMediaCached(item)
      .then((cached) => {
        mediaLoadingSet.delete(item.id);
        if (!state.unlocked || state.activeTab !== 'media') return;
        const selector = isTrash
          ? `.trash-media-cell[data-trash-media-id="${item.id}"]`
          : `.media-cell[data-media-id="${item.id}"]`;
        const cell = document.querySelector(selector);
        if (cell) {
          if (isTrash) {
            const days = daysRemainingInTrash(item.deletedAt);
            const isSel = state.trashSelectedMedia.has(item.id);
            cell.innerHTML = `${renderMediaCellInner(item, cached, isSel, true)}<span class="trash-days-badge">${days}d</span>`;
          } else {
            cell.innerHTML = renderMediaCellInner(item, cached);
          }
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
  if (state.trashView.media) {
    return renderTrashView('media');
  }
  const list = getFilteredMedia();
  const selMode = state.selectionMode.media;
  const selSet = state.selectedIds.media;
  const selectedCount = selSet.size;
  const isNative = Capacitor.isNativePlatform();

  return `
    <div class="toolbar">
      <strong>Media (${list.length})</strong>
      <div class="row">
        ${state.vault.media.length > 0 ? `
          <button class="btn btn-sm" id="toggle-select-media-btn">
            ${icon('CheckSquare', 16)}
            <span>${selMode ? 'Xong' : 'Chọn'}</span>
          </button>
        ` : ''}
        ${renderTrashButton('media')}
        ${isNative ? `
          <button class="btn btn-primary btn-sm" id="native-add-media-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
        ` : `
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${icon('Plus', 16)}<span>Thêm mới</span>
            <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>

    ${renderSearchBar('media', 'Tìm tên ảnh, video, âm thanh...')}
    ${renderFolderBar('media')}

    ${selMode ? `
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${selectedCount}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="media">${selectedCount === list.length && list.length > 0 ? 'Bỏ chọn' : 'Tất cả'}</button>
          <button class="btn btn-sm" data-batch-move="media" ${selectedCount === 0 ? 'disabled' : ''}>${icon('FolderInput', 15)}<span>Chuyển</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="media" ${selectedCount === 0 ? 'disabled' : ''}>${icon('Trash2', 15)}<span>Xóa</span></button>
        </div>
      </div>
    ` : ''}

    ${list.length === 0 ? '<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào trong mục này.</div>' : `
      <div class="media-grid">
        ${list.map((item) => {
          const cached = mediaUrlCache.get(item.id);
          const isSelected = selSet.has(item.id);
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
  const list = getFilteredMedia();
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
        <button class="lightbox-action-btn danger" id="lb-delete-btn">${icon('Trash2', 17)}<span>Xóa khỏi Zero</span></button>
      </div>
    </div>
  `;
}

function getFilteredDocs() {
  const folderId = state.currentFolder.docs;
  const q = (state.searchQuery.docs || '').trim().toLowerCase();
  return state.vault.docs.filter((item) => {
    if (folderId && item.folderId !== folderId) return false;
    if (q && !(item.name || '').toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderDocsTab() {
  if (state.trashView.docs) {
    return renderTrashView('docs');
  }
  const list = getFilteredDocs();
  const selMode = state.selectionMode.docs;
  const selSet = state.selectedIds.docs;
  const isNative = Capacitor.isNativePlatform();

  return `
    <div class="toolbar">
      <strong>Tài liệu (${list.length})</strong>
      <div class="row">
        ${state.vault.docs.length > 0 ? `
          <button class="btn btn-sm" id="toggle-select-docs-btn">
            ${icon('CheckSquare', 16)}<span>${selMode ? 'Xong' : 'Chọn'}</span>
          </button>
        ` : ''}
        ${renderTrashButton('docs')}
        ${isNative ? `
          <button class="btn btn-primary btn-sm" id="native-add-doc-btn">${icon('Plus', 16)}<span>Thêm mới</span></button>
        ` : `
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${icon('Plus', 16)}<span>Thêm mới</span>
            <input type="file" id="add-doc-input" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>
    ${renderSearchBar('docs', 'Tìm tên tài liệu (PDF, Word, ZIP...)...')}
    ${renderFolderBar('docs')}
    ${selMode ? `
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${selSet.size}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="docs">${selSet.size === list.length && list.length > 0 ? 'Bỏ chọn' : 'Tất cả'}</button>
          <button class="btn btn-sm" data-batch-move="docs" ${selSet.size === 0 ? 'disabled' : ''}>${icon('FolderInput', 15)}<span>Chuyển</span></button>
          <button class="btn btn-primary btn-sm" id="batch-export-docs-btn" ${selSet.size === 0 ? 'disabled' : ''}>${icon('Download', 15)}<span>Xuất</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="docs" ${selSet.size === 0 ? 'disabled' : ''}>${icon('Trash2', 15)}<span>Xóa</span></button>
        </div>
      </div>
    ` : ''}
    ${list.length === 0 ? '<div class="empty-state">Chưa có tài liệu nào trong mục này.</div>' : ''}
    ${list.map((item) => {
      const isSelected = selSet.has(item.id);
      return `
        <div class="card selectable ${isSelected ? 'selected' : ''}" data-longpress="docs:${item.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(item.name)}</div>
              <div class="card-sub">${escapeHtml(item.mime || 'Tệp tin')} • ${formatSize(item.size)}</div>
            </div>
            ${selMode
              ? `<span class="card-select-pill">${isSelected ? icon('Check', 13) : ''}</span>`
              : `<button class="btn btn-danger btn-sm btn-icon" data-del-file="docs:${item.id}" aria-label="Xóa">${icon('Trash2', 16)}</button>`}
          </div>
          ${!selMode ? `
            <div class="row-wrap">
              <button class="btn btn-primary btn-sm" data-export-file="docs:${item.id}">${icon('Download', 16)}<span>Xuất ra Download</span></button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('')}
  `;
}

function getVaultStorageBytes() {
  const mediaBytes = (state.vault.media || []).reduce((acc, i) => acc + (i.size || 0), 0);
  const docsBytes = (state.vault.docs || []).reduce((acc, i) => acc + (i.size || 0), 0);
  return mediaBytes + docsBytes;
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
  if (state.modal.type === 'folder-name') {
    const isEdit = Boolean(state.modal.folderId);
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>${isEdit ? 'Đổi tên thư mục' : 'Tạo thư mục mới'}</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <form id="folder-name-form">
            <input class="input" id="folder-name-input" value="${escapeHtml(state.modal.initialName || '')}" placeholder="Tên thư mục / Album" required />
            <button type="submit" class="btn btn-primary btn-block">${icon('Check', 16)}<span>${isEdit ? 'Lưu tên mới' : 'Tạo thư mục'}</span></button>
          </form>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'move-folder') {
    const cat = state.modal.category;
    const folders = state.vault.folders?.[cat] || [];
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Di chuyển sang thư mục</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-block" data-move-target="${cat}:">${icon('Folder', 16)}<span>Thư mục gốc (Tất cả)</span></button>
            ${folders.map((f) => `
              <button class="btn btn-block" data-move-target="${cat}:${f.id}">${icon('Folder', 16)}<span>${escapeHtml(f.name)}</span></button>
            `).join('')}
          </div>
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
    const flipToLockEnabled = Boolean(state.meta?.flipToLock);
    const isPin = state.settingsLockType === 'pin';
    const isNative = Capacitor.isNativePlatform();
    const otaVer = localStorage.getItem('zero_ota_version') || 'Mặc định';
    const totalUsed = formatSize(getVaultStorageBytes());

    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">${icon('Settings', 18)}<span>Cài đặt</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${icon('X', 16)}</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mở khóa bằng vân tay</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-biometric" ${bioEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự động ẩn ảnh gốc khỏi Bộ sưu tập khi nhập</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-delete" ${autoDeleteEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label" style="display:flex;align-items:center;gap:6px;">${icon('Smartphone', 15)}<span>Úp điện thoại khóa ngay</span></div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-flip-lock" ${flipToLockEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          ${isNative ? `
            <div class="setting-row">
              <div>
                <div class="setting-label">Quyền ẩn ảnh gốc khỏi Bộ sưu tập</div>
                <div class="setting-desc" style="color: ${state.allFilesAccessGranted ? 'var(--success)' : 'var(--gold)'}; font-weight: 600; margin-top: 3px;">
                  ${state.allFilesAccessGranted ? 'Đã cấp quyền' : 'Chưa cấp quyền'}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="open-all-files-btn">
                ${icon('Settings', 15)}<span>Cài đặt</span>
              </button>
            </div>
          ` : ''}

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
            <button type="button" class="btn btn-block" id="check-ota-btn" style="margin-bottom: 8px;">
              ${icon('RefreshCw', 16)}<span>Kiểm tra cập nhật</span>
            </button>
            <div id="ota-status-text" class="card-sub" style="text-align: center; margin-bottom: 8px;"></div>
            <a class="btn btn-sm btn-block" href="${escapeHtml(getApkDownloadUrl())}" target="_blank" rel="noopener" style="text-decoration: none;">
              ${icon('Download', 15)}<span>Tải bản cài đặt mới nhất</span>
            </a>
          </div>

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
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

          ${!state.isDecoy ? `
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
              <div class="setting-label" style="margin-bottom: 8px;">Danh sách mã PIN mồi (Cờ Caro)</div>
              <form id="decoy-pin-form" class="row" style="align-items: stretch;">
                <input id="decoy-pin-input" class="input" style="margin-bottom:0;" type="text" placeholder="VD: 1234, 0000..." required />
                <button type="submit" class="btn btn-primary btn-sm" style="flex-shrink:0;">${icon('Plus', 15)}<span>Thêm mã mồi</span></button>
              </form>
              <div class="decoy-list">
                ${(state.meta?.decoyHashes || []).length === 0
                  ? '<div class="card-sub">Chưa có mã mồi nào.</div>'
                  : (state.meta?.decoyHashes || []).map((d) => `
                    <div class="decoy-chip-row">
                      <span>${escapeHtml(d.label)}</span>
                      <button type="button" class="btn btn-danger btn-sm btn-icon" data-del-decoy="${d.id}" aria-label="Xóa mã mồi">${icon('Trash2', 14)}</button>
                    </div>
                  `).join('')}
              </div>
            </div>

            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
              <div class="setting-label" style="margin-bottom: 8px;">Sao lưu &amp; Khôi phục</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                <button type="button" class="btn btn-sm btn-block" id="settings-export-vault-btn">
                  ${icon('Download', 15)}<span>Xuất toàn bộ dữ liệu (.vault)</span>
                </button>
                <label class="btn btn-primary btn-sm btn-block" style="cursor:pointer;">
                  ${icon('Upload', 15)}<span>Khôi phục từ file .vault</span>
                  <input type="file" id="settings-import-vault-input" accept=".vault,application/json" style="display:none;" />
                </label>
              </div>
            </div>

            <div class="health-box">
              <div class="health-title">${icon('Activity', 16)}<span>Trạng thái hệ thống</span></div>
              <div class="health-item">
                <span class="health-label">Chống chụp màn hình</span>
                <span class="health-val ${isNative ? 'health-ok' : 'health-warn'}">${isNative ? 'Đang bật' : 'Chỉ Android'}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Quyền ẩn ảnh gốc</span>
                <span class="health-val ${!isNative ? 'health-warn' : (state.allFilesAccessGranted ? 'health-ok' : 'health-warn')}">${!isNative ? 'Chỉ Android' : (state.allFilesAccessGranted ? 'Đã cấp quyền' : 'Cần cấp quyền')}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Khóa vân tay</span>
                <span class="health-val ${state.biometricHardwareReady && bioEnabled ? 'health-ok' : 'health-warn'}">${state.biometricHardwareReady ? (bioEnabled ? 'Sẵn sàng' : 'Chưa bật') : 'Không khả dụng'}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Chuẩn mã hóa</span>
                <span class="health-val health-ok">AES-256-GCM</span>
              </div>
              <div class="health-item">
                <span class="health-label">Dung lượng / Phiên bản</span>
                <span class="health-val">${totalUsed} • v${escapeHtml(otaVer)}</span>
              </div>
              <button type="button" class="btn btn-sm btn-block" id="verify-integrity-btn" style="margin-top: 10px;">
                ${icon('ShieldCheck', 15)}<span>Kiểm tra toàn vẹn dữ liệu</span>
              </button>
              ${state.healthReport ? `<div class="card-sub" style="margin-top:8px;color:var(--text);text-align:center;">${escapeHtml(state.healthReport)}</div>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }
  return '';
}

function attachLongPress(el, { onLongPress, onTap }) {
  let timer = null;
  let startX = 0;
  let startY = 0;
  let triggered = false;
  let suppressClick = false;

  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, label, a')) return;
    triggered = false;
    startX = e.clientX;
    startY = e.clientY;
    timer = setTimeout(() => {
      triggered = true;
      suppressClick = true;
      try {
        navigator.vibrate?.(25);
      } catch {
        // Ignore
      }
      onLongPress();
    }, LONG_PRESS_MS);
  });

  const cancel = () => clearTimeout(timer);
  el.addEventListener('pointermove', (e) => {
    if (Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8) {
      cancel();
    }
  });
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);

  el.addEventListener('click', (e) => {
    if (suppressClick || triggered) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
      triggered = false;
      return;
    }
    if (e.target.closest('button, input, label, a')) return;
    onTap();
  });
}

function renderCaroScreen() {
  const { board, mode, turn, winner, winLine, history, scores } = state.caro;
  const lastMove = history.length ? history[history.length - 1] : null;
  const winSet = new Set((winLine || []).map(([r, c]) => `${r},${c}`));

  let statusText = '';
  if (winner === 'DRAW') {
    statusText = 'Hòa nhau!';
  } else if (winner) {
    statusText = winner === 'X'
      ? 'Người chơi X thắng!'
      : (mode === 'ai' ? 'Máy (O) thắng!' : 'Người chơi O thắng!');
  } else {
    statusText = turn === 'X'
      ? 'Lượt của X'
      : (mode === 'ai' ? 'Máy (O) đang suy nghĩ...' : 'Lượt của O');
  }

  appEl.innerHTML = `
    <div class="caro-shell">
      <header class="header">
        <div class="header-title">${icon('Grid3X3', 20)}<span>Zero Caro</span></div>
        <div class="caro-score">
          <span class="caro-x">X: ${scores.X}</span>
          <span style="color:var(--text-muted);">|</span>
          <span class="caro-o">O: ${scores.O}</span>
        </div>
        <button class="btn btn-danger btn-sm" id="caro-lock-btn">${icon('Lock', 16)}<span>Khóa</span></button>
      </header>
      <main class="caro-main">
        <div class="segmented" style="width:100%;max-width:440px;margin-bottom:0;">
          <button type="button" class="segmented-btn ${mode === 'ai' ? 'active' : ''}" data-caro-mode="ai">Đấu với Máy (AI)</button>
          <button type="button" class="segmented-btn ${mode === 'pvp' ? 'active' : ''}" data-caro-mode="pvp">2 Người chơi</button>
        </div>
        <div class="caro-status">${statusText}</div>
        <div class="caro-board">
          ${board.map((row, r) => row.map((cell, c) => {
            const isWin = winSet.has(`${r},${c}`);
            const isLast = lastMove && lastMove.r === r && lastMove.c === c;
            const cls = `caro-cell${isLast ? ' last-move' : ''}${isWin ? ' win-cell' : ''}`;
            const mark = cell === 'X'
              ? '<span class="caro-x">X</span>'
              : (cell === 'O' ? '<span class="caro-o">O</span>' : '');
            return `<button type="button" class="${cls}" data-caro-cell="${r}:${c}">${mark}</button>`;
          }).join('')).join('')}
        </div>
        <div class="caro-controls">
          <button type="button" class="btn" id="caro-undo-btn" ${history.length === 0 ? 'disabled' : ''}>
            ${icon('Undo2', 16)}<span>Đi lại 1 bước</span>
          </button>
          <button type="button" class="btn btn-primary" id="caro-new-btn">
            ${icon('RotateCcw', 16)}<span>Ván mới</span>
          </button>
        </div>
      </main>
    </div>
  `;

  document.getElementById('caro-lock-btn')?.addEventListener('click', () => lockVault());

  document.querySelectorAll('[data-caro-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.caro.mode = btn.dataset.caroMode;
      resetCaroGame(false);
      render();
    });
  });

  document.getElementById('caro-new-btn')?.addEventListener('click', () => {
    resetCaroGame(true);
    render();
  });

  document.getElementById('caro-undo-btn')?.addEventListener('click', () => {
    const { history: h, board: b, mode: m, winner: w } = state.caro;
    if (h.length === 0) return;
    if (w && w !== 'DRAW' && state.caro.scores[w] > 0) {
      state.caro.scores[w]--;
    }
    const steps = (m === 'ai' && h.length >= 2 && state.caro.turn === 'X' && !w) ? 2 : 1;
    for (let i = 0; i < steps && h.length > 0; i++) {
      const last = h.pop();
      b[last.r][last.c] = null;
      state.caro.turn = last.player;
    }
    state.caro.winner = null;
    state.caro.winLine = null;
    render();
  });

  document.querySelectorAll('[data-caro-cell]').forEach((cellBtn) => {
    cellBtn.addEventListener('click', () => {
      if (state.caro.winner) return;
      if (state.caro.mode === 'ai' && state.caro.turn === 'O') return;
      const [r, c] = cellBtn.dataset.caroCell.split(':').map(Number);
      if (state.caro.board[r][c] !== null) return;

      const player = state.caro.turn;
      state.caro.board[r][c] = player;
      state.caro.history.push({ r, c, player });

      const win = checkWin(state.caro.board, r, c, player);
      if (win) {
        state.caro.winner = player;
        state.caro.winLine = win;
        state.caro.scores[player]++;
        render();
        return;
      }
      if (isBoardFull(state.caro.board)) {
        state.caro.winner = 'DRAW';
        render();
        return;
      }

      state.caro.turn = player === 'X' ? 'O' : 'X';
      render();

      if (state.caro.mode === 'ai' && state.caro.turn === 'O' && !state.caro.winner) {
        setTimeout(() => {
          if (!state.unlocked || !state.isDecoy || state.caro.winner || state.caro.turn !== 'O') return;
          const aiMove = pickBestAiMove(state.caro.board, 'O', 'X');
          state.caro.board[aiMove.r][aiMove.c] = 'O';
          state.caro.history.push({ r: aiMove.r, c: aiMove.c, player: 'O' });
          const aiWin = checkWin(state.caro.board, aiMove.r, aiMove.c, 'O');
          if (aiWin) {
            state.caro.winner = 'O';
            state.caro.winLine = aiWin;
            state.caro.scores.O++;
          } else if (isBoardFull(state.caro.board)) {
            state.caro.winner = 'DRAW';
          } else {
            state.caro.turn = 'X';
          }
          render();
        }, 160);
      }
    });
  });
}

function render() {
  if (!state.unlocked) {
    renderAuthScreen();
    return;
  }
  if (state.isDecoy) {
    renderCaroScreen();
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
  document.getElementById('settings-btn')?.addEventListener('click', async () => {
    state.settingsLockType = state.meta?.lockType || 'password';
    const [access, bio] = await Promise.all([checkAllFilesAccess(), isBiometricAvailable()]);
    state.allFilesAccessGranted = Boolean(access?.granted);
    state.biometricHardwareReady = Boolean(bio?.available);
    state.modal = { type: 'settings' };
    render();
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      render();
    });
  });

  // Search input (preserve focus & cursor position)
  document.querySelectorAll('[data-search-tab]').forEach((input) => {
    input.addEventListener('input', (e) => {
      const tab = input.dataset.searchTab;
      const pos = e.target.selectionStart;
      state.searchQuery[tab] = e.target.value;
      render();
      const next = document.getElementById(`search-input-${tab}`);
      if (next) {
        next.focus();
        if (typeof pos === 'number') next.setSelectionRange(pos, pos);
      }
    });
  });

  // Folder selection, create, rename, delete
  document.querySelectorAll('[data-select-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [cat, id] = btn.dataset.selectFolder.split(':');
      state.currentFolder[cat] = id || null;
      render();
    });
  });

  ['media', 'docs'].forEach((cat) => {
    document.getElementById(`create-folder-btn-${cat}`)?.addEventListener('click', () => {
      state.modal = { type: 'folder-name', category: cat, folderId: null, initialName: '' };
      render();
    });
    document.getElementById(`rename-folder-btn-${cat}`)?.addEventListener('click', () => {
      const f = (state.vault.folders?.[cat] || []).find((x) => x.id === state.currentFolder[cat]);
      if (!f) return;
      state.modal = { type: 'folder-name', category: cat, folderId: f.id, initialName: f.name };
      render();
    });
    document.getElementById(`delete-folder-btn-${cat}`)?.addEventListener('click', async () => {
      const id = state.currentFolder[cat];
      if (!id) return;
      state.vault.folders[cat] = (state.vault.folders[cat] || []).filter((x) => x.id !== id);
      state.vault[cat] = state.vault[cat].map((item) => (item.folderId === id ? { ...item, folderId: null } : item));
      state.currentFolder[cat] = null;
      await persistVault();
      showToast('Đã xóa thư mục (tệp bên trong được giữ lại ở mục Tất cả).');
      render();
    });
  });

  // Multi-select toggles & batch operations
  ['passwords', 'notes', 'media', 'docs'].forEach((tab) => {
    document.getElementById(`toggle-select-${tab}-btn`)?.addEventListener('click', () => {
      state.selectionMode[tab] = !state.selectionMode[tab];
      if (!state.selectionMode[tab]) state.selectedIds[tab].clear();
      render();
    });
  });

  document.querySelectorAll('[data-batch-all]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.batchAll;
      let items = [];
      if (tab === 'media') items = getFilteredMedia();
      else if (tab === 'docs') items = getFilteredDocs();
      else items = state.vault[tab] || [];

      if (state.selectedIds[tab].size === items.length) {
        state.selectedIds[tab].clear();
      } else {
        state.selectedIds[tab] = new Set(items.map((x) => x.id));
      }
      render();
    });
  });

  document.querySelectorAll('[data-open-trash]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.openTrash;
      state.trashView[tab] = true;
      state.trashSelectedMedia.clear();
      render();
    });
  });

  document.querySelectorAll('[data-close-trash]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.closeTrash;
      state.trashView[tab] = false;
      state.trashSelectedMedia.clear();
      render();
    });
  });

  document.querySelectorAll('[data-batch-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const tab = btn.dataset.batchDel;
      const ids = Array.from(state.selectedIds[tab]);
      if (!ids.length) return;
      try {
        const count = await moveItemsToTrash(tab, ids);
        state.selectionMode[tab] = false;
        state.selectedIds[tab].clear();
        showToast(`Đã chuyển ${count} mục vào Thùng rác (tự động dọn sau 7 ngày).`);
        render();
      } catch (err) {
        showErrorDetail('Lỗi xóa hàng loạt', err?.message || String(err));
      }
    });
  });

  document.querySelectorAll('[data-batch-move]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modal = { type: 'move-folder', category: btn.dataset.batchMove };
      render();
    });
  });

  document.querySelectorAll('[data-move-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [cat, folderId] = btn.dataset.moveTarget.split(':');
      const selSet = state.selectedIds[cat];
      state.vault[cat] = state.vault[cat].map((item) => (
        selSet.has(item.id) ? { ...item, folderId: folderId || null } : item
      ));
      await persistVault();
      state.selectionMode[cat] = false;
      selSet.clear();
      state.modal = null;
      showToast('Đã di chuyển tệp sang thư mục mới.');
      render();
    });
  });

  // Long-press on cards (passwords, notes, docs)
  document.querySelectorAll('[data-longpress]').forEach((card) => {
    const [tab, id] = card.dataset.longpress.split(':');
    attachLongPress(card, {
      onLongPress: () => {
        state.selectionMode[tab] = true;
        state.selectedIds[tab].add(id);
        render();
      },
      onTap: () => {
        if (state.selectionMode[tab]) {
          if (state.selectedIds[tab].has(id)) state.selectedIds[tab].delete(id);
          else state.selectedIds[tab].add(id);
          render();
        }
      }
    });
  });

  // Long-press & tap on Media Grid cells
  document.querySelectorAll('.media-cell').forEach((cell) => {
    const id = cell.dataset.mediaId;
    attachLongPress(cell, {
      onLongPress: () => {
        state.selectionMode.media = true;
        state.selectedIds.media.add(id);
        render();
      },
      onTap: async () => {
        if (state.selectionMode.media) {
          if (state.selectedIds.media.has(id)) state.selectedIds.media.delete(id);
          else state.selectedIds.media.add(id);
          render();
          return;
        }
        const filtered = getFilteredMedia();
        const idx = filtered.findIndex((m) => m.id === id);
        if (idx < 0) return;
        state.lightbox = { index: idx };
        render();
        const item = filtered[idx];
        if (item && !mediaUrlCache.has(item.id)) {
          try {
            await ensureMediaCached(item);
            if (state.lightbox?.index === idx) render();
          } catch (err) {
            showErrorDetail('Lỗi mở Media', err?.message || String(err));
          }
        }
      }
    });
  });

  // Batch export Media / Docs
  ['media', 'docs'].forEach((cat) => {
    document.getElementById(`batch-export-${cat}-btn`)?.addEventListener('click', async () => {
      const ids = Array.from(state.selectedIds[cat]);
      if (!ids.length) return;
      showToast(`Đang xuất ${ids.length} tệp ra Download...`, 8000);
      let ok = 0;
      for (const id of ids) {
        const item = state.vault[cat].find((m) => m.id === id);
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
      state.selectionMode[cat] = false;
      state.selectedIds[cat].clear();
      showToast(`Đã xuất ${ok} tệp ra thư mục Download!`);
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
      if (state.revealedPasswordIds.has(id)) state.revealedPasswordIds.delete(id);
      else state.revealedPasswordIds.add(id);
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
        await moveItemsToTrash('passwords', [btn.dataset.delPw]);
        showToast('Đã chuyển vào Thùng rác.');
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
        await moveItemsToTrash('notes', [btn.dataset.delNote]);
        showToast('Đã chuyển vào Thùng rác.');
        render();
      } catch (err) {
        showErrorDetail('Lỗi xóa ghi chú', err?.message || String(err));
      }
    });
  });

  // Media & Docs import
  const importOneEntry = async ({ name, mimeType, size, path, hiddenBackup, getData }, requestedCategory) => {
    const rawInfo = resolveFileInfo({ name, type: mimeType }, requestedCategory);
    const id = crypto.randomUUID();
    let fileSaved = false;

    const dataRes = await getData();
    const buffer = dataRes?.buffer || dataRes;
    const finalMime = dataRes?.convertedMime || rawInfo.mime;
    const finalName = dataRes?.convertedExt ? heicToJpgName(name) : (name || `file-${id.slice(0, 8)}`);
    const category = rawInfo.category;

    if (!buffer || buffer.byteLength === 0) {
      throw new Error('Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.');
    }

    await saveEncryptedFile(state.key, id, buffer);
    fileSaved = true;

    let backupInfo = null;
    if (typeof hiddenBackup === 'function') {
      backupInfo = await hiddenBackup(id);
    }

    const activeFolder = state.currentFolder[category];
    const entry = {
      id,
      name: finalName,
      mime: finalMime,
      size: buffer.byteLength || size,
      folderId: (activeFolder && activeFolder !== '__trash__') ? activeFolder : null,
      hiddenFileName: backupInfo?.hiddenFileName || '',
      originalPath: backupInfo?.originalPath || '',
      originalName: name || finalName,
      originalMime: mimeType || finalMime,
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
    const autoDelete = getAutoDeletePref(state.meta);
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
          getData: async () => ({ buffer: await readFileAsArrayBuffer(file) })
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

      const autoDelete = getAutoDeletePref(state.meta);
      for (const f of picked) {
        try {
          const res = await importOneEntry({
            name: f.name,
            mimeType: f.mimeType,
            size: f.size,
            path: isMediaPick ? null : f.path,
            hiddenBackup: (isMediaPick && autoDelete)
              ? (entryId) => backupHiddenOriginal({ id: entryId, uri: f.uri, filePath: f.filePath, name: f.name })
              : null,
            getData: async () => {
              if (isMediaPick && f.uri) return readNativeMediaBytes(f.uri, f.name, f.mimeType);
              if (f.blob) return { buffer: await f.blob.arrayBuffer() };
              if (f.path) return { buffer: await readNativeFileAsArrayBuffer(f.path) };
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

      let deleteSummary = '';
      if (isMediaPick && autoDelete && mediaToDelete.length > 0) {
        try {
          const delRes = await deleteOriginalMediaBatch(mediaToDelete);
          const delCount = delRes?.deletedCount || 0;
          const failCount = delRes?.failedCount || 0;
          if (delCount > 0 && failCount === 0) {
            deleteSummary = `Đã nhập ${successCount} tệp và ẩn ${delCount} bản gốc khỏi Bộ sưu tập!`;
          } else if (delCount > 0 && failCount > 0) {
            deleteSummary = `Đã nhập ${successCount} tệp; ẩn ${delCount} bản gốc, còn ${failCount} tệp chưa ẩn được.`;
          } else if (failCount > 0) {
            deleteSummary = `Đã nhập ${successCount} tệp vào Zero (${delRes?.errorReason || 'chưa ẩn được bản gốc'}).`;
          }
        } catch (delErr) {
          deleteSummary = `Đã nhập ${successCount} tệp vào Zero (lỗi ẩn bản gốc: ${delErr?.message || String(delErr)}).`;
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
  mediaInput?.addEventListener('click', () => { state.pickingFile = true; });
  mediaInput?.addEventListener('change', async (e) => {
    await handleFileImport(e.target.files, 'media');
    e.target.value = '';
  });

  const docInput = document.getElementById('add-doc-input');
  docInput?.addEventListener('click', () => { state.pickingFile = true; });
  docInput?.addEventListener('change', async (e) => {
    await handleFileImport(e.target.files, 'docs');
    e.target.value = '';
  });

  // Lightbox controls
  const openLightboxIndex = async (newIdx) => {
    const filtered = getFilteredMedia();
    if (newIdx < 0 || newIdx >= filtered.length) return;
    state.lightbox = { index: newIdx };
    render();
    const item = filtered[newIdx];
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

  document.getElementById('lb-delete-btn')?.addEventListener('click', async () => {
    const filtered = getFilteredMedia();
    const idx = state.lightbox?.index;
    const item = filtered[idx];
    if (!item) return;
    try {
      await moveItemsToTrash('media', [item.id]);
      const remaining = getFilteredMedia();
      if (remaining.length === 0) state.lightbox = null;
      else state.lightbox = { index: Math.min(idx, remaining.length - 1) };
      showToast('Đã chuyển vào Thùng rác.');
      render();
    } catch (err) {
      showErrorDetail('Lỗi xóa tệp', err?.message || String(err));
    }
  });

  // Media Trash Grid selection & batch actions
  document.querySelectorAll('.trash-media-cell').forEach((cell) => {
    const id = cell.dataset.trashMediaId;
    const toggleTrashMedia = () => {
      if (state.trashSelectedMedia.has(id)) state.trashSelectedMedia.delete(id);
      else state.trashSelectedMedia.add(id);
      render();
    };
    attachLongPress(cell, {
      onLongPress: () => {
        state.trashSelectedMedia.add(id);
        render();
      },
      onTap: toggleTrashMedia
    });
  });

  document.getElementById('trash-media-select-all')?.addEventListener('click', () => {
    const list = state.vault.trash?.media || [];
    if (state.trashSelectedMedia.size === list.length) {
      state.trashSelectedMedia.clear();
    } else {
      state.trashSelectedMedia = new Set(list.map((i) => i.id));
    }
    render();
  });

  document.getElementById('trash-media-restore-sel')?.addEventListener('click', async () => {
    const ids = state.trashSelectedMedia;
    if (!ids.size) return;
    const restored = [];
    const kept = [];
    for (const item of state.vault.trash?.media || []) {
      if (ids.has(item.id)) {
        const { deletedAt, ...clean } = item;
        restored.push(clean);
      } else {
        kept.push(item);
      }
    }
    state.vault.trash.media = kept;
    state.vault.media.push(...restored);
    state.trashSelectedMedia.clear();
    await persistVault();
    showToast(`Đã khôi phục ${restored.length} mục.`);
    render();
  });

  document.getElementById('trash-media-gallery-sel')?.addEventListener('click', async () => {
    const ids = Array.from(state.trashSelectedMedia);
    if (!ids.length) return;
    let count = 0;
    try {
      for (const id of ids) {
        const item = (state.vault.trash?.media || []).find((x) => x.id === id);
        if (!item) continue;
        if (item.hiddenFileName) {
          await restoreOriginalToGallery({
            hiddenFileName: item.hiddenFileName,
            originalPath: item.originalPath || '',
            name: item.originalName || item.name,
            mimeType: item.originalMime || item.mime
          });
        } else {
          const buf = await loadDecryptedFile(state.key, item.id);
          await exportFileToDownloads(item.name, buf, item.mime);
        }
        await deleteEncryptedFile(item.id);
        revokeMediaCacheItem(item.id);
        count++;
      }
      state.vault.trash.media = (state.vault.trash?.media || []).filter((x) => !state.trashSelectedMedia.has(x.id));
      state.trashSelectedMedia.clear();
      await persistVault();
      showToast(`Đã xóa ${count} mục khỏi Zero và hiện lại trong Bộ sưu tập!`);
      render();
    } catch (err) {
      showErrorDetail('Lỗi khôi phục về Bộ sưu tập', err?.message || String(err));
    }
  });

  document.getElementById('trash-media-purge-sel')?.addEventListener('click', async () => {
    const ids = Array.from(state.trashSelectedMedia);
    if (!ids.length) return;
    for (const id of ids) {
      const item = (state.vault.trash?.media || []).find((x) => x.id === id);
      if (!item) continue;
      await deleteEncryptedFile(item.id);
      if (item.hiddenFileName) await purgeHiddenOriginal(item.hiddenFileName);
      revokeMediaCacheItem(item.id);
    }
    state.vault.trash.media = (state.vault.trash?.media || []).filter((x) => !state.trashSelectedMedia.has(x.id));
    state.trashSelectedMedia.clear();
    await persistVault();
    showToast(`Đã xóa vĩnh viễn ${ids.length} mục khỏi thiết bị.`);
    render();
  });

  // Trash actions (Restore to Vault, Restore to Gallery, Purge permanently)
  document.querySelectorAll('[data-trash-restore]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [cat, id] = btn.dataset.trashRestore.split(':');
      const item = (state.vault.trash?.[cat] || []).find((x) => x.id === id);
      if (!item) return;
      const { deletedAt, ...restored } = item;
      state.vault.trash[cat] = state.vault.trash[cat].filter((x) => x.id !== id);
      state.vault[cat].push(restored);
      await persistVault();
      showToast('Đã khôi phục tệp.');
      render();
    });
  });

  document.querySelectorAll('[data-trash-gallery]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [cat, id] = btn.dataset.trashGallery.split(':');
      const item = (state.vault.trash?.[cat] || []).find((x) => x.id === id);
      if (!item) return;
      try {
        if (item.hiddenFileName) {
          await restoreOriginalToGallery({
            hiddenFileName: item.hiddenFileName,
            originalPath: item.originalPath || '',
            name: item.originalName || item.name,
            mimeType: item.originalMime || item.mime
          });
        } else {
          const buf = await loadDecryptedFile(state.key, item.id);
          await exportFileToDownloads(item.name, buf, item.mime);
        }
        await deleteEncryptedFile(item.id);
        state.vault.trash[cat] = state.vault.trash[cat].filter((x) => x.id !== id);
        await persistVault();
        showToast('Đã xóa khỏi Zero và hiện lại ảnh trong Bộ sưu tập!');
        render();
      } catch (err) {
        showErrorDetail('Lỗi khôi phục về Bộ sưu tập', err?.message || String(err));
      }
    });
  });

  document.querySelectorAll('[data-trash-purge]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [cat, id] = btn.dataset.trashPurge.split(':');
      const item = (state.vault.trash?.[cat] || []).find((x) => x.id === id);
      if (!item) return;
      await deleteEncryptedFile(item.id);
      if (item.hiddenFileName) await purgeHiddenOriginal(item.hiddenFileName);
      state.vault.trash[cat] = state.vault.trash[cat].filter((x) => x.id !== id);
      await persistVault();
      showToast('Đã xóa vĩnh viễn khỏi thiết bị.');
      render();
    });
  });

  document.getElementById('empty-trash-btn')?.addEventListener('click', async (e) => {
    const cat = e.currentTarget.dataset.emptyTrash;
    const items = state.vault.trash?.[cat] || [];
    for (const item of items) {
      await deleteEncryptedFile(item.id);
      if (item.hiddenFileName) await purgeHiddenOriginal(item.hiddenFileName);
    }
    state.vault.trash[cat] = [];
    await persistVault();
    showToast('Đã dọn sạch Thùng rác.');
    render();
  });

  // Export & Delete Docs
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

  document.querySelectorAll('[data-del-file]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const [cat, id] = btn.dataset.delFile.split(':');
        await moveItemsToTrash(cat, [id]);
        showToast('Đã chuyển vào Thùng rác.');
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

  document.getElementById('folder-name-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('folder-name-input').value.trim();
    if (!name) return;
    const { category, folderId } = state.modal;
    if (!state.vault.folders) state.vault.folders = { media: [], docs: [] };
    if (folderId) {
      state.vault.folders[category] = state.vault.folders[category].map((f) => (
        f.id === folderId ? { ...f, name } : f
      ));
    } else {
      const newFolder = { id: crypto.randomUUID(), name };
      state.vault.folders[category].push(newFolder);
      state.currentFolder[category] = newFolder.id;
    }
    await persistVault();
    state.modal = null;
    render();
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
  importVaultInput?.addEventListener('click', () => { state.pickingFile = true; });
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

  document.getElementById('toggle-flip-lock')?.addEventListener('change', async (e) => {
    state.meta.flipToLock = e.target.checked;
    await writeMeta(state.meta);
    showToast(e.target.checked ? 'Đã bật úp điện thoại khóa ngay.' : 'Đã tắt úp điện thoại khóa ngay.');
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
    const res = await checkAndApplyOtaUpdate(
      true,
      (msg) => { if (statusEl) statusEl.textContent = msg; },
      (msg) => showToast(msg, 4000)
    );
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

  // Multi-Decoy PIN management
  document.getElementById('decoy-pin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const decoyPin = document.getElementById('decoy-pin-input').value.trim();
    if (!decoyPin) return;
    if (decoyPin === state.currentSecret) {
      showToast('Mã mồi phải khác với mật khẩu / PIN chính.');
      return;
    }
    try {
      const h = await hashDecoyPin(state.meta.salt, decoyPin);
      const list = state.meta.decoyHashes || [];
      if (list.some((d) => d.hash === h)) {
        showToast('Mã mồi này đã tồn tại.');
        return;
      }
      list.push({ id: crypto.randomUUID(), label: decoyPin, hash: h });
      state.meta.decoyHashes = list;
      await writeMeta(state.meta);
      showToast('Đã thêm mã PIN mồi!');
      render();
    } catch (err) {
      showErrorDetail('Lỗi thêm mã mồi', err?.message || String(err));
    }
  });

  document.querySelectorAll('[data-del-decoy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.delDecoy;
      state.meta.decoyHashes = (state.meta.decoyHashes || []).filter((d) => d.id !== id);
      await writeMeta(state.meta);
      showToast('Đã xóa mã mồi.');
      render();
    });
  });

  document.getElementById('settings-export-vault-btn')?.addEventListener('click', async () => {
    try {
      showToast('Đang xuất toàn bộ dữ liệu Zero...', 5000);
      const path = await exportFullVault(state.vault);
      showToast(`Đã xuất file dự phòng: ${path}`);
    } catch (err) {
      showErrorDetail('Lỗi xuất file (.vault)', err?.message || String(err));
    }
  });

  const settingsImportInput = document.getElementById('settings-import-vault-input');
  settingsImportInput?.addEventListener('click', () => { state.pickingFile = true; });
  settingsImportInput?.addEventListener('change', async (e) => {
    state.pickingFile = false;
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importFullVault(text);
      lockVault('Đã khôi phục file .vault! Vui lòng nhập mật khẩu của bản sao lưu.');
    } catch (err) {
      showErrorDetail('Lỗi khôi phục file .vault', err?.message || String(err));
    }
  });

  // Integrity Check
  document.getElementById('verify-integrity-btn')?.addEventListener('click', async () => {
    const allFiles = [...(state.vault.media || []), ...(state.vault.docs || [])];
    if (allFiles.length === 0) {
      state.healthReport = 'Hiện chưa có tệp đính kèm. Dữ liệu văn bản an toàn 100%.';
      render();
      return;
    }
    state.healthReport = `Đang kiểm tra 0/${allFiles.length} tệp...`;
    render();
    let okCount = 0;
    const failed = [];
    for (let i = 0; i < allFiles.length; i++) {
      const item = allFiles[i];
      try {
        await loadDecryptedFile(state.key, item.id);
        okCount++;
      } catch {
        failed.push(item.name);
      }
    }
    state.healthReport = failed.length === 0
      ? `Toàn vẹn 100%: Đã xác minh ${okCount}/${allFiles.length} tệp mã hóa an toàn.`
      : `Cảnh báo: ${okCount}/${allFiles.length} tệp an toàn, ${failed.length} tệp lỗi (${failed.join(', ')}).`;
    render();
  });
}

initOtaUpdater().then(() => {
  checkAndApplyOtaUpdate(false, null, (msg) => showToast(msg, 4000));
});
render();
