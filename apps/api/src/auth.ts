// Hand-rolled auth, on purpose (learning goal). The full picture:
//
//  register: hash the password with bcrypt → store the HASH only → sign a JWT
//  login:    bcrypt.compare(raw, hash) → sign a JWT
//  requests: client sends "Authorization: Bearer <jwt>" → we verify the
//            signature and read the userId out of it (see context.ts)
//
// bcrypt is deliberately SLOW (the cost factor = 2^10 hashing rounds) so
// stolen hashes are expensive to brute-force. A JWT is a signed-not-encrypted
// blob: anyone can READ its payload, but only our JWT_SECRET can have SIGNED
// it — that's what makes it proof of identity. Never put secrets in a JWT.
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
const BCRYPT_COST = 10;

export function hashPassword(raw: string): Promise<string> {
  return bcrypt.hash(raw, BCRYPT_COST);
}

export function verifyPassword(raw: string, hash: string): Promise<boolean> {
  return bcrypt.compare(raw, hash);
}

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "30d" });
}

/** Returns the userId if the token is valid, null otherwise (never throws). */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return typeof payload === "object" && typeof payload.sub === "string"
      ? payload.sub
      : null;
  } catch {
    return null; // expired, malformed, or signed with a different secret
  }
}
