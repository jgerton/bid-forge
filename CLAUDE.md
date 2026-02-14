# BidForge — Claude Code Instructions

## Project Overview
BidForge is an AI-powered bid/proposal generator for residential contractors in Southcentral Alaska.

**Current Phase: Phase 5 — Convex Migration + Vercel Deploy**
- Read `docs/BidForge-PHASE5-GOAL.md` for the active task plan
- Read `docs/BidForge-PROJECT-GOAL.md` for original architecture context
- Phases 1-4 are complete (109 tests, Express/SQLite MVP working)
- Phase 5 migrates to full Convex + Vercel with landing page

## Development Loop Protocol
1. Read `docs/BidForge-PHASE5-GOAL.md` — it's the active source of truth
2. Find the first ⬜ TODO task in the current sub-phase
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
- **Exception: Convex CLI** — use `npx convex` (Convex docs recommend npx)

## CLI Tools Available
Claude Code has access to these CLI tools — use them directly when relevant:
- **`gh`** — GitHub CLI (repos, issues, PRs, releases)
- **`npx convex`** — Convex CLI (schema push, env vars, deploy)
- **`vercel`** — Vercel CLI (deployment, env vars, domains)
- **`bun`** — package manager and runtime
- **`git`** — version control

## Runtime Context
- This project runs with `--dangerously-skip-permissions` enabled during autonomous loops.
- **Commit after each completed task** using conventional commits: `feat:`, `fix:`, `test:`, `refactor:`.
- Use `git add -A && git commit -m "type: description"` — do not prompt for confirmation.
- The developer may be AFK during Ralph loop execution. Do not wait for human input — make decisions and log them.

## Critical Rules
- **TypeScript strict mode.** No `any` unless documented.
- **Run all tests after every change.** Not just the new one.
- **Log every action** in the Progress Log at the bottom of the Phase 5 goal doc.
- **If stuck after 2 attempts,** mark with 🚧 and move to the next task.
- **No hardcoded API keys.** Use Convex env vars (`npx convex env set`) for backend, `.env.local` for frontend.
- **Conventional commits:** feat:, fix:, test:, refactor:
- **Use bun for all JS/TS operations** except Convex CLI (use npx convex).

## Test Commands
```bash
# All tests (after migration, single test dir)
bunx vitest run

# Convex dev server
npx convex dev

# Frontend dev server
bun run dev
```

## Project Structure (Phase 5 Target)
```
bidforge/
├── CLAUDE.md                    ← you are here
├── docs/
│   ├── BidForge-PROJECT-GOAL.md ← original plan (Phases 1-4 complete)
│   ├── BidForge-PHASE5-GOAL.md  ← active task plan
│   └── prompt-template.md       ← AI prompt + Alaska cost data
├── convex/
│   ├── schema.ts                ← bids, apiCallLogs, waitlist, accessCodes
│   ├── bids.ts                  ← queries + mutations
│   ├── generateBid.ts           ← AI bid generation action
│   ├── generatePdf.ts           ← PDF generation action
│   ├── apiCallLogs.ts           ← logging queries
│   ├── waitlist.ts              ← email capture
│   ├── accessCodes.ts           ← beta code validation
│   └── models.ts                ← getModels query
├── src/
│   ├── App.tsx                  ← React Router (/ and /app)
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   └── AppPage.tsx
│   ├── components/              ← BidForm, BidPreview, BidHistory, etc.
│   └── styles/
├── tests/
├── _archive/server/             ← Old Express server (preserved)
└── vercel.json
```

## Convex Patterns
- **Queries** (read data): `export const getBid = query({ ... })`
- **Mutations** (write data): `export const updateBid = mutation({ ... })`
- **Actions** (external calls): `export const generateBid = action({ ... })`
- Actions can call mutations via `ctx.runMutation(internal.bids.storeBid, { ... })`
- Actions can access env vars via `process.env.ANTHROPIC_API_KEY`
- File storage: `ctx.storage.store(blob)` → `ctx.storage.getUrl(storageId)`

## AI Adapter Pattern
Preserved from Phases 1-4. MODEL_PROVIDER env var selects provider:
- `mock` — returns hardcoded bid (no API keys needed)
- `anthropic` — uses Claude API
- `openai` — uses OpenAI API
Now implemented inside `convex/generateBid.ts` action instead of Express adapters.

## Domain Context
This generates residential construction bids for Alaska contractors. See `docs/prompt-template.md` for Alaska-specific pricing data, labor rates, and bid structure. Bids must reflect Alaska costs (15-30% above Lower 48).