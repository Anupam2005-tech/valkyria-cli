import { createPublicKey, verify } from "node:crypto";
import type { JsonWebKey } from "node:crypto";

type GoogleHeader = { alg?: unknown; kid?: unknown };
type GoogleClaims = {
  aud?: unknown;
  iss?: unknown;
  exp?: unknown;
  iat?: unknown;
  sub?: unknown;
  email_verified?: unknown;
};

type GoogleJwk = JsonWebKey & { kid?: string };

function decodePart<T>(part: string): T {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as T;
}

/** Verify the Google signature and intended OAuth audience before using a credential. */
export async function verifyGoogleIdToken(token: string, clientId: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 3 || token.length > 8192) return false;

  try {
    const header = decodePart<GoogleHeader>(parts[0]);
    const claims = decodePart<GoogleClaims>(parts[1]);
    const now = Math.floor(Date.now() / 1000);
    if (
      header.alg !== "RS256" ||
      typeof header.kid !== "string" ||
      claims.aud !== clientId ||
      !["accounts.google.com", "https://accounts.google.com"].includes(String(claims.iss)) ||
      typeof claims.exp !== "number" ||
      claims.exp <= now ||
      typeof claims.iat !== "number" ||
      claims.iat > now + 60 ||
      typeof claims.sub !== "string" ||
      !claims.sub ||
      claims.email_verified !== true
    ) {
      return false;
    }

    const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const jwks = (await response.json()) as { keys?: GoogleJwk[] };
    const jwk = jwks.keys?.find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) return false;
    const publicKey = createPublicKey({ key: jwk, format: "jwk" });
    return verify(
      "RSA-SHA256",
      Buffer.from(`${parts[0]}.${parts[1]}`),
      publicKey,
      Buffer.from(parts[2], "base64url"),
    );
  } catch {
    return false;
  }
}
