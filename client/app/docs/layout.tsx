import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Documentation & Command Reference",
  description:
    "Complete user manual for Valkyria CLI: installation, slash commands, Pinecone RAG indexing, multi-provider model switching (OpenAI, Anthropic, Gemini, Groq, Mistral, DeepSeek, Cohere, Kimi, NVIDIA), and encrypted vault sync.",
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

