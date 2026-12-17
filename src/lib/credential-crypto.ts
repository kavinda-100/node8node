import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function getKey(): Buffer {
  const key = process.env.CREDENTIAL_ENCRYPTION_KEY;
  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error(
      "CREDENTIAL_ENCRYPTION_KEY must be 32 bytes encoded as 64 hexadecimal characters",
    );
  }
  return Buffer.from(key, "hex");
}

export function encryptCredential(value: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString(
    "base64",
  );
}

export function decryptCredential(payload: string): string {
  const data = Buffer.from(payload, "base64");
  if (
    data.length < IV_LENGTH + TAG_LENGTH ||
    data.toString("base64") !== payload
  ) {
    throw new Error("Invalid encrypted credential");
  }
  const decipher = createDecipheriv(
    ALGORITHM,
    getKey(),
    data.subarray(0, IV_LENGTH),
  );
  decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
  return Buffer.concat([
    decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH)),
    decipher.final(),
  ]).toString("utf8");
}
