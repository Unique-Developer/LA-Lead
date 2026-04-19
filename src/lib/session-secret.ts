/** Edge + Node: derive JWT signing key from env (dev fallback only for local UI testing). */
export function getSessionSecretKey(): Uint8Array {
  const raw =
    process.env.SESSION_SECRET ??
    (process.env.NODE_ENV === "development"
      ? "dev-only-secret-change-in-production-min-32-chars!!"
      : "");
  if (!raw || raw.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters");
  }
  return new TextEncoder().encode(raw);
}
