import { SignJWT } from "jose/jwt/sign";
import { getSessionSecretKey } from "./session-secret";

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ sub: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSessionSecretKey());
}
