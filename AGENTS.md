# AGENTS.md — OnlyFins

Agent context for the OnlyFins project. Read this fully before doing any work. The owner (Gabe) is a **relative beginner using this project to learn and build his resume** — every recommendation, new technology, or non-obvious decision must be explained: *what it is, why it was chosen, and what the alternative was.* Never just do something clever silently.

> **THE PLAN IS THE FOUNDATION.** All work follows the 13-week plan in **`docs/plan/`** (adopted 2026-07-06). Start every session by opening the current week's file (`docs/plan/month-N/week-NN-*.md`) and working its checkbox sessions. Gabe opens with *"Week N of the plan, session M, I have 2 hours"* — hold the session to that week's goals, quiz him with the week's checkpoint questions at week's end, and refuse scope creep (new ideas go to `docs/IDEAS.md`). If reality and the plan disagree, update the plan file and log why in `docs/DECISIONS.md` — never drift silently. `docs/plan/README.md` has the rules, budget, and cut list; `docs/plan/00-repo-and-stack.md` is the teaching companion to this file.

---

## 1. What OnlyFins Is

A mobile app for anglers built around Pokemon's "Gotta Catch 'em All!" loop, applied to real-world fish. The core object is the **Fishdex**: a compendium of species where each entry starts as a blacked-out silhouette (unknown) and becomes a full-color entry once the user catches that species. The dopamine loop is completion: catch new species → fill the dex.

Working title "OnlyFins" is a joke placeholder. Don't hardcode the name anywhere painful to change (single constant, e.g. `APP_NAME`).

### Feature roadmap (in priority order)

1. **Fishdex / Compendium tab** — grid of Michigan species, silhouette vs. full color, progress stats ("42/120 caught"). THE core feature.
2. **Catch logging** — photo is the ONLY hard requirement. User selects species manually. Fields: photo, species, nickname, length, weight, body of water, gear used (loadout or individual items), notes.
3. **Collections tab** — chronological/filterable view of the user's catches (their trophy case).
4. **Backpack tab** — named gear "loadouts": presets of rod, reel, line, lure(s). A catch can reference a loadout or individual gear items.
5. **Later:** AI species suggestion from photo (suggests only, never auto-assigns), weather/GPS/time auto-capture via device APIs, other states beyond Michigan, social tab. Architect so these slot in without rewrites (e.g. nullable `latitude/longitude/weather` columns are fine to add now or later; species table has a `region` concept from day one).

### Dex states (v1)

Exactly **two states: `unknown` and `caught`.** No "seen" middle state yet — it may come later based on testing, so don't paint the data model into a corner (deriving dex state from the catches table, rather than storing a state column, keeps this flexible — and that's how it's built).

### Species scope

**Michigan only** at launch — **58 curated seeded species** (bass, walleye, pike, salmon, trout, panfish, notable natives, unavoidable invasives), audited against Michigan DNR lists 2026-07-06, each with a field-guide description that doubles as sprite art direction (names the signature field mark). Schema supports multi-region from day one via `Species.region`, but no UI for it yet.

**Species art:** placeholders in v1; the target look is retro Gen 2 (GBC) pixel sprites. The full spec, master palette, AI prompt kit, and Gabe's learn-to-draw path live in **`docs/ART_SPEC.md`** — all sprite work follows it, first contact plan week 12.

---

## 2. Locked Tech Decisions (and why)

Do not swap any of these without asking Gabe first.

| Choice | What it is | Why this over alternatives |
|---|---|---|
| **TypeScript everywhere** | JS with static types | Catches bugs at compile time; one language across mobile + API; resume staple. |
| **React Native + Expo** | RN builds real native apps from React code; Expo manages the native layer (builds, permissions, camera/GPS modules) | Gabe is on **Windows** — bare RN needs a Mac for iOS. Expo Go runs the app on his iPhone instantly, and EAS Build compiles iOS binaries in the cloud. Expo is the officially recommended RN starting point. Escape hatch: `npx expo prebuild` ejects to bare if ever needed. |
| **Expo Router** | File-based navigation (files in `app/` become screens, like Next.js) | Less boilerplate than React Navigation config; it's what Expo templates ship with. |
| **PostgreSQL (Docker)** | Relational database, running in a local Docker container | Relational data (users→catches→species) fits SQL. Docker = no Windows install mess, identical env for any future collaborator, `docker compose up` and done. |
| **Prisma** | TypeScript ORM: schema file → migrations + a fully typed client | `schema.prisma` doubles as living documentation of the data model; generated client means typo'd column names are compile errors. Chosen over raw SQL (steep for a beginner) and TypeORM/Drizzle (Prisma has the best docs/DX for learning). |
| **GraphQL (Apollo Server 4)** | Query language API layer — client asks for exactly the fields it needs | Gabe explicitly wants to learn it. Apollo Server has the most tutorials/docs of any GraphQL server, ideal for learning. Mobile screens (dex grid vs. catch detail) want different shapes of the same data — GraphQL's sweet spot. |
| **Apollo Client** (mobile) | GraphQL client with caching | Pairs with Apollo Server; normalized cache handles "I logged a catch, now the dex grid must update" for free. |
| **Auth: bcrypt + JWT** | Password hashing + signed tokens, hand-rolled | Deliberately NOT a managed provider (Clerk/Supabase) — Gabe wants to *learn* auth. Simple email/password, JWT in `Authorization: Bearer` header, `expo-secure-store` on device. |
| **npm workspaces monorepo** | One repo: `apps/api`, `apps/mobile`, `packages/shared` | Shared TS types flow between front and back; one resume repo showing full-stack. npm workspaces over turborepo/nx: zero extra tooling to learn. |

### Repo layout

```
onlyfins/
├── AGENTS.md               ← you are here
├── summaries/              ← end-of-chat session summaries (see §4)
├── docs/
│   ├── plan/               ← THE 13-week plan (sole foundation; one file per week)
│   ├── DECISIONS.md        ← decision log (one line per non-obvious call)
│   └── ...                 ← GETTING_STARTED, agent instructions, NOTES, IDEAS
├── docker-compose.yml      ← Postgres
├── package.json            ← npm workspaces root
├── apps/
│   ├── api/                ← Apollo Server + Prisma + auth
│   │   ├── prisma/         ← schema.prisma, migrations, seed.ts (Michigan species)
│   │   └── src/            ← schema (SDL), resolvers, auth, context
│   └── mobile/             ← Expo app
│       └── app/            ← Expo Router screens (tabs: dex, collection, backpack, profile)
└── packages/
    └── shared/             ← types/constants used by both
```

---

## 3. Data Model (core shape)

Defined in `apps/api/prisma/schema.prisma` — that file is the source of truth; this is the summary:

- **User** — email, hashed password, display name.
- **Species** — common + scientific name, `region` ("michigan"), habitat, description, silhouette/full image refs. Seeded, not user-created.
- **Catch** — belongs to User + Species. Photo (required), nickname, lengthIn, weightLb, bodyOfWater, notes, caughtAt. Optional link to a Loadout AND/OR individual GearItems. Nullable lat/long/weather columns reserved for later.
- **GearItem** — belongs to User. `type` enum: ROD, REEL, LINE, LURE. Name + notes.
- **Loadout** — belongs to User. Named set of GearItems ("Bass rig #1").
- **Dex state is derived**: species is `caught` for a user iff they have ≥1 Catch of it. No stored dex table — this makes adding a "seen" state later a pure addition.

---

## 4. How to Work With Gabe (important)

- **Work the plan.** Anchor every session to the current week's file in `docs/plan/` (see the banner at the top of this doc). Don't jump ahead of the current week or build features from later weeks without being asked.
- **End every chat with a summary file.** Before the conversation ends, write a markdown summary to **`summaries/`** (repo root), named `YYYY-MM-DD-short-topic.md` (add `-2`, `-3` for multiple chats in a day). Contents: which plan week/session it was, what got done (and commits made), what was learned/taught, decisions made (and their `DECISIONS.md` lines), open threads or blockers for next session, and any checkboxes ticked in the weekly plan file. Keep it under a page — it's a session log, not a report. These summaries are how future sessions (and future Gabe) reconstruct context fast.
- **Explain as you go.** New library? One paragraph: what it does, why it's here, what you'd use instead and why not. Treat every PR/change as a mini-lesson.
- **Prefer boring, well-documented tools** over clever/niche ones. Learning value > elegance.
- **Small steps.** Get one vertical slice working (e.g. "dex grid renders seeded species") before building sideways.
- **Don't gold-plate.** No caching layers, no microservices, no CI/CD until the core loop works and Gabe asks.
- **Ask before:** swapping locked tech, adding paid services, restructuring the repo, or deleting his code.
- **Windows host, Linux-style tooling.** Gabe develops on Windows. Docker Desktop for Postgres. Watch for path/line-ending issues (`.gitattributes` has `* text=auto`).
- **Expo dev-server gotcha:** university wifi/hotspots block LAN discovery, so Expo Go on iPhone couldn't connect via default mode. **Always suggest `npx expo start --tunnel`** (relays through Expo's servers, works on any network). Android emulator on the laptop is the fallback.
- **Naming:** it's "OnlyFins" for now; keep it swappable.

## 5. Conventions

- TypeScript `strict: true` everywhere. No `any` unless commented why.
- GraphQL: schema-first (SDL in `apps/api/src/schema.ts`); resolvers small, business logic in plain functions so they're testable.
- Prisma: never edit migrations by hand; `npx prisma migrate dev --name descriptive_name`.
- Commits: conventional-ish (`feat:`, `fix:`, `docs:`, `chore:`) — good resume hygiene.
- Secrets in `.env` (gitignored); `.env.example` stays current.
- Every non-obvious decision gets a line in `docs/DECISIONS.md` (date, decision, why).
- Claude Code permissions are enforced via `.claude/settings.json` (deny/ask/allow) — explained rule-by-rule in `docs/CLAUDE_PERMISSIONS.md`. Notable: `.env` files are unreadable, migrations are unedit-able, `prisma db push` is banned (migrations only), and every `npm install` prompts so new dependencies get explained first. Update both files together when permissions evolve.
