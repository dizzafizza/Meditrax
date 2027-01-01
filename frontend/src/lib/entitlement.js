// Offline Premium licence verification (Ed25519) and local storage.
// No network calls. The app embeds a public key only.

import localforage from "localforage";
import {
  DEV_LICENCE_PUBLIC_KEY_B64,
  LICENCE_PREFIX,
  LICENCE_SKU,
  LICENCE_VERSION,
  PREMIUM_FEATURE_IDS,
  isPremiumEnabled,
} from "../config/premium";

const store = localforage.createInstance({ name: "meditrax", storeName: "meditrax_v1" });
const LICENCE_STORAGE_KEY = "premiumLicence";

function getSubtle() {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Licence verification isn't supported in this browser");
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
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value) {
  if (typeof value !== "string" || !value) throw new Error("Licence key is damaged");
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  try {
    return base64ToBytes(padded);
  } catch {
    throw new Error("Licence key is damaged");
  }
}

export function encodeLicenceKey(payloadBytes, signatureBytes) {
  return `${LICENCE_PREFIX}.${bytesToBase64Url(payloadBytes)}.${bytesToBase64Url(signatureBytes)}`;
}

export function parseLicenceKey(raw) {
  const text = String(raw || "").trim();
  const parts = text.split(".");
  if (parts.length !== 3 || parts[0] !== LICENCE_PREFIX) {
    throw new Error("Licence key is not valid");
  }
  const payloadBytes = base64UrlToBytes(parts[1]);
  const signatureBytes = base64UrlToBytes(parts[2]);
  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    throw new Error("Licence key is damaged");
  }
  return { raw: text, payload, payloadBytes, signatureBytes };
}

function payloadLooksValid(payload) {
  return (
    payload &&
    typeof payload === "object" &&
    payload.v === LICENCE_VERSION &&
    payload.sku === LICENCE_SKU &&
    typeof payload.id === "string" &&
    payload.id.length > 0
  );
}

export async function verifyLicenceKey(raw, { publicKeyB64 = DEV_LICENCE_PUBLIC_KEY_B64 } = {}) {
  let parsed;
  try {
    parsed = parseLicenceKey(raw);
  } catch (err) {
    return { ok: false, reason: err.message || "Licence key is not valid" };
  }
  if (!payloadLooksValid(parsed.payload)) {
    return { ok: false, reason: "Licence key is not valid" };
  }
  try {
    const keyBytes = base64ToBytes(publicKeyB64);
    const cryptoKey = await getSubtle().importKey("raw", keyBytes, { name: "Ed25519" }, false, ["verify"]);
    const ok = await getSubtle().verify({ name: "Ed25519" }, cryptoKey, parsed.signatureBytes, parsed.payloadBytes);
    if (!ok) return { ok: false, reason: "Licence key signature is not valid" };
    return { ok: true, payload: parsed.payload, key: parsed.raw };
  } catch {
    return { ok: false, reason: "Licence key signature is not valid" };
  }
}

export async function getStoredLicenceKey() {
  return (await store.getItem(LICENCE_STORAGE_KEY)) || "";
}

export async function clearStoredLicenceKey() {
  await store.removeItem(LICENCE_STORAGE_KEY);
}

export async function saveLicenceKey(raw) {
  const result = await verifyLicenceKey(raw);
  if (!result.ok) throw new Error(result.reason);
  await store.setItem(LICENCE_STORAGE_KEY, result.key);
  return result;
}

export async function getPremiumEntitlement() {
  const stored = await getStoredLicenceKey();
  if (!stored) return { unlocked: false, payload: null };
  const result = await verifyLicenceKey(stored);
  if (!result.ok) return { unlocked: false, payload: null };
  return { unlocked: true, payload: result.payload };
}

export function isPremiumFeature(featureId) {
  return PREMIUM_FEATURE_IDS.includes(featureId);
}

// Flag off: every feature stays available, matching today's app.
export async function canUseFeature(featureId) {
  if (!isPremiumEnabled()) return true;
  if (!isPremiumFeature(featureId)) return true;
  const entitlement = await getPremiumEntitlement();
  return entitlement.unlocked;
}

export async function isFeatureLocked(featureId) {
  return !(await canUseFeature(featureId));
}
