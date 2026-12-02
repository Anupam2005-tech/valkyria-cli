export const PROVIDER_STRIP = [
  "OpenAI",
  "Anthropic",
  "Gemini",
  "Groq",
  "Mistral AI",
  "DeepSeek",
  "Cohere",
  "Moonshot AI (Kimi)",
  "NVIDIA",
  "Pinecone",
  "Firebase",
];

export const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Connect",
    copy: "Log in from your browser, paste your API keys (OpenAI, Anthropic, Gemini, Groq, Mistral, DeepSeek, Cohere, Moonshot/Kimi, or NVIDIA), tell Valkyria your name and what you do. It remembers.",
    command: "valkyria login",
    snippet: [
      "$ valkyria login",
      "Opened browser sign-in via Firebase...",
      "Signed in as sam@studio.dev",
      "Vault unlocked (AES-256-GCM)",
      "Providers ready: 9 supported",
    ],
  },
  {
    num: "02",
    title: "Plan",
    copy: "Type /plan. Your task becomes steps you can read, edit and approve.",
    command: "/plan migrate auth to JWT",
    snippet: [
      "> /plan migrate auth to JWT",
      "Plan · 4 steps",
      "  1  read app/auth/session.py, app/deps.py",
      "  2  add RS256 token signer and verify middleware",
      "  3  update tests/test_auth.py",
      "  4  run pytest -q",
    ],
  },
  {
    num: "03",
    title: "Approve",
    copy: "Every write, command or install waits for your yes. Diffs shown, undo ready.",
    command: "[a]pprove  [e]dit  [d]eny",
    snippet: [
      "~ edit app/deps.py (+18 / -4)",
      "  + def verify_bearer_jwt(token: str) -> Claims:",
      "  +     return jwt.decode(token, PUBLIC_KEY, algorithms=[\"RS256\"])",
      "  - def verify_cookie(session_id: str) -> User:",
      "Approve?  [a]pprove  [e]dit  [d]eny",
    ],
  },
  {
    num: "04",
    title: "Build",
    copy: "Valkyria executes, checks its own work and saves the session. Use /new for a clean slate or /session to pick up later.",
    command: "/new · /session",
    snippet: [
      "Running pytest -q...",
      "14 passed in 0.84s",
      "Session saved · ctx 18% · #auth-jwt",
      "> /new",
      "Fresh context window ready.",
    ],
  },
];

export const COMPARISON_ROWS = [
  {
    feature: "Models",
    typical: "One provider, one lock-in",
    valkyria: "OpenAI, Anthropic, Gemini, Groq, Mistral, DeepSeek, Cohere, Moonshot (Kimi) & NVIDIA",
  },
  {
    feature: "Your keys",
    typical: "Held on someone else's server",
    valkyria: "Yours, encrypted on your machine before they ever sync",
  },
  {
    feature: "Your files",
    typical: "Pasted in or uploaded wholesale",
    valkyria: "Indexed and stored in your Pinecone cloud index; only relevant chunks go out",
  },
  {
    feature: "System access",
    typical: "All or nothing",
    valkyria: "Tiered permissions, approval prompts, undo",
  },
  {
    feature: "Memory",
    typical: "One endless scroll",
    valkyria: "Real sessions plus context budgeting: /new, /session",
  },
  {
    feature: "Workflow",
    typical: "Straight to code",
    valkyria: "Plan, approve, then build",
  },
];

export const DIFFERENT_STATS = [
  { value: "9", label: "AI Providers supported" },
  { value: "5+", label: "Model roles" },
  { value: "1", label: "Approval gate for every risky action" },
];

export const UNDER_THE_HOOD_PLATES = [
  {
    id: "01",
    label: "Plate 01 · Terminal UI",
    headline: "Fast hands",
    bullets: [
      "Slash commands for every task",
      "Suggestions pop up as you type",
      "@ autocompletes file paths",
    ],
  },
  {
    id: "02",
    label: "Plate 02 · Agent loop",
    headline: "The flight plan",
    bullets: [
      "Planner, Safety gate, Executor, Evaluator in one loop",
      "Pause, inspect and steer every step",
      "Tool calls stay visible with live status cards",
    ],
  },
  {
    id: "03",
    label: "Plate 03 · Safety gate",
    headline: "The shield",
    bullets: [
      "Permission tiers: read, write, exec, network, system",
      "Workspace jail and protected-path denylist",
      "Diff before write with undo snapshots and audit log",
    ],
  },
  {
    id: "04",
    label: "Plate 04 · Model router",
    headline: "Right model, every time",
    bullets: [
      "Picks from 9 providers (OpenAI, Anthropic, Gemini, Groq, Mistral, DeepSeek, Cohere, Kimi, NVIDIA)",
      "Falls back cleanly on rate limits or retired models",
      "Context window respected per model",
    ],
  },
  {
    id: "05",
    label: "Plate 05 · Cloud memory",
    headline: "Knows your code",
    bullets: [
      "Pinecone vector store scoped to your workspace",
      "Chunking by file type; re-indexes only changed files",
      "Sessions with rolling summaries and compaction near 75% context",
    ],
    showBudget: true,
  },
  {
    id: "06",
    label: "Plate 06 · Vault and sync",
    headline: "Your keys, your lock",
    bullets: [
      "Keys encrypted client-side with your master password (AES-256-GCM)",
      "Argon2id key derivation",
      "Only ciphertext syncs through Firebase",
    ],
  },
];

export const CONTEXT_BUDGET_SEGMENTS = [
  { label: "system", pct: 12, color: "#4A4E55" },
  { label: "memory", pct: 10, color: "#6F747A" },
  { label: "summary", pct: 14, color: "#A3A7AB" },
  { label: "recent", pct: 28, color: "#F2F4F1" },
  { label: "retrieved", pct: 18, color: "#FFC929" },
  { label: "reserved", pct: 18, color: "#26282C" },
];

export const FAQ_ITEMS = [
  {
    q: "Does Valkyria run offline?",
    a: "Models are hosted by your providers and RAG vectors live in your Pinecone cloud index, so chatting and RAG search need internet. Your local files and JSON sessions stay on your machine.",
  },
  {
    q: "Where do my API keys live?",
    a: "Encrypted on your machine with your master password before anything syncs. Firebase only ever stores ciphertext, so we cannot read your keys.",
  },
  {
    q: "Which models can I use?",
    a: "OpenAI, Anthropic, Google Gemini, Groq, Mistral AI, DeepSeek, Cohere, Moonshot AI (Kimi), and NVIDIA NIM. Valkyria routes per task and lets you switch models live.",
  },
  {
    q: "Can it change files or run commands on my laptop?",
    a: "Only with your approval. Every write, command, package install or system inspection is tiered, shown to you first, and undoable.",
  },
  {
    q: "Is my code uploaded anywhere?",
    a: "Valkyria chunks your workspace into your own Pinecone index and retrieves only relevant context for the model provider you chose, per request.",
  },
  {
    q: "How much does it cost?",
    a: "Valkyria is free and open-source. You bring your own API keys and pay providers directly.",
  },
  {
    q: "What systems does it run on?",
    a: "Linux, macOS and Windows. Valkyria is a Python 3.11+ CLI installed with pipx or uv.",
  },
  {
    q: "How do sessions work?",
    a: "/new opens a fresh context window. /session lists previous sessions so you can resume, rename or delete them.",
  },
];

export const COMMANDS_REFERENCE = [
  { cmd: "/help", action: "List available commands" },
  { cmd: "/plan <goal>", action: "Plan, approve, execute, and evaluate via LangGraph" },
  { cmd: "/model [<provider>|ls|pick|rf|<id>]", action: "Inspect, filter by provider, or switch models anytime" },
  { cmd: "/budget", action: "Show context window accounting" },
  { cmd: "/compact [keep]", action: "Summarize older turns and trim context window" },
  { cmd: "/new [title]", action: "Create a new chat session with a fresh context window" },
  { cmd: "/clear", action: "Clear screen and reset conversation context" },
  { cmd: "/session", action: "Show active session metadata" },
  { cmd: "/workspace", action: "Show workspace root and file count" },
  { cmd: "/read <path> [start] [end]", action: "Read a file inside workspace scope" },
  { cmd: "/index [path]", action: "Index workspace files into Pinecone DB" },
  { cmd: "/search <query>", action: "Search Pinecone workspace index with citations" },
  { cmd: "/rag [on|off|status]", action: "Configure automatic Pinecone RAG context injection" },
  { cmd: "/web <query>", action: "Search the live web with DuckDuckGo via LangChain" },
  { cmd: "/auto [on|off]", action: "Toggle auto-approval for local file write/edit/delete" },
  { cmd: "/account [st|sw|del|in|out]", action: "Inspect, switch, or delete your signed-in account" },
  { cmd: "/exit", action: "Exit chat" },
  { cmd: "/run <command>", action: "Execute a shell command inside the workspace" },
  { cmd: "/pkg [manager] <action> [packages\u2026]", action: "Install, uninstall, or list packages (pip, npm, brew, cargo, apt \u2026)" },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Why Valkyria", href: "/#different" },
      { label: "Setup", href: "/#setup" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Command reference", href: "/docs#commands-reference" },
      { label: "Changelog", href: "/#changelog" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "GitHub", href: "https://github.com/Anupam2005-tech/valkyria-cli", external: true },
      { label: "X", href: "https://x.com", external: true },
      { label: "Discord", href: "https://discord.com", external: true },
    ],
  },
];
