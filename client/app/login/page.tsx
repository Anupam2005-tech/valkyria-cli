"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Check, Copy, Loader2, ShieldCheck, Terminal } from "lucide-react";
import Orb from "@/components/ui/orb";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { Logo } from "@/components/ui/Logo";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const LOCAL_CALLBACK_URL = "http://127.0.0.1:8085/callback";

type AuthState = "idle" | "loading" | "success" | "error";

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (result: { credential: string }) => void;
        ux_mode: "popup";
        auto_select: boolean;
      }) => void;
      renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
    };
  };
};

function LoginContent() {
  const searchParams = useSearchParams();
  const isCliFlow = searchParams.get("cli") === "1";
  const loginState = searchParams.get("state") ?? "";
  const selectAccount =
    searchParams.get("select_account") === "1" ||
    searchParams.get("select_account") === "true";

  const [status, setStatus] = useState<AuthState>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [copiedCmd, setCopiedCmd] = useState(false);
  const googleButton = useRef<HTMLDivElement>(null);

  if (!isCliFlow) {
    return (
      <main className="relative min-h-[100dvh] w-full overflow-hidden bg-[#101113] text-[#F2F4F1] flex items-center justify-center px-4 py-8">
        <div className="fixed inset-0 z-0 pointer-events-none">
          <Orb
            colors={["#FFC929", "#F2F4F1", "#1B1E24"]}
            backgroundColor="#101113"
            hoverIntensity={0.8}
            trail={1}
            glow={0.9}
            bleed={0.75}
            rotateOnHover
            followCursor
          />
        </div>
        <div className="relative z-10 w-full max-w-sm">
          <CardSpotlight
            color="#1D1F24"
            radius={320}
            className="p-6 sm:p-7 shadow-2xl shadow-black/60 border-[#2A2D33]"
          >
            <div className="flex items-center gap-3">
              <Logo size={28} />
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-[#F2F4F1]">
                  Terminal sign-in only
                </h1>
                <p className="text-xs text-[#A2A8B0]">Valkyria CLI</p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#A2A8B0]">
              Direct browser login is disabled. Run{" "}
              <code className="text-[#FFC929]">valkyria login</code> in your
              terminal to open an authenticated session.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText("valkyria login");
                  setCopiedCmd(true);
                  setTimeout(() => setCopiedCmd(false), 1800);
                }}
                className="w-full inline-flex items-center justify-between rounded-lg border border-white/15 bg-[#101113] px-3.5 py-2.5 font-mono text-xs text-[#F2F4F1] transition hover:border-[#FFC929]/50"
              >
                <span className="inline-flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-[#FFC929]" />
                  $ valkyria login
                </span>
                {copiedCmd ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#6F747A]" />
                )}
              </button>

              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#26282C] bg-[#16181C]/80 px-4 py-2 text-xs font-medium text-[#A2A8B0] transition hover:text-[#F2F4F1] hover:border-[#3A3E45]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Valkyria
              </Link>
            </div>
          </CardSpotlight>
        </div>
      </main>
    );
  }

  const handleGoogleCredential = async (googleResult: { credential: string }) => {
    setStatus("loading");
    setStatusMessage("Verifying Google sign-in...");

    try {
      if (!loginState || !/^[A-Za-z0-9_-]{32,128}$/.test(loginState)) {
        throw new Error("This login link is invalid. Run 'valkyria login' again.");
      }
      const exchange = await fetch("/api/auth/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: googleResult.credential }),
        cache: "no-store",
      });
      const user = await exchange.json();
      if (!exchange.ok) {
        throw new Error(user.error || "Authentication failed.");
      }

      setStatusMessage("Sending credentials to CLI...");

      const response = await fetch(LOCAL_CALLBACK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: loginState,
          idToken: user.idToken,
          refreshToken: user.refreshToken,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        }),
      });

      if (!response.ok) {
        throw new Error(`CLI callback failed (${response.status})`);
      }

      setStatus("success");
      setStatusMessage(
        `Signed in as ${user.email || "your account"}. Return to your terminal.`
      );
      setTimeout(() => {
        window.close();
      }, 2000);
    } catch (err: unknown) {
      let message = err instanceof Error ? err.message : "Authentication failed.";
      if (
        message.includes("Failed to fetch") ||
        message.includes("NetworkError")
      ) {
        message = "CLI listener not reachable. Run 'valkyria login' in your terminal.";
      }

      setStatus("error");
      setStatusMessage(message);
    }
  };

  const initializeGoogle = () => {
    if (!isCliFlow || !googleButton.current) return;
    if (!GOOGLE_CLIENT_ID) {
      setStatus("error");
      setStatusMessage("Google sign-in is not configured. Contact the site owner.");
      return;
    }
    const google = (window as Window & { google?: GoogleIdentity }).google;
    if (!google) {
      setStatus("error");
      setStatusMessage("Google sign-in could not load. Refresh and try again.");
      return;
    }
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredential,
      ux_mode: "popup",
      auto_select: false,
    });
    googleButton.current.replaceChildren();
    google.accounts.id.renderButton(googleButton.current, {
      theme: "outline",
      size: "large",
      width: 300,
      text: selectAccount ? "signin_with" : "continue_with",
      shape: "rectangular",
    });
  };

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden bg-[#101113] text-[#F2F4F1] flex items-center justify-center px-4 py-8">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={initializeGoogle}
        onError={() => {
          setStatus("error");
          setStatusMessage("Google sign-in could not load. Refresh and try again.");
        }}
      />
      {/* Full-screen WebGL2 Orb backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Orb
          colors={["#FFC929", "#F2F4F1", "#1B1E24"]}
          backgroundColor="#101113"
          hoverIntensity={1.1}
          trail={1}
          glow={1.15}
          bleed={0.85}
          rotateOnHover
          followCursor
        />
      </div>

      {/* Subtle radial vignette for contrast */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(16,17,19,0.22) 0%, rgba(16,17,19,0.82) 78%)",
        }}
      />

      {/* Compact CardSpotlight */}
      <div className="relative z-10 w-full max-w-sm">
        <CardSpotlight
          color="#1D1F24"
          radius={320}
          className="p-6 sm:p-7 shadow-2xl shadow-black/60 border-[#2A2D33]"
        >
          <div className="flex items-center gap-3">
            <Logo size={28} />
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#F2F4F1]">
                {status === "success"
                  ? "Connected"
                  : selectAccount
                    ? "Switch Valkyria account"
                    : "Sign in to Valkyria"}
              </h1>
              <p className="text-xs text-[#A2A8B0]">Terminal CLI</p>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`mt-4 rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                status === "error"
                  ? "border-red-500/40 bg-red-500/10 text-red-200"
                  : status === "success"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-[#FFC929]/30 bg-[#FFC929]/10 text-[#F2F4F1]"
              }`}
            >
              {status === "error" ? (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              ) : status === "success" ? (
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-[#FFC929]" />
              )}
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <div
              ref={googleButton}
              className={`flex min-h-10 justify-center ${status === "loading" || status === "success" ? "pointer-events-none opacity-60" : ""}`}
              aria-label={selectAccount ? "Choose Google account" : "Continue with Google"}
            />

            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#26282C] bg-[#16181C]/80 px-4 py-2 text-xs font-medium text-[#A2A8B0] transition hover:text-[#F2F4F1] hover:border-[#3A3E45]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>
        </CardSpotlight>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#101113] flex items-center justify-center text-[#A2A8B0] text-xs">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
