import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Documentation & Command Reference",
  description:
    "Install, update, or uninstall Valkyria CLI. Learn the terminal and chat commands, manage provider API keys, and find where sessions, vault data, and workspace indexes are stored.",
  alternates: {
    canonical: "/docs",
  },
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

