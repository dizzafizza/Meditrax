// Password-encrypted backups using the Web Crypto API (no backend).
// Envelope is JSON so it can sit next to plain backups; the health data
// (and, for this format only, API keys) live only inside the ciphertext.

export const ENCRYPTED_BACKUP_FORMAT = "meditrax-encrypted-backup";
export const ENCRYPTED_BACKUP_VERSION = 1;
export const MIN_BACKUP_PASSWORD_LENGTH = 8;

const KDF = "PBKDF2";
const HASH = "SHA-256";
const CIPHER = "AES-GCM";
const KEY_BITS = 256;
const SALT_BYTES = 16;
const IV_BYTES = 12;
// OWASP-recommended order of magnitude for PBKDF2-SHA-256. Stored on the
// envelope so a later increase still decrypts older files.
const PBKDF2_ITERATIONS = 310000;

function getSubtle() {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Encrypted backups aren't supported in this browser");
  return subtle;
}

function bytesToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < arr.length; i += chunk) {
    binary += String.fromCharCode(...arr.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  if (typeof b64 !== "string" || !b64) throw new Error("Encrypted backup is damaged");
  let binary;
  try {
    binary = atob(b64);
  } catch {
    throw new Error("Encrypted backup is damaged");
  }
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function deriveAesKey(password, salt, iterations) {
  const subtle = getSubtle();
  const baseKey = await subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    KDF,
    false,
    ["deriveKey"],
  );
  return subtle.deriveKey(
    { name: KDF, salt, iterations, hash: HASH },
    baseKey,
    { name: CIPHER, length: KEY_BITS },
    false,
    ["encrypt", "decrypt"],
  );
}

export function isEncryptedBackup(payload) {
  return !!(
    payload
    && typeof payload === "object"
    && !Array.isArray(payload)
    && payload.format === ENCRYPTED_BACKUP_FORMAT
    && typeof payload.ciphertext === "string"
  );
}

export function assertBackupPassword(password, { confirm } = {}) {
  const value = typeof password === "string" ? password : "";
  if (value.length < MIN_BACKUP_PASSWORD_LENGTH) {
    throw new Error(`Use a password of at least ${MIN_BACKUP_PASSWORD_LENGTH} characters`);
  }
  if (confirm !== undefined && value !== confirm) {
    throw new Error("Passwords do not match");
  }
  return value;
}

export async function encryptBackup(data, password) {
  assertBackupPassword(password);
  if (!data || typeof data !== "object") throw new Error("Nothing to encrypt");
  const subtle = getSubtle();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveAesKey(password, salt, PBKDF2_ITERATIONS);
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const cipherBuf = await subtle.encrypt({ name: CIPHER, iv }, key, plaintext);
  return {
    format: ENCRYPTED_BACKUP_FORMAT,
    version: ENCRYPTED_BACKUP_VERSION,
    kdf: KDF,
    hash: HASH,
    iterations: PBKDF2_ITERATIONS,
    cipher: CIPHER,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(cipherBuf),
  };
}

export async function decryptBackup(envelope, password) {
  if (!isEncryptedBackup(envelope)) throw new Error("Not an encrypted Meditrax backup");
  if (typeof password !== "string" || !password) throw new Error("Enter the backup password");
  if (envelope.version != null && envelope.version !== ENCRYPTED_BACKUP_VERSION) {
    throw new Error("This encrypted backup was made by a newer version of Meditrax");
  }
  const iterations = Number(envelope.iterations);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 5000000) {
    throw new Error("Encrypted backup is damaged");
  }
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  const key = await deriveAesKey(password, salt, iterations);
  let plainBuf;
  try {
    plainBuf = await getSubtle().decrypt({ name: CIPHER, iv }, key, ciphertext);
  } catch {
    throw new Error("Wrong password, or this backup is damaged");
  }
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(plainBuf));
  } catch {
    throw new Error("Encrypted backup is damaged");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Encrypted backup is damaged");
  }
  return data;
}
