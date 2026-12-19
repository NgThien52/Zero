/**
 * Web Crypto API service: PBKDF2 (600,000 iterations) + AES-GCM 256-bit
 */

const PBKDF2_ITERATIONS = 600000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;

/**
 * Chunked synchronous ArrayBuffer -> Base64 (safe for small buffers like salt/IV).
 */
export function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x4000; // 16 KB chunks to avoid call stack / memory spikes
  const parts = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    let str = '';
    for (let j = 0; j < chunk.length; j++) {
      str += String.fromCharCode(chunk[j]);
    }
    parts.push(str);
  }
  return btoa(parts.join(''));
}

/**
 * Memory-safe async ArrayBuffer -> Base64 using FileReader (ideal for large photos/videos on Android).
 * Falls back to chunked Base64 encoding if FileReader is unavailable.
 */
export function arrayBufferToBase64Async(buffer) {
  if (typeof FileReader !== 'undefined' && typeof Blob !== 'undefined') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result !== 'string') {
          reject(new Error('FileReader trả về dữ liệu không hợp lệ.'));
          return;
        }
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => {
        reject(new Error('Lỗi FileReader khi chuyển đổi Base64: ' + (reader.error?.message || 'Không rõ')));
      };
      reader.readAsDataURL(new Blob([buffer], { type: 'application/octet-stream' }));
    });
  }

  // Chunked fallback (3-byte aligned chunks -> direct btoa per chunk)
  const bytes = new Uint8Array(buffer);
  const chunkSize = 3 * 8192; // 24 KB (multiple of 3 so no mid-stream '=' padding)
  const base64Parts = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, bytes.length);
    let binary = '';
    for (let j = i; j < end; j++) {
      binary += String.fromCharCode(bytes[j]);
    }
    base64Parts.push(btoa(binary));
  }
  return Promise.resolve(base64Parts.join(''));
}

/**
 * Synchronous Base64 -> ArrayBuffer (for small buffers like salt/IV).
 */
export function base64ToArrayBuffer(base64) {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Memory-safe async Base64 -> ArrayBuffer using chunked decoding (4-char aligned chunks).
 */
export async function base64ToArrayBufferAsync(base64) {
  const clean = base64.replace(/\s+/g, '');
  if (!clean.length) return new ArrayBuffer(0);

  // Decode in 4-char aligned chunks (64 KB chars -> 48 KB bytes) to avoid huge intermediate strings
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const totalBytes = Math.floor((clean.length * 3) / 4) - padding;
  const output = new Uint8Array(totalBytes);

  const chunkChars = 4 * 16384; // 65536 chars
  let offset = 0;
  for (let i = 0; i < clean.length; i += chunkChars) {
    const slice = clean.slice(i, i + chunkChars);
    const binary = atob(slice);
    for (let j = 0; j < binary.length; j++) {
      output[offset++] = binary.charCodeAt(j);
    }
  }
  return output.buffer;
}

export function generateSalt() {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

export function generateIV() {
  return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
}

/**
 * Derive an AES-GCM 256-bit CryptoKey from a master password and salt.
 */
export async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt a Uint8Array or ArrayBuffer using AES-GCM 256-bit.
 * Returns { iv: Uint8Array, ciphertext: ArrayBuffer }
 */
export async function encryptBytes(key, dataBuffer) {
  const iv = generateIV();
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    dataBuffer
  );
  return { iv, ciphertext };
}

/**
 * Decrypt an ArrayBuffer using AES-GCM 256-bit.
 */
export async function decryptBytes(key, iv, ciphertextBuffer) {
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertextBuffer
  );
}

/**
 * Encrypt a UTF-8 string and return a compact JSON-serializable payload { iv, data }.
 */
export async function encryptText(key, text) {
  const enc = new TextEncoder();
  const { iv, ciphertext } = await encryptBytes(key, enc.encode(text));
  return {
    iv: arrayBufferToBase64(iv),
    data: await arrayBufferToBase64Async(ciphertext)
  };
}

/**
 * Decrypt a { iv, data } payload back to a UTF-8 string.
 */
export async function decryptText(key, payload) {
  const iv = new Uint8Array(base64ToArrayBuffer(payload.iv));
  const ciphertext = await base64ToArrayBufferAsync(payload.data);
  const plainBuffer = await decryptBytes(key, iv, ciphertext);
  return new TextDecoder().decode(plainBuffer);
}

/**
 * Pack binary data with IV prepended: [12 bytes IV][ciphertext]
 */
export async function encryptFileToBase64(key, arrayBuffer) {
  const { iv, ciphertext } = await encryptBytes(key, arrayBuffer);
  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.byteLength);
  return arrayBufferToBase64Async(combined.buffer);
}

/**
 * Unpack [12 bytes IV][ciphertext] from base64 and decrypt to ArrayBuffer.
 */
export async function decryptFileFromBase64(key, base64Data) {
  const combined = new Uint8Array(await base64ToArrayBufferAsync(base64Data));
  const iv = combined.slice(0, IV_LENGTH);
  const ciphertext = combined.slice(IV_LENGTH);
  return decryptBytes(key, iv, ciphertext.buffer);
}

/**
 * Generate a random 256-bit AES-GCM Data Encryption Key (DEK).
 */
export async function generateDEK() {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Wrap (encrypt) a DEK using a Key Encryption Key (KEK) derived from password/PIN.
 */
export async function wrapDEK(kek, dek) {
  const rawDek = await crypto.subtle.exportKey('raw', dek);
  const { iv, ciphertext } = await encryptBytes(kek, rawDek);
  return {
    iv: arrayBufferToBase64(iv),
    data: arrayBufferToBase64(ciphertext)
  };
}

/**
 * Unwrap (decrypt) a DEK using a KEK derived from password/PIN.
 */
export async function unwrapDEK(kek, wrapped) {
  const iv = new Uint8Array(base64ToArrayBuffer(wrapped.iv));
  const ciphertext = base64ToArrayBuffer(wrapped.data);
  const rawDek = await decryptBytes(kek, iv, ciphertext);
  return crypto.subtle.importKey(
    'raw',
    rawDek,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Generate a strong random password.
 */
export function generateStrongPassword(length = 16) {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  const symbols = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  const all = upper + lower + digits + symbols;

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let chars = [
    upper[array[0] % upper.length],
    lower[array[1] % lower.length],
    digits[array[2] % digits.length],
    symbols[array[3] % symbols.length]
  ];

  for (let i = 4; i < length; i++) {
    chars.push(all[array[i] % all.length]);
  }

  // Fisher-Yates shuffle
  const shuffleRand = new Uint32Array(chars.length);
  crypto.getRandomValues(shuffleRand);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleRand[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}
