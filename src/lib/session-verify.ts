import { jwtVerify } from "jose/jwt/verify";
import { getSessionSecretKey } from "./session-secret";

/** Used by middleware (Edge). Imports only `jose/jwt/verify` — no Node-only APIs. */
export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getSessionSecretKey());
    return true;
  } catch {
    return false;
  }
}
