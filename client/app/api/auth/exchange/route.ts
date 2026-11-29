import { NextRequest, NextResponse } from "next/server";
import { verifyGoogleIdToken } from "@/lib/google-id-token";

export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const apiKey = process.env.FIREBASE_API_KEY;
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!apiKey || !googleClientId) {
    return NextResponse.json(
      { error: "Sign-in is not configured." },
      { status: 503, headers: noStore },
    );
  }

  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: noStore });
  }

  let credential: unknown;
  try {
    if (Number(request.headers.get("content-length") || 0) > 16_384) {
      return NextResponse.json({ error: "Invalid request." }, { status: 413, headers: noStore });
    }
    credential = (await request.json()).credential;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: noStore });
  }
  if (typeof credential !== "string" || credential.length > 8192 || !credential) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: noStore });
  }

  if (!(await verifyGoogleIdToken(credential, googleClientId))) {
    return NextResponse.json(
      { error: "Google sign-in could not be verified." },
      { status: 401, headers: noStore },
    );
  }

  try {
    const upstream = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestUri: new URL(request.url).origin,
          postBody: new URLSearchParams({ id_token: credential, providerId: "google.com" }).toString(),
          returnSecureToken: true,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Firebase sign-in failed. Check the Google provider and project settings." },
        { status: 502, headers: noStore },
      );
    }
    const data = await upstream.json();
    if (
      typeof data.idToken !== "string" ||
      typeof data.refreshToken !== "string" ||
      typeof data.localId !== "string" ||
      typeof data.email !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid Firebase sign-in response." },
        { status: 502, headers: noStore },
      );
    }
    return NextResponse.json(
      {
        idToken: data.idToken,
        refreshToken: data.refreshToken,
        uid: data.localId,
        email: data.email,
        displayName: data.displayName ?? null,
        photoURL: data.photoUrl ?? null,
      },
      { headers: noStore },
    );
  } catch {
    return NextResponse.json(
      { error: "Authentication service unavailable." },
      { status: 502, headers: noStore },
    );
  }
}
