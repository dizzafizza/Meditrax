// Password-encrypted backups: Web Crypto AES-GCM + PBKDF2, no backend.

import { webcrypto } from "crypto";
import {
  encryptBackup,
  decryptBackup,
  isEncryptedBackup,
  assertBackupPassword,
  ENCRYPTED_BACKUP_FORMAT,
  MIN_BACKUP_PASSWORD_LENGTH,
} from "../backupCrypto";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

const SAMPLE = {
  version: 2,
  profiles: [{ id: "p1", name: "SampleProfile" }],
  profileData: { p1: { medications: [] } },
  aiConfig: { apiKeys: { openrouter: "sk-or-v1-encrypted-secret" } },
};

describe("encrypted backup envelope", () => {
  test("round-trips the payload, including secrets, and hides them in the file", async () => {
    const envelope = await encryptBackup(SAMPLE, "correct-horse");
    expect(isEncryptedBackup(envelope)).toBe(true);
    expect(envelope.format).toBe(ENCRYPTED_BACKUP_FORMAT);
    const dumped = JSON.stringify(envelope);
    expect(dumped).not.toContain("sk-or-v1-encrypted-secret");
    expect(dumped).not.toContain("SampleProfile");
    const restored = await decryptBackup(envelope, "correct-horse");
    expect(restored).toEqual(SAMPLE);
  });

  test("a wrong password fails without returning data", async () => {
    const envelope = await encryptBackup(SAMPLE, "correct-horse");
    await expect(decryptBackup(envelope, "wrong-password")).rejects.toThrow(/wrong password|damaged/i);
  });

  test("plain backups are not treated as encrypted", () => {
    expect(isEncryptedBackup(SAMPLE)).toBe(false);
    expect(isEncryptedBackup({ version: 2, profiles: [], profileData: {} })).toBe(false);
    expect(isEncryptedBackup(null)).toBe(false);
  });

  test("short or mismatched passwords are rejected before encrypting", () => {
    expect(() => assertBackupPassword("short")).toThrow(new RegExp(String(MIN_BACKUP_PASSWORD_LENGTH)));
    expect(() => assertBackupPassword("long-enough", { confirm: "different-one" })).toThrow(/match/i);
    expect(assertBackupPassword("long-enough", { confirm: "long-enough" })).toBe("long-enough");
  });

  test("a damaged envelope is rejected", async () => {
    await expect(decryptBackup({ format: ENCRYPTED_BACKUP_FORMAT, ciphertext: "%%%" }, "correct-horse")).rejects.toThrow(/damaged|password/i);
    await expect(decryptBackup(SAMPLE, "correct-horse")).rejects.toThrow(/encrypted/i);
  });
});
