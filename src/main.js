import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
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
import {
  deleteEncryptedFile,
  exportFileToDownloads,
  exportFullVault,
  importFullVault,
  loadDecryptedFile,
  loadVaultData,
  readMeta,
  saveEncryptedFile,
  saveVaultData,
  tryDeleteOriginalFile,
  writeMeta
} from './services/storage.js';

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

/**
 * Exit app completely on native Android/iOS; lock/blank fallback on web.
 */
function exitAppImmediately() {
  try {
    if (Capacitor.isNativePlatform()) {
      CapApp.exitApp();
      return;
    }
  } catch {
    // Fallback below
  }
  window.close();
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
  setupLockType: 'password',
  settingsLockType: 'password',
  modal: null,
  toastMsg: '',
  toastTimer: null
};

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
  state.modal = null;
  state.pickingFile = false;
  state.biometricAutoTriggered = false;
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

/**
 * Unlock vault with a password/PIN secret against meta.
 */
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
  const autoExit = meta.autoExitOnFail !== false;
  try {
    const secret = await authenticateWithBiometric();
    await unlockWithSecret(secret, meta);
  } catch {
    if (autoExit) {
      exitAppImmediately();
    } else {
      showToast('Xác thực vân tay thất bại.');
    }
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
        <div class="auth-logo">⭕</div>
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
          <input
            id="master-pw"
            class="input ${isPin ? 'pin-input' : ''}"
            type="password"
            ${isPin ? 'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"' : 'placeholder="Master Password"'}
            required
            autocomplete="current-password"
          />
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
            ${isSetup ? 'Tạo Zero' : 'Mở Khóa'}
          </button>
        </form>

        ${biometricEnabled ? `
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            👆 Quét vân tay để mở khóa
          </button>
        ` : ''}

        ${!isSetup ? `
          <div style="margin-top: 14px; text-align: center;">
            <label class="btn btn-sm" style="cursor: pointer;">
              📥 Khôi phục từ file .vault
              <input type="file" id="auth-restore-input" accept=".vault,application/json" style="display:none;" />
            </label>
          </div>
        ` : ''}
      </div>
    </div>
  `;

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
      btn.textContent = 'Đang khởi tạo...';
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
        btn.textContent = 'Tạo Zero';
      }
    } else {
      btn.disabled = true;
      btn.textContent = 'Đang giải mã...';
      try {
        await unlockWithSecret(secret, meta);
      } catch {
        if (autoExitOnFail) {
          exitAppImmediately();
          return;
        }
        showToast(isPin ? 'Sai mã PIN.' : 'Sai Master Password.');
        btn.disabled = false;
        btn.textContent = 'Mở Khóa';
      }
    }
  });

  document.getElementById('biometric-unlock-btn')?.addEventListener('click', () => {
    triggerBiometricUnlock(meta);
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

  // Auto-trigger biometric prompt once when opening the app if enabled
  if (biometricEnabled && !state.biometricAutoTriggered) {
    state.biometricAutoTriggered = true;
    setTimeout(() => {
      if (!state.unlocked) {
        triggerBiometricUnlock(meta);
      }
    }, 250);
  }
}

function renderPasswordsTab() {
  const list = state.vault.passwords;
  return `
    <div class="toolbar">
      <strong>Mật khẩu (${list.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-pw-btn">+ Thêm mới</button>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có mật khẩu nào được lưu.</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(item.title)}</div>
            <div class="card-sub">${escapeHtml(item.username)}</div>
          </div>
          <button class="btn btn-danger btn-sm" data-del-pw="${item.id}">Xóa</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-sm" data-copy-user="${item.id}">Copy TK</button>
          <button class="btn btn-primary btn-sm" data-copy-pw="${item.id}">Copy MK (30s)</button>
        </div>
      </div>
    `).join('')}
  `;
}

function renderNotesTab() {
  const list = state.vault.notes;
  return `
    <div class="toolbar">
      <strong>Ghi chú mật (${list.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-note-btn">+ Thêm mới</button>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có ghi chú nào.</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div class="card-title">${escapeHtml(item.title)}</div>
          <button class="btn btn-danger btn-sm" data-del-note="${item.id}">Xóa</button>
        </div>
        <div class="card-sub" style="white-space: pre-wrap;">${escapeHtml(item.content)}</div>
      </div>
    `).join('')}
  `;
}

function renderMediaTab() {
  const list = state.vault.media;
  return `
    <div class="toolbar">
      <strong>Media (${list.length})</strong>
      <label class="btn btn-primary btn-sm" style="cursor:pointer;">
        + Nhập Media
        <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
      </label>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào.</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(item.name)}</div>
            <div class="card-sub">${escapeHtml(item.mime)} • ${formatSize(item.size)}</div>
          </div>
          <button class="btn btn-danger btn-sm" data-del-file="media:${item.id}">Xóa</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary btn-sm" data-view-media="${item.id}">Xem / Phát</button>
          <button class="btn btn-sm" data-export-file="media:${item.id}">Xuất ra Download</button>
        </div>
      </div>
    `).join('')}
  `;
}

function renderDocsTab() {
  const list = state.vault.docs;
  return `
    <div class="toolbar">
      <strong>Tài liệu (${list.length})</strong>
      <label class="btn btn-primary btn-sm" style="cursor:pointer;">
        + Nhập Tài liệu
        <input type="file" id="add-doc-input" multiple style="display:none;" />
      </label>
    </div>
    ${list.length === 0 ? '<div class="empty-state">Chưa có tài liệu nào (PDF, Word, Excel, ZIP...).</div>' : ''}
    ${list.map((item) => `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(item.name)}</div>
            <div class="card-sub">${escapeHtml(item.mime || 'Tệp tin')} • ${formatSize(item.size)}</div>
          </div>
          <button class="btn btn-danger btn-sm" data-del-file="docs:${item.id}">Xóa</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary btn-sm" data-export-file="docs:${item.id}">Xuất ra Download</button>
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
            <strong style="color: var(--danger);">⚠️ ${escapeHtml(state.modal.title)}</strong>
            <button class="btn btn-sm" id="close-modal">✕</button>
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
            <button class="btn btn-sm" id="close-modal">✕</button>
          </div>
          <form id="pw-form">
            <input class="input" id="pw-title" placeholder="Tên dịch vụ (VD: Gmail, Facebook)" required />
            <input class="input" id="pw-user" placeholder="Tên đăng nhập / Email" required />
            <div class="row" style="margin-bottom: 10px;">
              <input class="input" id="pw-pass" style="margin-bottom:0;" placeholder="Mật khẩu" required />
              <button type="button" class="btn btn-sm" id="gen-pw-btn">🎲 Tạo mạnh</button>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Lưu vào Zero</button>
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
            <button class="btn btn-sm" id="close-modal">✕</button>
          </div>
          <form id="note-form">
            <input class="input" id="note-title" placeholder="Tiêu đề ghi chú" required />
            <textarea class="textarea" id="note-content" placeholder="Nội dung bí mật..." required></textarea>
            <button type="submit" class="btn btn-primary btn-block">Lưu ghi chú</button>
          </form>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'view-media') {
    const { name, mime, url } = state.modal;
    let viewer = '';
    if (mime.startsWith('image/')) {
      viewer = `<img class="media-preview" src="${url}" alt="${escapeHtml(name)}" />`;
    } else if (mime.startsWith('video/')) {
      viewer = `<video class="media-preview" src="${url}" controls autoplay></video>`;
    } else if (mime.startsWith('audio/')) {
      viewer = `<audio style="width:100%;" src="${url}" controls autoplay></audio>`;
    } else {
      viewer = `<p>Không hỗ trợ xem trực tiếp định dạng này (${escapeHtml(mime)}).</p>`;
    }
    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong style="word-break:break-all;">${escapeHtml(name)}</strong>
            <button class="btn btn-sm" id="close-modal">✕</button>
          </div>
          ${viewer}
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
            <button class="btn btn-sm" id="close-modal">✕</button>
          </div>
          <p class="card-sub" style="margin-bottom: 14px;">
            Xuất toàn bộ mật khẩu, ghi chú và các file mã hóa (.enc) của Zero thành 1 file <code>.vault</code> duy nhất để dự phòng.
          </p>
          <button class="btn btn-primary btn-block" id="export-vault-btn" style="margin-bottom: 10px;">
            📤 Xuất toàn bộ dữ liệu Zero (.vault)
          </button>
          <label class="btn btn-block" style="cursor:pointer;">
            📥 Nhập file .vault dự phòng
            <input type="file" id="import-vault-input" accept=".vault,application/json" style="display:none;" />
          </label>
        </div>
      </div>
    `;
  }
  if (state.modal.type === 'settings') {
    const bioEnabled = Boolean(state.meta?.biometricEnabled);
    const autoExitEnabled = state.meta?.autoExitOnFail !== false;
    const isPin = state.settingsLockType === 'pin';

    return `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>⚙️ Cài đặt bảo mật Zero</strong>
            <button class="btn btn-sm" id="close-modal">✕</button>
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

          <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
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
                Lưu phương thức khóa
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
        <div class="header-title">⭕ Zero</div>
        <div class="header-actions">
          <button class="btn btn-sm" id="settings-btn">⚙️</button>
          <button class="btn btn-sm" id="backup-btn">Sao lưu</button>
          <button class="btn btn-danger btn-sm" id="lock-btn">Khóa</button>
        </div>
      </header>
      <main class="main-content">${content}</main>
      <nav class="bottom-nav">
        <button class="nav-btn ${state.activeTab === 'passwords' ? 'active' : ''}" data-tab="passwords">
          <span class="nav-icon">🔑</span><span>Mật khẩu</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'notes' ? 'active' : ''}" data-tab="notes">
          <span class="nav-icon">📝</span><span>Ghi chú</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'media' ? 'active' : ''}" data-tab="media">
          <span class="nav-icon">🎬</span><span>Media</span>
        </button>
        <button class="nav-btn ${state.activeTab === 'docs' ? 'active' : ''}" data-tab="docs">
          <span class="nav-icon">📁</span><span>Tài liệu</span>
        </button>
      </nav>
    </div>
    ${renderModal()}
  `;

  bindEvents();
}

function bindEvents() {
  document.getElementById('lock-btn')?.addEventListener('click', () => lockVault('Đã khóa Zero.'));
  document.getElementById('backup-btn')?.addEventListener('click', () => {
    state.modal = { type: 'backup' };
    render();
  });
  document.getElementById('settings-btn')?.addEventListener('click', () => {
    state.settingsLockType = state.meta?.lockType || 'password';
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

  // Media & Docs import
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
    let lastTargetCategory = requestedCategory;

    for (const file of files) {
      const { mime, category } = resolveFileInfo(file, requestedCategory);
      lastTargetCategory = category;
      const id = crypto.randomUUID();
      let fileSaved = false;

      try {
        const buffer = await readFileAsArrayBuffer(file);
        if (!buffer || buffer.byteLength === 0) {
          throw new Error('Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.');
        }

        await saveEncryptedFile(state.key, id, buffer);
        fileSaved = true;

        const entry = {
          id,
          name: file.name || `file-${id.slice(0, 8)}`,
          mime,
          size: file.size || buffer.byteLength,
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

        if (file.path) {
          await tryDeleteOriginalFile(file.path);
        }

        successCount++;
      } catch (err) {
        if (fileSaved) {
          await deleteEncryptedFile(id);
        }
        errors.push(`• ${file.name || 'Tệp không tên'}: ${err?.message || String(err)}`);
      }
    }

    if (successCount > 0 && state.activeTab !== lastTargetCategory) {
      state.activeTab = lastTargetCategory;
    }

    if (errors.length > 0) {
      const summary = successCount > 0 ? `Đã lưu thành công ${successCount} tệp.\n\nCác tệp bị lỗi:\n` : '';
      showErrorDetail('Lỗi khi nhập tệp vào Zero', summary + errors.join('\n'));
    } else if (successCount > 0) {
      showToast(`Đã mã hóa và lưu thành công ${successCount} tệp vào Zero!`);
      render();
    } else {
      render();
    }
  };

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

  // View Media
  document.querySelectorAll('[data-view-media]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const item = state.vault.media.find((m) => m.id === btn.dataset.viewMedia);
      if (!item) return;
      try {
        showToast('Đang giải mã media...', 5000);
        const buf = await loadDecryptedFile(state.key, item.id);
        const { mime } = resolveFileInfo({ name: item.name, type: item.mime }, 'media');
        const blob = new Blob([buf], { type: mime });
        const url = URL.createObjectURL(blob);
        state.toastMsg = '';
        renderToast();
        state.modal = { type: 'view-media', name: item.name, mime, url };
        render();
      } catch (err) {
        showErrorDetail('Lỗi mở Media', err?.message || String(err));
      }
    });
  });

  // Export File to Downloads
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

  // Delete File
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
        // Migrate legacy vault once: create new DEK, re-encrypt all .enc files & vault_data.enc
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

render();
