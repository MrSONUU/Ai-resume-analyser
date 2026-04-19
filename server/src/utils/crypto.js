import { Buffer } from "node:buffer";
import crypto from "node:crypto";

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const passwordHash = crypto
    .scryptSync(password, salt, 64)
    .toString("hex");

  return { passwordHash, salt };
}

export function verifyPassword(password, passwordHash, salt) {
  const comparisonHash = crypto
    .scryptSync(password, salt, 64)
    .toString("hex");

  return crypto.timingSafeEqual(
    Buffer.from(passwordHash, "hex"),
    Buffer.from(comparisonHash, "hex"),
  );
}

export function createId() {
  return crypto.randomUUID();
}

export function createToken() {
  return crypto.randomBytes(32).toString("hex");
}


