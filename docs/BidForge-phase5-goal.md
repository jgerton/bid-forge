# BidForge — Phase 5: Convex Migration + Vercel Deploy + Landing Page

> **Append this to BidForge-PROJECT-GOAL.md** or use standalone.
> This phase migrates from Express/SQLite to full Convex + Vercel deployment.

---

## 🎯 PHASE 5 GOAL

Migrate BidForge from local Express/SQLite to production Convex + Vercel. Add a landing page. Ship a live URL that contractors can visit.

**Definition of Done:**
- [ ] All data stored in Convex (bids, api_call_logs)
- [ ] All API logic runs as Convex functions (queries, mutations, actions)
- [ ] AI adapter calls happen in Convex actions
- [ ] PDF generation works in Convex action, stored in Convex file storage
- [ ] Frontend deployed to Vercel, talks to Convex directly (no Express)
- [ ] Landing page at `/` with value prop, email capture, beta access
- [ ] App at `/app` behind simple access gate
- [ ] All tests pass (adapted for Convex)
- [ ] Live URL works end-to-end: form → AI bid → edit → PDF download

---

## 🏗️ NEW ARCHITECTURE

```
┌─────────────────────────────────────────┐
│  Vercel (Static Hosting)                │
│  ┌─────────────────────────────────────┐│
│  │  React + Vite                       ││
│  │  / → Landing page                   ││
│  │  /app → Bid generator (gated)       ││
│  │  Uses Convex React client           ││
│  └──────────┬──────────────────────────┘│
└─────────────┼───────────────────────────┘
              │ Convex React hooks
┌─────────────▼───────────────────────────┐
│  Convex (Backend-as-a-Service)          │
│                                         │
│  Queries:                               │
│    getBid(id) → BidDocument             │
│    listBids() → BidDocument[]           │
│    getModels() → ModelInfo[]            │
│    getApiCallLogs(bidId?) → LogEntry[]  │
│                                         │
│  Mutations:                             │
│    updateBid(id, changes)               │
│                                         │
│  Actions (external calls allowed):      │
│    generateBid(input) → creates bid     │
│      → calls AI provider API            │
│      → stores bid via mutation          │
│      → logs API call via mutation       │
│    generatePdf(bidId) → file URL        │
│      → reads bid, generates PDF         │
│      → stores in Convex file storage    │
│      → returns download URL             │
│                                         │
│  Tables:                                │
│    bids { ... BidDocument fields }      │
│    apiCallLogs { model, tokens, cost }  │
│                                         │
│  File Storage:                          │
│    Generated PDFs                       │
└─────────────────────────────────────────┘
```

---

## 📋 PHASE 5 TASK PLAN

### Phase 5A: Convex Setup & Schema (Foundation)

| # | Task | Status | Tests |
|---|------|--------|-------|
| 5.1 | Init Convex in project: `npx convex init`. Create `convex/` dir. Add `convex.json`. Configure Convex client in frontend. | ⬜ TODO | Convex dev server starts |
| 5.2 | Define Convex schema in `convex/schema.ts` — `bids` table + `apiCallLogs` table. Match existing TypeScript types. Add indexes on `bids.createdAt` and `apiCallLogs.bidId`. | ⬜ TODO | Schema validates |
| 5.3 | Create Convex queries: `getBid(id)`, `listBids()`, `getModels()`, `getApiCallLogs(bidId?)` in `convex/bids.ts` and `convex/apiCallLogs.ts`. | ⬜ TODO | Query tests |
| 5.4 | Create Convex mutation: `updateBid(id, changes)` for editing line items and terms. | ⬜ TODO | Mutation test |

**Phase 5A Gate:** Convex schema deployed, queries and mutations work against Convex dev backend.

### Phase 5B: AI + PDF Actions (Business Logic)

| # | Task | Status | Tests |
|---|------|--------|-------|
| 5.5 | Create `convex/generateBid.ts` action — takes bid input, selects AI adapter, calls provider API, parses response, stores bid via internal mutation, logs API call. Preserve existing prompt template and Alaska cost data. | ⬜ TODO | Action test (mocked provider) |
| 5.6 | Create `convex/generatePdf.ts` action — reads bid from DB, generates PDF with pdfkit, stores in Convex file storage, returns download URL. | ⬜ TODO | PDF action test |
| 5.7 | Wire environment variables: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `MODEL_PROVIDER` as Convex environment variables via `npx convex env set`. | ⬜ TODO | Env vars accessible in actions |
| 5.8 | Port error handling + retry logic from Express adapters into Convex actions. Rate limit classification, exponential backoff, timeout handling. | ⬜ TODO | Error handling tests |

**Phase 5B Gate:** `generateBid` action creates a bid with mock adapter. `generatePdf` action returns a valid file URL. Error handling works.

### Phase 5C: Frontend Migration (React → Convex Client)

| # | Task | Status | Tests |
|---|------|--------|-------|
| 5.9 | Replace `api.ts` fetch calls with Convex React hooks (`useQuery`, `useMutation`, `useAction`). Remove Vite proxy config. | ⬜ TODO | Component tests pass with Convex mocks |
| 5.10 | Update BidForm to call `generateBid` action. Update loading/error states for Convex action pattern. | ⬜ TODO | Form submission test |
| 5.11 | Update BidPreview to use `useQuery(getBid, { id })`. Real-time updates when bid is edited. | ⬜ TODO | Preview render test |
| 5.12 | Update BidHistory to use `useQuery(listBids)`. Real-time list updates. | ⬜ TODO | History list test |
| 5.13 | Update PDF download to call `generatePdf` action and open returned URL. | ⬜ TODO | PDF download test |
| 5.14 | Update ModelSelector to use `useQuery(getModels)`. | ⬜ TODO | Selector test |

**Phase 5C Gate:** Full app works against Convex dev backend. No Express dependency. All component tests pass.

### Phase 5D: Landing Page + Access Gate

| # | Task | Status | Tests |
|---|------|--------|-------|
| 5.15 | Add React Router: `/` renders LandingPage, `/app` renders the bid generator app. | ⬜ TODO | Route test |
| 5.16 | Build LandingPage component — hero section, value prop, how it works, email capture form (stores in Convex `waitlist` table), beta access code entry. Professional styling matching existing navy/rust theme. | ⬜ TODO | Render + email submit test |
| 5.17 | Add simple access gate on `/app` — checks for valid beta access code (stored in Convex `accessCodes` table). No full auth yet, just code-based access. Store code in localStorage after validation. | ⬜ TODO | Gate blocks without code, allows with valid code |
| 5.18 | Add Convex tables: `waitlist { email, createdAt }` and `accessCodes { code, label, usedCount, createdAt }`. Add mutation to validate code and query to submit email. | ⬜ TODO | Schema + query tests |

**Phase 5D Gate:** Landing page renders at `/`. Email capture works. Beta code grants access to `/app`. Unauthorized users see landing page only.

### Phase 5E: Deploy + Cleanup

| # | Task | Status | Tests |
|---|------|--------|-------|
| 5.19 | Deploy Convex backend to production: `npx convex deploy`. Set production env vars. | ⬜ TODO | Production backend responds |
| 5.20 | Deploy frontend to Vercel: configure build settings, set `VITE_CONVEX_URL` env var for production Convex URL. | ⬜ TODO | Vercel deployment succeeds |
| 5.21 | Seed 5 beta access codes in Convex production for contractor interviews. | ⬜ TODO | Codes work on production |
| 5.22 | Remove Express server directory (or move to `_archive/`). Update CLAUDE.md and project docs. Clean up unused dependencies. | ⬜ TODO | No Express references in active code |
| 5.23 | End-to-end production smoke test — visit live URL, enter beta code, generate bid, edit, download PDF. | ⬜ TODO | Full flow works on live URL |

**Phase 5E Gate:** Live URL works. A contractor can visit, enter a beta code, generate a bid, edit it, and download a PDF. Express is gone.

---

## 📁 NEW PROJECT STRUCTURE

```
bidforge/
├── CLAUDE.md
├── docs/
│   ├── BidForge-PROJECT-GOAL.md
│   └── prompt-template.md
├── convex/
│   ├── _generated/              ← Auto-generated by Convex
│   ├── schema.ts                ← Table definitions
│   ├── bids.ts                  ← getBid, listBids, updateBid queries/mutations
│   ├── generateBid.ts           ← AI bid generation action
│   ├── generatePdf.ts           ← PDF generation action
│   ├── apiCallLogs.ts           ← Logging queries
│   ├── waitlist.ts              ← Email capture mutation
│   ├── accessCodes.ts           ← Beta code validation
│   └── models.ts                ← getModels query
├── src/                         ← React frontend (single dir, no more client/)
│   ├── main.tsx
│   ├── App.tsx                  ← React Router setup
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   └── AppPage.tsx          ← Bid generator (gated)
│   ├── components/
│   │   ├── BidForm.tsx
│   │   ├── BidPreview.tsx
│   │   ├── BidHistory.tsx
│   │   ├── ModelSelector.tsx
│   │   ├── LoadingState.tsx
│   │   ├── AccessGate.tsx       ← Beta code entry
│   │   └── EmailCapture.tsx     ← Waitlist signup
│   └── styles/
│       └── global.css
├── tests/                       ← All tests in one place
│   ├── convex/                  ← Convex function tests
│   └── components/              ← React component tests
├── package.json
├── tsconfig.json
├── vite.config.ts
├── convex.json
├── vercel.json                  ← Vercel config (rewrites /app/* to index.html)
└── _archive/                    ← Old Express server (preserved, not deployed)
    └── server/
```

---

## 🔑 ENVIRONMENT VARIABLES

### Convex (set via `npx convex env set`)
```
ANTHROPIC_API_KEY=sk-ant-xxx
OPENAI_API_KEY=sk-xxx
MODEL_PROVIDER=anthropic
DEFAULT_LOCATION=Anchorage, AK
```

### Vercel (set in Vercel dashboard or CLI)
```
VITE_CONVEX_URL=https://your-project.convex.cloud
```

### Local Dev
```
# .env.local (auto-created by `npx convex dev`)
VITE_CONVEX_URL=http://localhost:...  # Convex dev server
```

---

## ⚠️ MIGRATION NOTES

### pdfkit in Convex Actions
- Convex Node.js actions support npm packages including pdfkit
- Generate PDF as Buffer, then store via `ctx.storage.store(blob)`
- Return the storage URL via `ctx.storage.getUrl(storageId)`
- The URL is publicly accessible (Convex file storage URLs are signed)

### Adapter Pattern in Convex
- The model-agnostic adapter pattern moves into `generateBid.ts`
- Select adapter based on `MODEL_PROVIDER` env var (accessed via `process.env` in actions)
- Mock adapter still available for testing and demos without API keys
- API call logging happens in the same action via `ctx.runMutation`

### Testing Strategy
- Convex functions can be tested with `convex-test` package
- Component tests mock Convex hooks with `@testing-library/react` + custom providers
- E2E smoke test runs against Convex dev backend

### What Gets Deleted
- `server/` directory → moved to `_archive/server/`
- `client/` directory → contents moved to root `src/`
- Vite proxy config → removed (frontend talks directly to Convex)
- SQLite database file → data migrated or regenerated
- Express dependencies → removed from package.json

---

## 📊 PROGRESS LOG

```
--- PHASE 5 LOG START ---

(no entries yet)

--- PHASE 5 LOG END ---
```