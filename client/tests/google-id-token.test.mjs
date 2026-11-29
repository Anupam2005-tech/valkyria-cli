import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/google-id-token.ts", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { verifyGoogleIdToken } = await import(
  `data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`
);

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key" };

function token(overrides = {}) {
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-key" })).toString("base64url");
  const claims = Buffer.from(JSON.stringify({
    aud: "client.apps.googleusercontent.com",
    iss: "https://accounts.google.com",
    sub: "google-user-123",
    email_verified: true,
    iat: Math.floor(Date.now() / 1000) - 10,
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...overrides,
  })).toString("base64url");
  const payload = `${header}.${claims}`;
  return `${payload}.${sign("RSA-SHA256", Buffer.from(payload), privateKey).toString("base64url")}`;
}

test("accepts only a signed, current token for the configured Google client", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  try {
    const valid = token();
    assert.equal(await verifyGoogleIdToken(valid, "client.apps.googleusercontent.com"), true);
    assert.equal(await verifyGoogleIdToken(valid, "another.apps.googleusercontent.com"), false);
    assert.equal(await verifyGoogleIdToken(token({ exp: 1 }), "client.apps.googleusercontent.com"), false);
    assert.equal(await verifyGoogleIdToken(token({ email_verified: false }), "client.apps.googleusercontent.com"), false);
    const [header, claims, signature] = valid.split(".");
    const changedSignature = `${signature[0] === "A" ? "B" : "A"}${signature.slice(1)}`;
    assert.equal(await verifyGoogleIdToken(`${header}.${claims}.${changedSignature}`, "client.apps.googleusercontent.com"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
