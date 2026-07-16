# Building FORGE: a virtual chip-design platform — full guide

This guide takes you from the prototype in this repo to a real, multi-user product. It's written
in the same phased, TRL-gated spirit as the Synergy Labs vision doc: don't build the gigawatt
constellation on day one — retire risk in small, working increments.

---

## 0.1 Four questions this revision answers

**Should Phase 0 include real virtual PCB design, simulation, and testing engines?**
No. Those are the most expensive, highest-risk components in the entire platform — a real
routing/DRC engine and a physics-accurate simulator are each multi-quarter efforts on their own.
Building them before you know anyone wants the product is how EDA startups burn a year with
nothing to show a design partner. Phase 0 stays what it is in this repo: **illustrative,
read-only mockups** (schematic, tile array, PCB layout, simulation, BOM) that make the product
feel real enough to get a reaction, a design partner, or a term sheet. Section §11 spells out
exactly what's mock vs. real at each phase so this line never gets blurry as the team grows.

**Should the platform cover more than SBSP-class RF ASICs?**
Yes — this is a business-strategy improvement, not scope creep. A platform serving only
"AI-on-RF ASICs for space-based solar power" has a small, slow-moving customer list. Broadening
to the electronics that sit *around* that flagship chip — avionics, EW and comms payloads, power
conversion boards, sensor/payload electronics — mirrors the diversification logic already in the
Synergy Labs vision doc (the quantum/cryo track exists explicitly to de-risk the SSP timeline
with faster-revenue work). It also means a design partner can stay on one platform end-to-end
instead of one tool for the chip and another for the board it lives on. This starter's landing
page now reflects that broader positioning (see the "Beyond the flagship chip" section), and the
workspace has a PCB Layout mockup tab to represent it — without building a real layout engine.

**What are the real pain points in PCB/chip EDA today, and what can this platform credibly fix?**
From current industry sources (cited in the sections below):
- Legacy desktop EDA (Altium, Cadence) has a steep learning curve and per-seat licensing cost.
- Collaboration is still largely file-based — zipped Gerbers over email, manual version
  reconciliation — even though cloud-native tools have started to fix this for commercial PCB work.
- **For defense/space specifically:** ITAR/EAR-controlled technical data (schematics, Gerbers,
  netlists, simulation databases) generally can't leave U.S. jurisdiction or reach a non-U.S.
  person without a license, so on-prem and air-gapped deployment remain standard — even as cloud
  EDA grows fastest for lower-classification and commercial work. Most commercial cloud EDA tools
  aren't built around this constraint from day one.
- No mainstream EDA tool ties **TRL/certification-gate tracking** directly into the design graph
  — program status lives in a separate spreadsheet or PLM tool, disconnected from the actual
  design. That's a real, addressable gap and a genuine differentiator for this platform.
- Supply-chain/parts sourcing is generic — not aware of trusted-foundry or domestic-sourcing
  requirements that defense procurement actually cares about.

This platform can credibly address: real-time collaboration without the file-email bottleneck;
a TRL-gate workflow built into the block/tile model (§3, §9); an architecture built around U.S.
data residency and an on-prem/air-gapped deployment mode from the start rather than retrofitted
later (§7.1); and a BOM model with sourcing-status fields that can carry trusted/domestic flags
(§3, `PartRecord.sourcingStatus`). It should *not* try to out-feature Cadence/Synopsys at
transistor-level design — that's a different, much larger engineering investment (see §0.2).

## 0.2 What you're actually building

Flux.ai is EDA (electronic design automation) for **PCBs**: schematic capture, board layout,
routing, DRC, BOM, Gerber export. Your platform is EDA for **ASIC/RF system design** — a
different (harder) domain, closer to what companies like Synopsys, Cadence, or specialized
RF/phased-array tools (Ansys HFSS, Keysight ADS) do, but scoped down to what Synergy Labs
actually needs at each phase:

| Synergy Labs need | Platform surface |
|---|---|
| Define phase/amplitude/thermal control loops per ASIC | Schematic capture (block-level, not transistor-level) |
| Compose tiles from many ASICs (MCM) | Tile/array composer — hierarchical block diagrams |
| Validate before committing to silicon | Simulation views (behavioral, not full SPICE — see §6) |
| Track TRL state per block | Review/gate workflow with audit trail |
| Manage parts, packages, sourcing | BOM view tied to a parts database |
| Multiple engineers, one source of truth | Real-time collaboration + version history |

**Important scoping decision:** you are almost certainly *not* building a transistor-level
place-and-route tool (that's Cadence Virtuoso territory — decades of engineering). You're
building a **system/block-level design and program-management tool**: schematic-level control
loops, tile composition, TRL gates, BOM, and lightweight simulation. That's achievable with a
web stack and is genuinely useful — it's the layer Flux.ai occupies for PCBs, one level up.

---

## 1. Architecture overview

```
┌─────────────────────────────────────────────────────────────┐
│  Next.js app (Vercel)                                        │
│  - App Router pages: /, /workspace, /projects/[id]            │
│  - Server Actions / Route Handlers for CRUD                   │
│  - Edge middleware for auth checks                            │
└───────────────┬─────────────────────────────┬────────────────┘
                │                             │
                ▼                             ▼
┌───────────────────────────┐   ┌───────────────────────────────┐
│ Postgres (Neon / Supabase) │   │ Realtime layer (Liveblocks or  │
│  - projects, blocks, tiles │   │ Yjs + a websocket relay)       │
│  - parts, BOM, users       │   │  - live cursors, presence      │
│  - version/revision history│   │  - CRDT doc = the design graph │
└───────────────┬───────────┘   └───────────────┬───────────────┘
                │                                │
                ▼                                ▼
┌───────────────────────────┐   ┌───────────────────────────────┐
│ Object storage (S3 / R2 /  │   │ Simulation/compute workers      │
│ Supabase Storage)          │   │ (separate service — see §6)     │
│  - exports, datasheets,    │   │  - behavioral sim, DRC checks   │
│  - part footprints         │   │  - queued via a job runner      │
└───────────────────────────┘   └───────────────────────────────┘
```

Auth: Clerk or Supabase Auth (both integrate cleanly with Next.js + Vercel, handle SSO which
you'll eventually want given the defense/aerospace customer base implied by the vision doc).

---

## 2. Repo structure (monorepo-ready from day one)

Even if you start single-app, structure it so a simulation worker or a design-file-parser
service can be split out later without a rewrite.

```
forge-platform/
├── apps/
│   └── web/                 # this Next.js app
├── packages/
│   ├── design-schema/       # shared TypeScript types: Block, Tile, Net, Project
│   ├── ui/                  # shared design-system components (Eyebrow, panels, etc.)
│   └── sim-kernel/          # pure-TS behavioral simulation functions (no I/O)
├── services/
│   └── sim-worker/          # background job runner, if/when sims get heavy (§6)
├── .github/workflows/       # CI
├── turbo.json                # if using Turborepo
└── package.json
```

For the MVP, you can keep everything inside `apps/web` (as this starter does) and only split
into a monorepo once you have a second deployable unit (e.g., a real simulation worker).
Don't build the monorepo scaffolding before you need it — that's over-engineering for phase 0.

---

## 3. Data model (the core abstraction)

Everything in the product is a **design graph**: projects contain blocks, blocks have ports,
ports connect via nets, blocks can be grouped into tiles, tiles into arrays.

```ts
// packages/design-schema/index.ts
type TRLState = "concept" | "lab_demo" | "tile_validated" | "space_qualified" | "production";

interface Project {
  id: string;
  name: string;
  orgId: string;
  currentRevision: number;
}

interface Block {
  id: string;
  projectId: string;
  kind: "phase_control" | "amplitude_control" | "power_amp" | "thermal_sense" | "custom";
  label: string;
  params: Record<string, number | string>;
  trlState: TRLState;
  position: { x: number; y: number };
}

interface Port {
  id: string;
  blockId: string;
  name: string;
  direction: "in" | "out" | "bidir";
}

interface Net {
  id: string;
  projectId: string;
  fromPort: string;
  toPort: string;
}

interface Tile {
  id: string;
  projectId: string;
  blockIds: string[];
  row: number;
  col: number;
}

interface PartRecord {
  id: string;
  mpn: string;           // manufacturer part number
  description: string;
  package: string;
  sourcingStatus: "sourced" | "alt_available" | "review";
}

interface BomLine {
  projectId: string;
  partId: string;
  refDesignator: string;
  quantity: number;
}
```

Model this in Postgres with Prisma (or Drizzle). Recommended tables mirror the interfaces above
1:1, plus a `revisions` table storing immutable snapshots (JSON of the graph) so you get version
history "for free" without building an operational-transform system for the DB layer — you only
need real-time CRDTs for *live co-editing*, not for the source of truth (see §5).

---

## 4. The canvas: how to actually render schematics

This is the highest-risk technical decision. Options, ranked for your use case:

1. **Custom SVG (what this starter uses)** — full control, matches the crisp technical aesthetic,
   no library lock-in. Fine up to a few hundred nodes. This is what `SchematicCanvas.tsx` and
   `TileArray.tsx` demonstrate. **Recommended to start.**
2. **React Flow (`@xyflow/react`)** — purpose-built for node/edge diagrams, handles pan/zoom,
   drag-to-connect, minimap, out of the box. Once you need users to *build* schematics (not just
   view them), migrate to this — it will save weeks versus hand-rolling drag/connect/hit-testing.
3. **Konva / Fabric (canvas-based)** — better raw performance at thousands of elements, worse
   accessibility and harder hit-testing for "click a wire" interactions. Only reach for this if
   React Flow's SVG rendering becomes a measured bottleneck (large tile arrays, 1000+ elements).

**Recommended path:** ship the read-only/demo experience with hand-rolled SVG (fast to build,
looks intentional). When you build the *editable* schematic capture tool (letting engineers drag
blocks and draw nets), adopt React Flow — don't hand-roll drag-and-drop connection logic.

For the **tile array** (the phased-array grid), a plain CSS/SVG grid — as in `TileArray.tsx` —
scales fine to tens of thousands of cells if you virtualize rendering (only render tiles in the
viewport) once arrays get large. Use `react-window` or a manual viewport-culling calculation for
the gigawatt-constellation scale.

---

## 5. Real-time collaboration

Two layers, don't conflate them:

- **Source of truth**: Postgres. Every save is a real write; revisions are immutable snapshots.
- **Live co-editing**: a CRDT layer (Yjs) synced over websockets, so two engineers see each
  other's cursor and edits before they're committed. **Liveblocks** is the fastest path if you
  don't want to run your own websocket infrastructure — it has a Next.js/Vercel-friendly SDK and
  handles presence, cursors, and Yjs storage for you. Self-hosting Yjs with a `y-websocket` relay
  is the alternative if you need to keep all data in your own infrastructure (likely, given the
  defense/aerospace customer base — plan for this from the start rather than migrating later).

Debounce CRDT state into a Postgres write every N seconds or on explicit "save revision."

---

## 6. Simulation (the part that isn't just CRUD + a canvas)

Don't attempt full SPICE-accuracy RF simulation in a browser tab for the MVP. Three tiers, build
in this order:

1. **Behavioral/mock simulation (what this starter has)** — precomputed or simple math-based
   waveforms that visualize *what a real sim would show* (phase error, thermal drift). Good
   enough for demos and UX validation. Zero backend needed.
2. **Lightweight numeric simulation in a Web Worker** — real math (e.g., a coupled-oscillator
   model for phase coherence across tiles), running client-side in a worker so it doesn't block
   the UI. Libraries: `mathjs` for the numerics. This gets you genuinely useful "will this array
   stay phase-coherent under thermal drift" answers without a backend.
3. **Real SPICE-class simulation as a backend service** — once you need actual circuit-level
   accuracy, this is a separate compute service (not something Vercel's serverless functions are
   built for — sims can run long and need real CPU). Run `ngspice` (open source) or a commercial
   RF simulator via a job queue: user submits a run, a worker (Fly.io, Render, or a dedicated VM/
   AWS Batch job) executes it, writes results to object storage, and the frontend polls/subscribes
   for completion. This is a distinct phase — don't block your MVP on it.

---

## 7. Auth, orgs, and permissions

- Use **Clerk** (fastest to integrate with Next.js + Vercel, handles organizations/teams out of
  the box) or **Supabase Auth** (if you're already on Supabase for Postgres + storage, one less
  vendor).
- Model permissions at the **project** level minimum: viewer / editor / admin. Given the defense/
  aerospace angle in the source vision doc, plan early for **SSO (SAML/OIDC)** and audit logging
  — these are usually gating requirements for that customer base, not nice-to-haves added later.
- Don't build your own auth. This is the single most common wasted-months mistake in early-stage
  SaaS builds.

### 7.1 Data residency & ITAR-aware deployment

This is the difference between a platform defense customers can actually adopt and one they
can only pilot with unclassified, non-export-controlled work:

- **Region-pin everything by default.** Database (Neon/Supabase have US regions), object storage
  (S3 `us-*` buckets, no cross-region replication unless explicitly configured), and any
  simulation workers (§6) all stay in U.S. regions. Don't rely on a cloud provider's default —
  set it explicitly and document it, because a customer's compliance team will ask.
- **Per-project export/sharing flags.** Model a boolean-ish field on `Project` (e.g.
  `exportControlled: boolean`, `allowedNationalities: string[]`) and gate invite/share actions on
  it at the application layer, not just as a policy document. A non-U.S.-person account should
  be blocked from being added to an ITAR-flagged project by the software, not by a process.
- **On-prem / air-gapped mode is a real deployment target, not a stretch goal.** Structure the
  app so it can run fully disconnected: containerize the Next.js app + Postgres + object storage
  with Docker Compose (or a small Kubernetes manifest) so a customer's classified-network team
  can stand up an instance with no external calls. Vercel hosting is for your cloud tier and your
  own marketing/demo site — the air-gapped tier is a separate, self-hosted deployment path. Plan
  the architecture (§1, §3) to not assume internet access anywhere in the core app.
- **Audit everything.** An `audit_log` table (actor, action, entity, timestamp, IP) covering
  edits, exports, and permission changes is table stakes for a CMMC/ITAR review — build it as
  part of the Phase 1 backend (§9), not bolted on later.
- This is a real build-cost tradeoff: an air-gapped story is more engineering work upfront (no
  assuming a hosted database or third-party auth provider is reachable) in exchange for being
  able to sell into the customer base your own vision doc targets. Decide deliberately whether
  Phase 1 targets cloud-only first (faster) with air-gapped as a Phase 4 add-on, or designs for
  both from day one (slower now, no rework later) — either is defensible, but make the call
  explicitly rather than discovering the gap during a customer security review.

---

## 8. GitHub + Vercel: step-by-step

### 8.1 Push this repo to GitHub
```bash
cd forge-platform
git init
git add -A
git commit -m "Initial commit: FORGE platform starter"

# Option A — GitHub CLI (recommended)
gh auth login
gh repo create forge-platform --private --source=. --remote=origin --push

# Option B — manual
# 1. Create an empty repo at github.com/new (no README/gitignore, this repo has them)
# 2. git remote add origin https://github.com/<you>/forge-platform.git
# 3. git branch -M main
# 4. git push -u origin main
```

### 8.2 Connect Vercel
1. Go to https://vercel.com/new and sign in with GitHub.
2. Import the `forge-platform` repository.
3. Framework preset: Vercel auto-detects **Next.js** — no config changes needed for this starter.
4. Root directory: leave as `.` (or `apps/web` if/when you move to the monorepo layout in §2).
5. Click **Deploy**. First deploy takes ~1–2 minutes.

### 8.3 Environment variables (add as you add each service)
In Vercel → Project → Settings → Environment Variables, add (Production + Preview):

| Variable | Source |
|---|---|
| `DATABASE_URL` | Neon or Supabase Postgres connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk dashboard (if using Clerk) |
| `LIVEBLOCKS_SECRET_KEY` | Liveblocks dashboard (if using Liveblocks) |
| `S3_BUCKET` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | AWS/R2/Supabase Storage |

Never commit secrets — use `.env.local` locally (already gitignored by create-next-app) and the
Vercel dashboard for deployed environments.

### 8.4 Branch workflow
- `main` → auto-deploys to production.
- Every PR branch → Vercel creates a **preview deployment** automatically with its own URL. Use
  this to review UI changes before merging — critical once you have more than one engineer.
- Protect `main` in GitHub repo settings (Settings → Branches → require PR review before merge).

### 8.5 CI (GitHub Actions)
Add `.github/workflows/ci.yml`:
```yaml
name: CI
on: [pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```
This catches type errors and build failures before Vercel does, and before a teammate reviews
the PR.

### 8.6 Custom domain
Vercel → Project → Settings → Domains → add your domain, follow the DNS instructions (usually a
CNAME to `cname.vercel-dns.com` or an A record they provide). SSL is automatic.

---

## 9. Phased roadmap (mirroring the Synergy Labs TRL-gate philosophy)

| Phase | Scope | "Done" looks like |
|---|---|---|
| **Phase 0** | This starter: static/mock UI across chip *and* board views (schematic, tile array, PCB layout, simulation, BOM), no backend | Stakeholders across a chip program *and* a board program can each click through and believe in the product |
| **Phase 1** | Real project CRUD, Postgres, auth, single-user editing, `audit_log` table from day one (§7.1) | An engineer can create a project, add blocks, save, reload — with every action already logged |
| **Phase 2** | Real-time multi-user editing (Yjs/Liveblocks), revision history | Two engineers co-edit a schematic live, can roll back |
| **Phase 3** | Behavioral simulation in-browser, BOM tied to a real parts DB with sourcing-status flags | Simulation view shows real computed data; BOM can flag trusted/domestic sourcing |
| **Phase 4** | SSO, org/role permissions, region-pinned infra, on-prem/air-gapped deployment path (§7.1) | Enterprise-ready; passes a security review from a defense customer |
| **Phase 5** | Export pipeline (netlist/GDSII-adjacent formats, Gerber-equivalent for board views), integrations | Designs leave the platform in a form fab/EE teams can use downstream |

Ship Phase 1 before touching Phase 2. Real-time collaboration is expensive to build and easy to
over-invest in before you know if single-player mode is even useful to your first users. Note
that **simulation, real routing, and export are all Phase 3+** — deliberately excluded from
Phase 0 for the reasons in §0.1.

---

## 10. Business scope: chip flagship + broader portfolio, broader markets

Keep the RF power ASIC as the flagship story — it's the most technically distinctive thing
Synergy Labs does, and it should stay the headline. But scope the *platform* (as distinct from
the *product line*) two ways at once:

- **Adjacent product breadth**: the electronics that surround the flagship chip (avionics, EW/
  comms payloads, power/compute electronics) — covered in the original version of this section.
- **Market breadth**: the customer base isn't only space-based-solar-power and quantum programs.
  The same block/tile/BOM/TRL-gate model applies to any high-consequence hardware program —
  defense primes, and high-tech companies building safety- or mission-critical systems more
  broadly (aerospace, advanced comms, industrial/critical infrastructure). Defense and space stay
  the anchor vertical (it's where the compliance requirements in §7.1 matter most and where the
  differentiation is sharpest), but nothing in the architecture should assume "space-based solar
  power" is the only buyer. Landing-page copy and the `PORTFOLIO`/`PILLARS` content in `app/
  page.tsx` reflect this — update the language there first when you validate a new vertical,
  before touching any underlying data model.

Two concrete reasons this is the right call, not scope creep:

1. **Revenue timing.** The flagship chip has a long TRL runway. Adjacent boards and adjacent
   markets have shorter sales and design cycles and can generate platform revenue and usage data
   years before the flagship chip reaches TRL 6+.
2. **Market size.** "Tooling for SBSP RF ASIC teams" is a handful of customers. "Design tooling
   for high-consequence hardware programs, anchored in defense and space, with a flagship module
   for RF power ASICs" is a real, addressable market.

Practically: the block/tile/BOM data model in §3 already generalizes (a `Block` `kind` is just a
string enum). The PCB Layout mockup view (`PcbLayoutView.tsx`) and the AI copilot panel
(`CopilotPanel.tsx`, §6.1) are both visual proof-of-concept for that broader scope — still mocks,
not real engines or a real model call, per §0.1.

---

## 6.1 The AI design copilot — what it should actually be, not just a chatbot

You referenced Flux.ai, which has an AI assistant; the differentiated version of this for FORGE
is a copilot that's **grounded in the design graph**, not a general-purpose chat window bolted on
the side. Concretely, that means:

- **It answers from your data, not from general knowledge.** "Check thermal margin on tile row 3"
  should run a real query against the `Tile`/`Block` params in Postgres (§3), not send a prompt
  to a model and hope it free-associates the right numbers. Retrieval-augmented, not open-ended.
- **It can act, with confirmation, not just describe.** "Flag this part as unsourced" or "promote
  this block to TRL 5" are real mutations the copilot can propose, that a human approves — this is
  where it goes further than Flux.ai's assistant, which is mostly explanatory/generative rather
  than tied into a program-management data model like TRL gates.
- **Build it in this order:**
  1. *(This repo, Phase 0)* — a mock panel with canned responses, to test whether the interaction
     pattern (suggested prompts, grounded-sounding answers) resonates before you spend on a real
     model integration. This is `CopilotPanel.tsx`.
  2. *(Phase 2–3)* — real retrieval: a small set of hand-written functions that query the design
     graph (get tile thermal state, get unsourced BOM lines, get fault history for a block) that
     an LLM calls as tools, with the LLM restricted to synthesizing an answer from tool output —
     not answering from its own training data about RF engineering, which risks being subtly
     wrong on your specific design.
  3. *(Phase 4+)* — action-taking with an approval step, once you trust the retrieval layer and
     have the audit-log infrastructure from §7.1 to record what the copilot proposed vs. what a
     human actually approved.
- Don't skip straight to "wire up an LLM API with the whole design graph in context" — it's slower
  to build well than the tool-calling approach above, and more prone to confidently wrong answers
  on the exact numbers (thermal margins, sourcing status) that matter most in this domain.

---

## 11. What this starter gives you vs. what's still ahead

**Already built (this repo):**
- Visual design system blending IBM Carbon's structured, professional grid and typography with
  a Palantir Gotham/Ontology-style dark data surface — tokens in `app/globals.css`, an IBM-blue
  leaning primary accent (`--signal`) alongside a Palantir-style cyan secondary (`--signal-soft`)
- Landing page with a live tile-array visualization, an **Ontology-style relationship graph**
  (`OntologyGraph.tsx`) connecting programs → chips → boards → suppliers → TRL gates, a
  broader-portfolio section, and a compliance/deployment section
- Workspace shell: top bar, side nav, schematic / tile array / PCB layout / simulation / BOM
  views, an inspector panel, and a mock **AI design copilot panel** (`CopilotPanel.tsx`, §6.1)
- Deployable to Vercel with zero configuration

**Not yet built (see phases above):**
- Any backend/database — everything is mock/local state
- Auth and multi-tenancy
- Editable schematics or layout (current views are read-only/illustrative — see §0.1 for why)
- Real simulation
- A real AI copilot backend (retrieval over the design graph, §6.1) — the panel is mock responses
- Export/import pipelines
- The on-prem/air-gapped deployment path (§7.1) — architecture is planned for it, not built yet

Treat this repo as your Phase 0: the thing you show a design partner or investor — across the
flagship chip story, the broader board portfolio, and the AI copilot interaction pattern — to
validate direction before spending months on the backend.
