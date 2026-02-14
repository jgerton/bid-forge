# BidForge — Claude Code Instructions

## Project Overview
BidForge is an AI-powered bid/proposal generator for residential contractors in Southcentral Alaska. Read `docs/BidForge-PROJECT-GOAL.md` for the full plan.

## Development Loop Protocol
1. Read `docs/BidForge-PROJECT-GOAL.md` — it's the single source of truth
2. Find the first ⬜ TODO task in the current phase
3. Implement it
4. Write tests
5. Run the FULL test suite (not just the new test)
6. Log results to the Progress Log section
7. Update task status: ✅ DONE, ❌ FAIL, or 🔄 PARTIAL
8. Move to the next task

## Package Manager Preferences
- **JavaScript/TypeScript: Use `bun`** — not npm, not yarn, not pnpm.
  - `bun install` instead of `npm install`
  - `bun run dev` instead of `npm run dev`
  - `bunx vitest run` instead of `npx vitest run`
  - `bun add <package>` instead of `npm install <package>`
  - `bun add -d <package>` for dev dependencies
  - Use `bun.lock` not `package-lock.json`
- **Python (if needed): Use `uv`** — not pip, not poetry, not conda.
  - `uv pip install` instead of `pip install`
  - `uv venv` instead of `python -m venv`

## CLI Tools Available
Claude Code has access to these CLI tools — use them directly when relevant:
- **`gh`** — GitHub CLI (repos, issues, PRs, releases)
- **`npx convex`** — Convex CLI (database, functions, deployment)
- **`vercel`** — Vercel CLI (deployment, env vars, domains)
- **`bun`** — package manager and runtime
- **`git`** — version control

## Production Preferences
For MVP/dev we use SQLite (zero config, fast iteration). When moving to production:
- **Database: Convex** — not Supabase, not Firebase, not Postgres. Convex is the preferred backend-as-a-service.
- **Hosting: Vercel** — for frontend deployment.
- **Migration path:** SQLite → Convex. Design the data layer with this migration in mind. Keep DB access behind a clean interface so swapping storage is straightforward.

## Critical Rules
- **Ports:** Frontend=5050, Backend=5051. NEVER use default ports.
- **TypeScript strict mode.** No `any` unless documented.
- **Run all tests after every change.** Not just the new one.
- **Log every action** in the Progress Log at the bottom of the goal doc.
- **If stuck after 2 attempts,** mark with 🚧 and move to the next task.
- **No hardcoded API keys.** Use .env.
- **Conventional commits:** feat:, fix:, test:, refactor:
- **Use bun for all JS/TS operations.** See Package Manager Preferences above.

## Test Commands
```bash
# Backend
cd server && bunx vitest run

# Frontend
cd client && bunx vitest run

# Both
cd server && bunx vitest run && cd ../client && bunx vitest run
```

## Project Structure
```
bidforge/
├── CLAUDE.md              ← you are here
├── docs/
│   ├── BidForge-PROJECT-GOAL.md
│   └── prompt-template.md
├── server/                ← Express + TypeScript (port 5051)
│   ├── src/
│   │   ├── index.ts
│   │   ├── types.ts
│   │   ├── db.ts
│   │   ├── routes/bids.ts
│   │   ├── adapters/     ← AI model adapters (mock, anthropic, openai)
│   │   ├── prompts/      ← bid generation prompt template
│   │   └── pdf/          ← PDF generation
│   └── tests/
├── client/                ← React + Vite + TypeScript (port 5050)
│   ├── src/
│   │   ├── components/
│   │   └── api.ts
│   └── tests/
└── .env.example
```

## AI Adapter Pattern
The backend uses an adapter interface for AI model calls. `MODEL_PROVIDER` env var selects:
- `mock` — returns hardcoded bid (Phase 1, no API keys needed)
- `anthropic` — uses Claude API
- `openai` — uses OpenAI API

## Domain Context
This generates residential construction bids for Alaska contractors. See `docs/prompt-template.md` for Alaska-specific pricing data, labor rates, and bid structure. Bids must reflect Alaska costs (15-30% above Lower 48).