/**
 * Symmetric encryption for sensitive settings stored in the DB.
 * Uses AES-256-GCM with a 256-bit key from CREDENTIALS_ENCRYPTION_KEY env var.
 *
 * If CREDENTIALS_ENCRYPTION_KEY is not set, encryption is a no-op
 * (plaintext in DB) and a warning is logged once.
 */

import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // 128-bit IV for GCM
const AUTH_TAG_LENGTH = 16; // 128-bit auth tag
const KEY_LENGTH = 32; // 256 bits

let _key: Buffer | null = null;
let _warnedMissingKey = false;

function getKey(): Buffer | null {
  if (_key !== null) return _key;

  const envKey = process.env.CREDENTIALS_ENCRYPTION_KEY;
  if (!envKey) {
    if (!_warnedMissingKey) {
      console.warn(
        "[credentials] CREDENTIALS_ENCRYPTION_KEY not set — secrets will be stored in plaintext. " +
          "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
      );
      _warnedMissingKey = true;
    }
    _key = undefined as unknown as Buffer; // sentinel for "checked, no key"
    return null;
  }

  // Support hex string (64 chars) or base64
  let keyBuf: Buffer;
  if (/^[0-9a-fA-F]{64}$/.test(envKey)) {
    keyBuf = Buffer.from(envKey, "hex");
  } else {
    // Derive 32-byte key from passphrase using SHA-256
    keyBuf = crypto.createHash("sha256").update(envKey).digest();
  }

  _key = keyBuf;
  return _key;
}

export function encrypt(plaintext: string): string {
  const key = getKey();
  if (!key) {
    // No encryption key available — store as plaintext with prefix
    return "PLAIN:" + plaintext;
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  // Format: base64(iv) + ":" + base64(authTag) + ":" + base64(ciphertext)
  return [
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decrypt(encoded: string): string {
  if (encoded.startsWith("PLAIN:")) {
    return encoded.slice(6);
  }

  // Handle unencrypted legacy data: if it doesn't have the 3-part colon format,
  // it was stored before encryption was added — return as-is
  const parts = encoded.split(":");
  if (parts.length !== 3) {
    return encoded;
  }

  // Looks like encrypted data — need a key
  const key = getKey();
  if (!key) {
    throw new Error(
      "Cannot decrypt credentials: CREDENTIALS_ENCRYPTION_KEY is not set but encrypted data found in DB."
    );
  }

  const [ivB64, authTagB64, ciphertextB64] = parts;

  try {
    const iv = Buffer.from(ivB64, "base64");
    const authTag = Buffer.from(authTagB64, "base64");
    const ciphertext = Buffer.from(ciphertextB64, "base64");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    return Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    // If decryption fails, might be unencrypted legacy data
    return encoded;
  }
}
