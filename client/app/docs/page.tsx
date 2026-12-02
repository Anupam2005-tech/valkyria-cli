"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Github,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { FooterSection } from "@/components/sections/FooterSection";
import { COMMANDS_REFERENCE } from "@/lib/constants";

interface DocSection {
  id: string;
  num: string;
  title: string;
  group: string;
  body: string;
  code?: { lang: string; content: string };
  examples?: { lang: string; content: string }[];
  callout?: { kind: "note" | "tip" | "warning"; text: string };
}

const DOC_SECTIONS: DocSection[] = [
  {
    "id": "getting-started",
    "num": "01",
    "title": "Your first chat",
    "group": "Start",
    "body": "Install the CLI using one of the methods below. In your project directory, run setup to create a vault, enter a model provider key and select a chat model. Start a chat and type a question. Use /exit to return to your shell.",
    "code": {
      "lang": "shell",
      "content": "valkyria setup\nvalkyria chat"
    },
    "callout": {
      "kind": "note",
      "text": "The package is named valkyria-cli. Both valkyria and vk run the same program. Use valkyria --help to explore terminal commands and /help inside a chat."
    }
  },
  {
    "id": "installation",
    "num": "02",
    "title": "Install Valkyria",
    "group": "Start",
    "body": "Choose one installation method. Valkyria requires Python 3.12 or newer. uv and pipx install the command in an isolated environment accessible from your shell. With pip, activate the same virtual environment each time you use the CLI.",
    "callout": {
      "kind": "note",
      "text": "Check with valkyria --version. If your shell cannot find the command after installation, run uv tool update-shell or pipx ensurepath for your installer, then reopen the terminal."
    },
    "examples": [
      {
        "lang": "uv",
        "content": "uv tool install --python 3.12 valkyria-cli"
      },
      {
        "lang": "pipx",
        "content": "pipx install --python python3.12 valkyria-cli"
      },
      {
        "lang": "pip · Linux / macOS",
        "content": "python3.12 -m venv .venv\nsource .venv/bin/activate\npython -m pip install valkyria-cli"
      },
      {
        "lang": "pip · Windows PowerShell",
        "content": "py -3.12 -m venv .venv\n.\\.venv\\Scripts\\Activate.ps1\npython -m pip install valkyria-cli"
      }
    ]
  },
  {
    "id": "updates",
    "num": "03",
    "title": "Update your installation",
    "group": "Start",
    "body": "Use the manager you installed with. These commands install the latest available package release. For pip, activate the original virtual environment first. Restart any running chat to load the updated code.",
    "callout": {
      "kind": "note",
      "text": "Testing changes from a source checkout? Run uv tool install --force . in the directory containing pyproject.toml to replace your global uv installation with that copy."
    },
    "examples": [
      {
        "lang": "uv",
        "content": "uv tool upgrade valkyria-cli"
      },
      {
        "lang": "pipx",
        "content": "pipx upgrade valkyria-cli"
      },
      {
        "lang": "pip",
        "content": "python -m pip install --upgrade valkyria-cli"
      }
    ]
  },
  {
    "id": "login-and-onboarding",
    "num": "04",
    "title": "Sign in and switch accounts",
    "group": "Start",
    "body": "Run valkyria login and finish Google sign-in in the browser it opens. Return to the terminal and follow any setup prompts. Sign-in enables encrypted vault sync. To connect a different account, run valkyria auth switch.",
    "code": {
      "lang": "shell",
      "content": "valkyria login\nvalkyria auth status"
    }
  },
  {
    "id": "vault-and-key-sync",
    "num": "05",
    "title": "Add, replace, remove and sync keys",
    "group": "Security",
    "body": "You can connect another provider at any time. For example, run the commands below to enter a Groq key at the hidden prompt, check its masked entry and refresh the models available to that key. To replace the key, run the add command again for the same provider. Run valkyria keys add by itself to see the service list.",
    "code": {
      "lang": "shell",
      "content": "valkyria keys add groq\nvalkyria keys list\nvalkyria model refresh --provider groq"
    },
    "callout": {
      "kind": "note",
      "text": "Remove a saved key with valkyria keys remove groq and confirm with your vault password. To revoke the credential itself, revoke it in the provider dashboard. If you use cloud sync, accept the sync prompt after changing the vault or run valkyria keys sync."
    }
  },
  {
    "id": "providers-and-models",
    "num": "06",
    "title": "Choose a model",
    "group": "Core",
    "body": "Run valkyria model list to inspect the catalog. In chat, /model pick lets you select a model interactively. Use valkyria model set chat MODEL_ID in the shell to set a default, replacing MODEL_ID with the provider/model ID shown in your catalog.",
    "code": {
      "lang": "shell",
      "content": "valkyria model refresh\nvalkyria model list"
    }
  },
  {
    "id": "sessions-and-context",
    "num": "07",
    "title": "Save, resume and delete chats",
    "group": "Core",
    "body": "Starting chat resumes the latest session for the workspace. Use --new for a fresh conversation. Copy a session ID from the list to inspect, resume, fork or delete it. In chat, /budget shows context usage and /compact reduces the older history carried into subsequent requests.",
    "code": {
      "lang": "shell",
      "content": "valkyria chat --new\nvalkyria session list"
    },
    "callout": {
      "kind": "note",
      "text": "Use valkyria chat --session SESSION_ID to resume, valkyria session fork SESSION_ID to branch, or valkyria session delete SESSION_ID to delete that saved chat. Replace SESSION_ID with the ID from the list."
    }
  },
  {
    "id": "rag-and-indexing",
    "num": "08",
    "title": "Index and search workspace files",
    "group": "Core",
    "body": "RAG retrieves passages from files you have indexed. Set PINECONE_API_KEY in the environment or an untracked workspace .env file to connect Pinecone. Set PINECONE_INDEX in the same place to choose the index. Check status first, index a file or folder, then search for a phrase. Replace README.md with an existing path in your workspace.",
    "code": {
      "lang": "shell",
      "content": "valkyria rag status\nvalkyria rag index README.md\nvalkyria rag search \"installation\""
    },
    "callout": {
      "kind": "note",
      "text": "In chat, /search queries indexed workspace passages and /web searches the public web. Use valkyria rag clear to delete vectors in the current workspace namespace."
    }
  },
  {
    "id": "data-storage",
    "num": "09",
    "title": "Where your data goes",
    "group": "Security",
    "body": "By default, ~/.valkyria/vault.enc holds provider keys encrypted with AES-256-GCM using a key derived from your master password with Argon2id. auth.json stores sign-in tokens and config.json holds preferences. Sessions and checkpoints are JSON files under data/sessions and data/checkpoints. The model catalog is cached under cache. XDG_CONFIG_HOME, XDG_DATA_HOME and XDG_CACHE_HOME can change these locations.",
    "callout": {
      "kind": "note",
      "text": "When you sync, the encrypted vault is uploaded to your Firestore account. With no local vault, valkyria keys sync attempts to download the remote copy. Pinecone stores indexed vectors, passage excerpts, relative paths and line numbers. Hosted models receive the conversation and any file excerpts attached or retrieved for that request."
    }
  },
  {
    "id": "terminal-and-packages",
    "num": "10",
    "title": "Run commands and manage project packages",
    "group": "Core",
    "body": "Inside chat, /run executes a shell command with the workspace as its working directory. /pkg invokes a package manager for the project. For example, the first command below runs the project tests and the second installs httpx into the Python environment used by pip.",
    "code": {
      "lang": "chat",
      "content": "/run pytest -q\n/pkg pip install httpx"
    }
  },
  {
    "id": "safety-and-permissions",
    "num": "11",
    "title": "Review agent actions",
    "group": "Security",
    "body": "Use /plan followed by a goal to review the proposed steps. In an interactive session with automatic approval disabled, review requested changes before allowing them. Check file paths and command arguments. Shell commands run with the permissions of the operating system user.",
    "code": {
      "lang": "chat",
      "content": "/auto off\n/plan update the setup instructions in README.md"
    }
  },
  {
    "id": "commands-reference",
    "num": "12",
    "title": "Command reference",
    "group": "Reference",
    "body": "Type the commands below at the chat prompt. For shell commands, use valkyria --help or a group such as valkyria session --help to list its actions, arguments and options."
  },
  {
    "id": "uninstall",
    "num": "13",
    "title": "Uninstall and delete data",
    "group": "Help",
    "body": "Choose the uninstall command for your original installation. Package removal leaves your saved Valkyria files and cloud data in place. If you also want to delete data, complete the relevant cleanup steps while the CLI is still installed. Delete account data while signed in.",
    "callout": {
      "kind": "note",
      "text": "Use valkyria logout to sign out locally. For permanent account deletion, run valkyria auth delete and review the confirmation. Check the terminal for any warning that synced vault deletion could not be verified. Add --purge-local to remove the local key vault too. Clear each workspace index with valkyria rag clear if needed. For complete local removal, back up anything you need, then remove the Valkyria configuration, data and cache directories described above."
    },
    "examples": [
      {
        "lang": "uv",
        "content": "uv tool uninstall valkyria-cli"
      },
      {
        "lang": "pipx",
        "content": "pipx uninstall valkyria-cli"
      },
      {
        "lang": "pip · active environment",
        "content": "python -m pip uninstall valkyria-cli"
      }
    ]
  },
  {
    "id": "troubleshooting",
    "num": "14",
    "title": "Troubleshooting",
    "group": "Help",
    "body": "If sign-in opens a terminal-only instruction page, start a fresh valkyria login from the terminal. If chat has no model, run valkyria keys list, refresh the provider catalog and select an available model. Use valkyria status to locate the active configuration directory and see the workspace and setup state."
  }
];

const GITHUB_URL = "https://github.com/Anupam2005-tech/valkyria-cli";

function CodeBlock({ lang, content }: { lang: string; content: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-5 overflow-hidden border border-white/[0.09] bg-[#0D0E10]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2">
        <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] text-[#6F747A]">
          {lang}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#9499A0] transition-colors hover:text-[#FFC929]"
        >
          {copied ? (
            <Check className="h-3 w-3 text-[#FFC929]" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#E5E7EB] sm:text-sm">
        <code>{content}</code>
      </pre>
    </div>
  );
}

export default function DocsPage() {
  const [activeId, setActiveId] = useState("getting-started");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const elements = DOC_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter(
      (s) => [s.title, s.body, s.code?.content, s.callout?.text,
        ...(s.examples ?? []).map((e) => e.lang + " " + e.content),
        ...(s.id === "commands-reference" ? COMMANDS_REFERENCE.map((r) => r.cmd + " " + r.action) : []),
      ].some((value) => value?.toLowerCase().includes(q))
    );
  }, [query]);

  const groups = ["Start", "Core", "Security", "Reference", "Help"];
  const activeIdx = DOC_SECTIONS.findIndex((s) => s.id === activeId);
  const prevSec = activeIdx > 0 ? DOC_SECTIONS[activeIdx - 1] : null;
  const nextSec = activeIdx < DOC_SECTIONS.length - 1 ? DOC_SECTIONS[activeIdx + 1] : null;

  return (
    <div className="min-h-screen bg-[#101113] text-[#F2F4F1] selection:bg-[#FFC929] selection:text-[#101113]">
      {/* Subtle architectural dot-grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.24]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(242, 244, 241, 0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* OpenCode-style minimal sticky header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#101113]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[#F2F4F1] transition-opacity hover:opacity-90"
            >
              <Logo size={24} />
              <span className="font-[family-name:var(--font-mono)] text-sm font-semibold tracking-tight">
                valkyria
              </span>
            </Link>
            <span className="hidden font-[family-name:var(--font-mono)] text-xs text-[#6F747A] sm:inline">
              / docs
            </span>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/"
              className="font-[family-name:var(--font-mono)] text-xs text-[#9499A0] transition-colors hover:text-[#F2F4F1]"
            >
              Overview
            </Link>
            <Link
              href="/#changelog"
              className="font-[family-name:var(--font-mono)] text-xs text-[#9499A0] transition-colors hover:text-[#F2F4F1]"
            >
              Changelog
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Valkyria on GitHub"
              className="text-[#9499A0] transition-colors hover:text-[#F2F4F1]"
            >
              <Github className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 border border-white/20 px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-[#F2F4F1] transition hover:border-[#FFC929] hover:text-[#FFC929]"
            >
              <Search className="h-3 w-3" />
              <span>Ctrl K</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle documentation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-[#F2F4F1] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/[0.07] bg-[#101113] px-5 py-4 md:hidden">
            <div className="flex flex-col gap-2.5">
              {DOC_SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => {
                    setActiveId(s.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2.5 font-[family-name:var(--font-mono)] text-xs ${
                    activeId === s.id ? "text-[#FFC929]" : "text-[#9499A0]"
                  }`}
                >
                  <span className="opacity-60">[{s.num}]</span>
                  <span>{s.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main 3-column OpenCode editorial docs layout */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="py-10 lg:grid lg:grid-cols-[200px_minmax(0,1fr)_200px] lg:gap-12">
          {/* Left Sticky Sidebar */}
          <aside className="hidden lg:block lg:self-start lg:sticky lg:top-20">
            <div className="space-y-6 py-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="flex w-full items-center justify-between border border-white/[0.10] bg-[#141518] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#9499A0] transition-colors hover:border-[#FFC929]/50 hover:text-[#F2F4F1]"
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" />
                  Search...
                </span>
                <kbd className="text-[10px] text-[#6F747A]">⌘K</kbd>
              </button>

              <nav aria-label="Documentation sections" className="space-y-4">
                {groups.map((grp) => {
                  const items = DOC_SECTIONS.filter((s) => s.group === grp);
                  const collapsed = collapsedGroups[grp];
                  return (
                    <div key={grp}>
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedGroups((p) => ({ ...p, [grp]: !p[grp] }))
                        }
                        className="flex w-full items-center justify-between py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#6F747A] hover:text-[#F2F4F1]"
                      >
                        <span>{grp}</span>
                        <ChevronRight
                          className={`h-3 w-3 transition-transform ${
                            collapsed ? "" : "rotate-90"
                          }`}
                        />
                      </button>
                      {!collapsed && (
                        <ul className="mt-1.5 space-y-1.5">
                          {items.map((item) => {
                            const active = activeId === item.id;
                            return (
                              <li key={item.id}>
                                <a
                                  href={`#${item.id}`}
                                  onClick={() => setActiveId(item.id)}
                                  className={`flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                                    active
                                      ? "text-[#FFC929]"
                                      : "text-[#9499A0] hover:text-[#F2F4F1]"
                                  }`}
                                >
                                  <span className="opacity-50">[{item.num}]</span>
                                  <span className="truncate">{item.title}</span>
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Center Documentation Content */}
          <main className="min-w-0 max-w-[74ch]">
            <div className="border-b border-white/[0.08] pb-8">
              <div className="font-[family-name:var(--font-mono)] text-xs text-[#FFC929]">
                Manual · v0.1.3
              </div>
              <h1 className="mt-2 text-[clamp(32px,4.5vw,48px)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#F2F4F1]">
                Valkyria{" "}
                <span className="font-[family-name:var(--font-accent)] font-normal italic text-[#FFC929]">
                  documentation.
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#9499A0] sm:text-base">
                Installation, slash commands, shell &amp; package tools,
                Pinecone cloud RAG, and client-side key encryption.
              </p>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {DOC_SECTIONS.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24 py-10">
                  <div className="flex items-baseline gap-3">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#FFC929] tabular-nums">
                      [{sec.num}]
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-[#F2F4F1]">
                      {sec.title}
                    </h2>
                  </div>

                  <p className="mt-3 text-sm leading-[1.75] text-[#A3A7AB] sm:text-[15px]">
                    {sec.body}
                  </p>

                  {sec.code && <CodeBlock lang={sec.code.lang} content={sec.code.content} />}

                  {sec.examples?.map((example) => (
                    <CodeBlock key={example.lang} {...example} />
                  ))}

                  {sec.callout && (
                    <div
                      className={`my-5 border p-4 text-xs leading-relaxed sm:text-sm ${
                        sec.callout.kind === "warning"
                          ? "border-[#E06D53]/40 bg-[#E06D53]/10 text-[#F2F4F1]"
                          : sec.callout.kind === "tip"
                          ? "border-[#FFC929]/35 bg-[#FFC929]/10 text-[#F2F4F1]"
                          : "border-white/[0.12] bg-[#141518] text-[#A3A7AB]"
                      }`}
                    >
                      <span className="mr-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#FFC929]">
                        {sec.callout.kind}:
                      </span>
                      {sec.callout.text}
                    </div>
                  )}

                  {sec.id === "commands-reference" && (
                    <div className="mt-6 overflow-x-auto border border-white/[0.09] bg-[#141518]">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.08] bg-[#101113] font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#6F747A]">
                            <th className="px-4 py-3">Command</th>
                            <th className="px-4 py-3">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {COMMANDS_REFERENCE.map((row) => (
                            <tr key={row.cmd} className="hover:bg-white/[0.02]">
                              <td className="whitespace-nowrap px-4 py-2.5 font-[family-name:var(--font-mono)] text-xs text-[#FFC929]">
                                {row.cmd}
                              </td>
                              <td className="px-4 py-2.5 text-[#A3A7AB]">{row.action}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
              <div>
                {prevSec && (
                  <a
                    href={`#${prevSec.id}`}
                    className="inline-flex items-center gap-2 border border-white/20 px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#A3A7AB] transition hover:border-[#FFC929] hover:text-[#FFC929]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{prevSec.title}</span>
                  </a>
                )}
              </div>
              <div>
                {nextSec && (
                  <a
                    href={`#${nextSec.id}`}
                    className="inline-flex items-center gap-2 border border-white/20 px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#F2F4F1] transition hover:border-[#FFC929] hover:text-[#FFC929]"
                  >
                    <span>{nextSec.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </main>

          {/* Right Sticky TOC */}
          <aside className="hidden lg:block lg:self-start lg:sticky lg:top-20">
            <div className="py-2">
              <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#6F747A]">
                On this page
              </div>
              <ul className="mt-4 space-y-2 border-l border-white/[0.08] pl-3">
                {DOC_SECTIONS.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      onClick={() => setActiveId(sec.id)}
                      className={`block font-[family-name:var(--font-mono)] text-xs transition-colors ${
                        activeId === sec.id
                          ? "text-[#FFC929]"
                          : "text-[#6F747A] hover:text-[#F2F4F1]"
                      }`}
                    >
                      {sec.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Command Palette Modal */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPaletteOpen(false);
          }}
        >
          <div className="w-full max-w-lg border border-white/15 bg-[#141518] p-4 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-3">
              <Search className="h-4 w-4 text-[#FFC929]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a manual section..."
                className="w-full bg-transparent font-[family-name:var(--font-mono)] text-xs text-[#F2F4F1] placeholder-[#6F747A] focus:outline-none sm:text-sm"
              />
            </div>
            <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
              {filteredSections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={() => {
                      setActiveId(s.id);
                      setPaletteOpen(false);
                    }}
                    className="flex items-center justify-between px-3 py-2 text-xs text-[#A3A7AB] transition hover:bg-white/[0.05] hover:text-[#FFC929]"
                  >
                    <span>
                      <span className="mr-2 font-[family-name:var(--font-mono)] opacity-50">
                        [{s.num}]
                      </span>
                      {s.title}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#6F747A]">
                      {s.group}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <FooterSection />
    </div>
  );
}
