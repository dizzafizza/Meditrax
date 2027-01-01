// Offline Ed25519 licence verification. Uses a clearly marked DEV/TEST key pair.
// The private key below is not a production signing key and must never be used
// to issue real licences.

jest.mock("localforage", () => {
  const stores = new Map();
  return {
    createInstance: () => ({
      getItem: async (k) => (stores.has(k) ? stores.get(k) : null),
      setItem: async (k, v) => { stores.set(k, v); return v; },
      removeItem: async (k) => { stores.delete(k); },
    }),
  };
});

import { webcrypto } from "crypto";
import {
  encodeLicenceKey,
  verifyLicenceKey,
  saveLicenceKey,
  getPremiumEntitlement,
  clearStoredLicenceKey,
} from "../entitlement";
import { DEV_LICENCE_PUBLIC_KEY_B64 } from "../../config/premium";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

// DEV/TEST ONLY private key matching DEV_LICENCE_PUBLIC_KEY_B64.
const DEV_TEST_PRIVATE_KEY_PKCS8_B64 = "MC4CAQAwBQYDK2VwBCIEIDtOrxupqheTEuriThg+i0cC54K9mXmHxl+tDK6ivhNp";

function b64ToBytes(b64) {
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

function bytesToB64(bytes) {
  return Buffer.from(bytes).toString("base64");
}

async function signWithDevKey(payload, privateKeyB64 = DEV_TEST_PRIVATE_KEY_PKCS8_B64) {
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    b64ToBytes(privateKeyB64),
    { name: "Ed25519" },
    false,
    ["sign"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, payloadBytes));
  return encodeLicenceKey(payloadBytes, signature);
}

const VALID_PAYLOAD = { v: 1, sku: "premium", iat: 1798761600, id: "dev-licence-1" };

describe("licence key verification", () => {
  test("accepts a valid DEV/TEST signed key", async () => {
    const key = await signWithDevKey(VALID_PAYLOAD);
    const result = await verifyLicenceKey(key);
    expect(result.ok).toBe(true);
    expect(result.payload).toEqual(VALID_PAYLOAD);
  });

  test("rejects a tampered payload", async () => {
    const key = await signWithDevKey(VALID_PAYLOAD);
    const parts = key.split(".");
    const tamperedPayload = Buffer.from(JSON.stringify({ ...VALID_PAYLOAD, sku: "other" })).toString("base64url");
    const tampered = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
    const result = await verifyLicenceKey(tampered);
    expect(result.ok).toBe(false);
  });

  test("rejects a tampered signature", async () => {
    const key = await signWithDevKey(VALID_PAYLOAD);
    const parts = key.split(".");
    const sig = Buffer.from(parts[2], "base64url");
    sig[0] ^= 0xff;
    const tampered = `${parts[0]}.${parts[1]}.${sig.toString("base64url")}`;
    const result = await verifyLicenceKey(tampered);
    expect(result.ok).toBe(false);
  });

  test("rejects a key signed by a different key pair", async () => {
    const other = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    const otherPrivate = bytesToB64(new Uint8Array(await crypto.subtle.exportKey("pkcs8", other.privateKey)));
    const otherPublicRaw = bytesToB64(new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey)));
    const key = await signWithDevKey(VALID_PAYLOAD, otherPrivate);

    const withDevPublic = await verifyLicenceKey(key);
    expect(withDevPublic.ok).toBe(false);

    const withMatchingPublic = await verifyLicenceKey(key, { publicKeyB64: otherPublicRaw });
    expect(withMatchingPublic.ok).toBe(true);

    const wrongPublic = await verifyLicenceKey(await signWithDevKey(VALID_PAYLOAD), { publicKeyB64: otherPublicRaw });
    expect(wrongPublic.ok).toBe(false);
    expect(DEV_LICENCE_PUBLIC_KEY_B64).not.toBe(otherPublicRaw);
  });

  test("stores a verified key locally and reports unlocked", async () => {
    await clearStoredLicenceKey();
    const key = await signWithDevKey(VALID_PAYLOAD);
    await saveLicenceKey(key);
    const entitlement = await getPremiumEntitlement();
    expect(entitlement.unlocked).toBe(true);
    expect(entitlement.payload.id).toBe("dev-licence-1");
  });
});
