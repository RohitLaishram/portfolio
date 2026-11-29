# 03 — Architecture: Frontend, Backend, Database, API, Code Arena

## 0. Key decisions

| Decision               | Choice                                                                                                                                                    | Why                                                                                                                                                                   | Trade-off                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Repo                   | **pnpm workspaces + Turborepo** monorepo                                                                                                                  | One PR changes API + UI + shared types together. Turbo caches builds/tests.                                                                                           | Slightly more initial tooling than two repos                                       |
| Shared contracts       | **Zod schemas in `packages/shared`** → inferred TS types                                                                                                  | One schema validates on the API (Nest pipe), in admin forms (react-hook-form resolver) and in content seeding. `class-validator` DTOs can't be reused in the browser. | Not the "default" NestJS style. Uses `nestjs-zod` for Swagger generation.          |
| Content before backend | Phases 1–3 read typed content from `packages/content`. Phase 4 seeds the DB from the **same files** and swaps the data source.                            | The site ships and is useful before the backend exists. Seed data is real, not lorem ipsum.                                                                           | A small one-time switch-over in Phase 4                                            |
| Rendering              | Next.js App Router, **static + ISR with tag revalidation**                                                                                                | Portfolio content changes rarely: serve static HTML from CDN for speed/SEO, and have admin saves trigger `revalidateTag`. Site stays up if the API sleeps.            | Must wire revalidation webhook                                                     |
| Admin location         | Route group `apps/web/app/(admin)` in the same Next app                                                                                                   | Reuses design system and auth-aware fetch. No third app to deploy.                                                                                                    | Admin code lives beside public code (split by route group + `server-only` imports) |
| Auth                   | **Opaque session token** (random 256-bit, stored hashed in Postgres) in an `HttpOnly; Secure; SameSite=Strict` cookie. Argon2id passwords. Optional TOTP. | Single admin: server sessions are simpler than JWT + refresh rotation, and instantly revocable.                                                                       | One DB lookup per admin request (negligible)                                       |
| Arena evaluation       | **Server-side**: answers never sent to the browser                                                                                                        | Prevents trivial answer-peeking, and it's a nice showcase of a safe evaluation design                                                                                 | Needs an API call per submission (cheap, rate-limited)                             |
| Microservices          | **None**: one Nest app (modular monolith)                                                                                                                 | No independent scaling or team boundaries justify them                                                                                                                | —                                                                                  |

### What I'm pushing back on

- **NestJS + Postgres + admin for content that changes a few times a year is the biggest overengineering risk.** I'm keeping it because you asked for it and because it doubles as a backend showcase. To contain the risk, the frontend never depends on the API at request time (ISR cache), and the backend comes _after_ the site works.
- **RBAC:** there is one admin. The `Role` enum (`OWNER`, `EDITOR`) and a `@Roles()` guard exist so the pattern is real, but there's no user-management UI in v1.
- **Logic Sprint, leaderboards, light theme, blog:** deferred.

---

## 1. Monorepo layout

```
developer-os/
├─ apps/
│  ├─ web/                       Next.js 15 (App Router) — public site + /admin
│  └─ api/                       NestJS 11 — REST API
├─ packages/
│  ├─ shared/                    zod schemas, inferred types, enums, constants
│  ├─ content/                   typed seed content (profile, projects, challenges…)
│  ├─ ui/                        (optional, only if admin & public diverge) — start inside web
│  └─ config/                    eslint, tsconfig, prettier, tailwind preset
├─ docs/
├─ docker-compose.yml            local Postgres
├─ turbo.json  pnpm-workspace.yaml  .github/workflows/
```

`packages/shared` replaces the suggested `shared-types`: it holds runtime schemas, not just types.

---

## 2. Frontend architecture (`apps/web`)

```
app/
  (site)/
    layout.tsx                 menubar, dock, status bar, palette, terminal overlay
    page.tsx                   Home
    about/  experience/  skills/  resume/  contact/  terminal/
    projects/page.tsx
    projects/[slug]/page.tsx   generateStaticParams + generateMetadata
    arena/page.tsx
    arena/[mode]/page.tsx
  (admin)/admin/
    login/page.tsx
    (protected)/layout.tsx     session check (server) → redirect
    (protected)/{projects,experience,…}/…
  api/revalidate/route.ts      secured webhook called by Nest after admin writes
  sitemap.ts  robots.ts  opengraph-image.tsx  not-found.tsx  error.tsx
components/
  chrome/    Menubar, Dock, StatusBar, CommandPalette, TerminalOverlay
  primitives/ Window, AppCard, Tag, Button, MetaList, CodeBlock, Timeline…
  sections/  HomeHero, FeaturedWork, StackGrid, ArenaTeaser…
  arena/     ChallengeRunner, BugHunterCode, OutputChoices, ScoreSummary
  terminal/  Terminal, useTerminal
lib/
  content/   ContentSource interface + StaticSource (Phase 1–3) + ApiSource (Phase 4+)
  arena/     progress store (localStorage), scoring
  terminal/  parser, command registry
  seo/       metadata + JSON-LD builders
middleware.ts                  /admin/* cookie presence check (real check happens server-side)
```

### Data access: one interface, two implementations

```ts
// lib/content/source.ts
export interface ContentSource {
  getProfile(): Promise<Profile>;
  getProjects(opts?: { featured?: boolean }): Promise<ProjectSummary[]>;
  getProject(slug: string): Promise<ProjectDetail | null>;
  getExperience(): Promise<ExperienceEntry[]>;
  getSkillGroups(): Promise<SkillGroup[]>;
  getCertifications(): Promise<Certification[]>;
}
// Phase 1–3: StaticSource reads packages/content
// Phase 4+:  ApiSource → fetch(`${API}/v1/...`, { next: { tags: ['projects'] } })
```

Pages import `content` from `lib/content`, and an env var selects the implementation. This is the same repository-pattern thinking from your Genspark work, now at the frontend data boundary.

### Client vs server components

- Server components by default (all content pages).
- Client components only for: Terminal, CommandPalette, ArenaRunner, Contact form, Dock active state, admin forms.
- Shiki highlighting runs on the **server** (RSC). No highlighter JS ships to the browser.
- Terminal/palette data: a small JSON index (`/search-index.json`, built at build/revalidate time) loaded lazily on first open.

### Libraries (kept minimal)

`tailwindcss` v4, `cmdk`, `lucide-react`, `shiki`, `react-hook-form` + `@hookform/resolvers/zod`, `zod`. Admin adds `@dnd-kit/sortable`. Nothing else without a reason.

> **Phase 2 change:** Motion (Framer Motion) was removed. Its only use was the menubar underline, it added ~30 KB of unused JS on Home, and a CSS transition does the same job. It comes back only if Code Arena needs something CSS can't do.

---

## 3. Backend architecture (`apps/api`)

### 3.1 Module map

```
src/
  main.ts                      helmet, CORS allowlist, global prefix /v1, Swagger
  app.module.ts
  config/                      @nestjs/config + zod-validated env (fail fast on boot)
  prisma/                      PrismaService (lifecycle hooks)
  common/
    filters/all-exceptions.filter.ts   → RFC 7807 problem+json
    pipes/zod-validation.pipe.ts
    guards/session.guard.ts  roles.guard.ts
    decorators/roles.decorator.ts  current-admin.decorator.ts
    interceptors/request-id.interceptor.ts
  modules/
    auth/          login, logout, me, sessions, (TOTP)
    profile/       public GET, admin PUT
    experience/    public GET, admin CRUD + reorder
    projects/      public GET list/slug, admin CRUD + publish + reorder
    skills/        groups + skills, admin CRUD
    certifications/
    contact/       public POST (throttled), admin list/update
    arena/         public list/get/attempt/reveal, admin CRUD
    revalidation/  calls web /api/revalidate with tags after admin writes
    health/        /health (terminus: db ping)
```

### 3.2 Layering inside a module

`Controller` (HTTP, DTO via zod pipe, Swagger decorators) → `Service` (business rules: publish rules, ordering, answer evaluation) → `Repository` (thin Prisma wrapper; keeps Prisma out of services so tests mock one boundary).
Public and admin controllers are **separate classes** (`ProjectsPublicController`, `ProjectsAdminController`). Public ones physically cannot reach write paths.

### 3.3 Cross-cutting concerns

| Concern       | Implementation                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Validation    | Global `ZodValidationPipe`; schemas from `@dev-os/shared`; unknown keys stripped                                                     |
| Errors        | `AllExceptionsFilter` maps `ZodError`→400, Prisma `P2002`→409, `P2025`→404, auth→401/403, rest→500 (no stack in prod)                |
| Logging       | `nestjs-pino`: JSON logs, request id, redact `authorization`, `cookie`, `password`, `email` in contact payloads                      |
| Rate limiting | `@nestjs/throttler`: contact 3/10 min/IP, attempts 30/min/IP, login 5/15 min/IP + exponential lockout                                |
| Config        | Env schema: `DATABASE_URL`, `SESSION_SECRET`, `WEB_ORIGIN`, `REVALIDATE_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET`, `ADMIN_EMAIL` |
| API docs      | Swagger at `/docs`: public endpoints documented openly; admin endpoints included but marked `cookieAuth`                             |
| Migrations    | `prisma migrate dev` locally; `prisma migrate deploy` in the release step                                                            |

### 3.4 Content publish flow

```
Admin form ──PUT /v1/admin/projects/:id──▶ Nest (validate → save → audit log)
                                          └─▶ POST web/api/revalidate {tags:["projects","project:magicbox"]}
                                               (HMAC-signed with REVALIDATE_SECRET)
Next revalidates tag → next visitor gets fresh static HTML
```

---

## 4. Database schema (Prisma, PostgreSQL)

```prisma
enum Role            { OWNER EDITOR }
enum PublishStatus   { DRAFT PUBLISHED }
enum ProjectKind     { WORK PERSONAL }
enum SkillLevel      { PRODUCTION PROJECT FAMILIAR }
enum ChallengeType   { BUG_HUNTER PREDICT_OUTPUT LOGIC_SPRINT }
enum Difficulty      { BEGINNER INTERMEDIATE ADVANCED }
enum CodeLanguage    { CSHARP JAVASCRIPT TYPESCRIPT PYTHON }
enum AnswerFormat    { LINE_SELECT SINGLE_CHOICE EXACT_TEXT }
enum MessageStatus   { NEW READ ARCHIVED SPAM }

model AdminUser {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         Role      @default(OWNER)
  totpSecret   String?   // encrypted at rest
  sessions     Session[]
  createdAt    DateTime  @default(now())
}

model Session {
  id          String    @id @default(cuid())
  tokenHash   String    @unique   // sha256 of cookie token
  adminId     String
  admin       AdminUser @relation(fields: [adminId], references: [id], onDelete: Cascade)
  expiresAt   DateTime
  ip          String?
  userAgent   String?
  createdAt   DateTime  @default(now())
  @@index([adminId])
}

model Profile {             // singleton row (id = "me")
  id            String   @id @default("me")
  name          String
  headline      String
  shortBio      String
  aboutMd       String
  location      String
  availability  String?  // null = hidden
  email         String
  resumeUrl     String
  resumeUpdated DateTime
  currentlyLearning String[]
  socialLinks   SocialLink[]
  updatedAt     DateTime @updatedAt
}

model SocialLink {
  id        String  @id @default(cuid())
  profileId String
  profile   Profile @relation(fields: [profileId], references: [id])
  label     String  // GitHub, LinkedIn
  url       String
  order     Int
}

model Organization {
  id        String       @id @default(cuid())
  name      String       // Celsior Technologies
  location  String?
  url       String?
  positions Position[]
}

model Position {            // Junior Software Engineer @ Celsior
  id             String       @id @default(cuid())
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  title          String
  type           String       // full-time, internship
  startDate      DateTime
  endDate        DateTime?    // null = present
  summary        String?
  projects       Project[]
  order          Int
}

model Project {
  id            String        @id @default(cuid())
  slug          String        @unique
  title         String
  tagline       String
  kind          ProjectKind
  positionId    String?       // null for personal projects
  position      Position?     @relation(fields: [positionId], references: [id])
  role          String        // "Full Stack", "Backend Engineer"
  startDate     DateTime
  endDate       DateTime?
  teamSize      Int?
  clientLabel   String?       // "Leading financial institution"
  summary       String
  highlights    String[]      // resume bullets, verbatim-ish
  sections      Json          // { problem, solution, contributions, architecture, apiDesign,
                              //   decisions:[{decision,why,tradeoff}], challenges, outcome, learned }
                              // validated by zod ProjectSectionsSchema
  diagramSvg    String?
  repoUrl       String?
  liveUrl       String?
  featured      Boolean       @default(false)
  status        PublishStatus @default(DRAFT)
  order         Int
  skills        ProjectSkill[]
  updatedAt     DateTime      @updatedAt
  @@index([status, featured, order])
}

model SkillGroup {
  id          String  @id @default(cuid())
  name        String  @unique   // "Backend & APIs"
  description String
  order       Int
  skills      Skill[]
}

model Skill {
  id       String         @id @default(cuid())
  name     String         @unique
  groupId  String
  group    SkillGroup     @relation(fields: [groupId], references: [id])
  level    SkillLevel
  order    Int
  projects ProjectSkill[]
}

model ProjectSkill {
  projectId String
  skillId   String
  project   Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  skill     Skill   @relation(fields: [skillId], references: [id], onDelete: Cascade)
  @@id([projectId, skillId])
}

model Certification {
  id           String    @id @default(cuid())
  name         String
  issuer       String
  issuedAt     DateTime?
  credentialId String?
  verifyUrl    String?
  order        Int
}

model Education {
  id          String   @id @default(cuid())
  institution String
  degree      String
  startDate   DateTime
  endDate     DateTime
  grade       String?  // shown only if showGrade
  showGrade   Boolean  @default(false)
}

model Challenge {
  id           String        @id @default(cuid())
  slug         String        @unique
  type         ChallengeType
  difficulty   Difficulty
  language     CodeLanguage
  title        String
  prompt       String
  code         String
  answerFormat AnswerFormat
  options      Json?         // [{id:"a", label:"[1, NaN, NaN]"}] for SINGLE_CHOICE
  answer       Json          // {lines:[3]} | {optionId:"b"} | {text:"333", normalize:"trim"}
                             // NEVER selected in public queries
  hints        String[]
  explanation  String
  tags         String[]
  homepage     Boolean       @default(false)
  status       PublishStatus @default(DRAFT)
  order        Int
  @@index([type, difficulty, status, order])
}

model ContactMessage {
  id        String        @id @default(cuid())
  name      String
  email     String
  reason    String
  message   String
  status    MessageStatus @default(NEW)
  ipHash    String        // sha256(ip + salt), for abuse throttling, not tracking
  createdAt DateTime      @default(now())
  @@index([status, createdAt])
}

model AuditLog {
  id        String   @id @default(cuid())
  adminId   String
  action    String   // "project.update"
  entityId  String
  diff      Json?
  createdAt DateTime @default(now())
}
```

Notes:

- `Project.sections` is JSON because case-study sections vary per project and are always read and written as a whole. Zod enforces its shape on both sides. Everything we filter or sort by is a real column.
- Arena attempts are **not** stored per visitor (no accounts, no PII). Aggregate counters can be added later if wanted.

---

## 5. REST API specification (`/v1`)

Conventions: JSON; ISO-8601 dates; errors as `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 400,
  "detail": "message must be at least 20 characters",
  "errors": [{ "path": "message", "code": "too_small" }],
  "requestId": "01J…"
}
```

Lists are small and unpaginated, except admin messages (`?cursor=&limit=20`). Public GETs send `Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`.

### Public (no auth)

| Method | Path                                     | Notes                                                                            |
| ------ | ---------------------------------------- | -------------------------------------------------------------------------------- |
| GET    | `/v1/profile`                            | Profile + social links                                                           |
| GET    | `/v1/experience`                         | Organizations → positions → project summaries                                    |
| GET    | `/v1/projects?featured=true&kind=WORK`   | Published summaries                                                              |
| GET    | `/v1/projects/:slug`                     | Full case study; 404 if draft                                                    |
| GET    | `/v1/skills`                             | Groups → skills → project slugs                                                  |
| GET    | `/v1/certifications`                     |                                                                                  |
| GET    | `/v1/arena/challenges?type=&difficulty=` | Published, **without `answer`/`explanation`**                                    |
| GET    | `/v1/arena/challenges/:slug`             | Same projection                                                                  |
| POST   | `/v1/arena/challenges/:slug/attempts`    | Body `{ answer }` → `{ correct, explanation, correctAnswer }`. Throttled.        |
| POST   | `/v1/arena/challenges/:slug/reveal`      | → `{ explanation, correctAnswer }`                                               |
| POST   | `/v1/contact`                            | Body `{ name, email, reason, message, turnstileToken, website(honeypot) }` → 202 |
| GET    | `/v1/health`                             | Liveness + DB ping                                                               |

### Admin (session cookie; `OWNER` unless noted)

| Method           | Path                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| POST             | `/v1/auth/login` → sets cookie · `/v1/auth/logout` · GET `/v1/auth/me`                                 |
| GET/PUT          | `/v1/admin/profile`                                                                                    |
| GET/POST         | `/v1/admin/{organizations,positions,projects,skill-groups,skills,certifications,education,challenges}` |
| GET/PATCH/DELETE | `/v1/admin/{resource}/:id`                                                                             |
| PATCH            | `/v1/admin/{resource}/reorder` body `{ ids: string[] }`                                                |
| POST             | `/v1/admin/projects/:id/publish` · `/unpublish` (same for challenges)                                  |
| GET              | `/v1/admin/messages?status=NEW&cursor=` · PATCH `/v1/admin/messages/:id` `{status}`                    |
| POST             | `/v1/admin/revalidate` `{ tags? }` (manual "refresh site" button)                                      |

CSRF: `SameSite=Strict` cookie + required `X-Requested-With` header on mutating admin requests + Origin check.

---

## 6. Terminal architecture

- **Parser:** `input.trim().split(/\s+/)` → `{ cmd, args, flags }`. No shell semantics (no pipes or eval).
- **Registry:** `Record<string, { describe, usage, run(args, ctx) => TerminalOutput }>`. Output is a typed tree (`text | link | list | table | error`) rendered by React. **No HTML injection**: output never uses `dangerouslySetInnerHTML`.
- **Data:** commands read the same `ContentSource` index, so answers are always real portfolio data.

| Command                          | Output                                                                 |
| -------------------------------- | ---------------------------------------------------------------------- |
| `help`                           | Command table                                                          |
| `about` / `whoami`               | Name, headline, bio, location                                          |
| `experience`                     | Timeline list; `experience celsior` for detail                         |
| `projects`                       | List; `projects <slug>` → summary + link; `open <slug>` navigates      |
| `skills [group]`                 | Grouped skills                                                         |
| `contact`                        | Email/GitHub/LinkedIn links + "open contact form"                      |
| `resume`                         | Download link                                                          |
| `arena`                          | Opens Code Arena                                                       |
| `ls`, `cd <app>`, `cat about.md` | Aliases that map to the above (light OS flavour)                       |
| `theme`                          | "Only one theme: dark. It's a feature."                                |
| `sudo hire rohit`                | Easter egg → contact                                                   |
| `clear`                          | Clear buffer                                                           |
| unknown                          | `command not found: foo — try 'help'` + did-you-mean (Levenshtein ≤ 2) |

---

## 7. Code Arena architecture

### 7.1 Challenge model

Fields come from the `Challenge` table (§4). Three answer formats cover all modes:

| Mode                          | Format                                  | Evaluation                                                                         |
| ----------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------- |
| Bug Hunter                    | `LINE_SELECT`                           | Selected line set equals answer line set (multi-line bugs allowed)                 |
| Predict the Output            | `SINGLE_CHOICE` (beginner/intermediate) | optionId equality                                                                  |
| Predict the Output (advanced) | `EXACT_TEXT`                            | Normalize (trim, collapse whitespace, normalize line endings), then strict compare |
| Logic Sprint (later)          | `SINGLE_CHOICE` / `EXACT_TEXT`          | same                                                                               |

**No code execution anywhere**: every answer is predefined, and evaluation is pure comparison. The evaluator is a pure function in `packages/shared` (`evaluate(answerSpec, submission): boolean`) with exhaustive unit tests.

### 7.2 Flow

```
/arena/[mode]?level=…  (server component)
   → content.getChallenges({type, difficulty})   // public projection, no answers
   → <ChallengeRunner challenges=…>              // client
        submit → POST /attempts (Phase 4+)
                 server action evaluating packages/content (Phase 3, server-only import)
        → { correct, explanation, correctAnswer }
   → progress saved to localStorage: { [slug]: { solved, hintsUsed, ts } }, version-keyed
```

Phase 3 uses a **Next server action** with a `server-only` import of the content package, so answers never reach the client bundle even before the API exists.

### 7.3 Scoring

- Correct with no hints = 1.0; each hint −0.5 (min 0.25 if correct); revealed = 0; wrong attempt allowed once more at −0.25.
- Level complete = all challenges answered. Summary shows score / max, accuracy and hints used.

### 7.4 Content plan (v1)

Bug Hunter and Predict the Output, each with 3 levels × 5 challenges = **30 challenges**, mixing C#, JavaScript and TypeScript, written to echo your real work (async pitfalls, closures, LINQ deferred execution, null handling, auth checks, off-by-one in pagination).

Verified samples:

1. **Predict (JS, beginner):** `console.log([1,2,3].map(parseInt))` → `[1, NaN, NaN]`. `map` passes `(value, index)`, so the calls are `parseInt(2, 1)` → NaN (invalid radix) and `parseInt(3, 2)` → NaN (3 isn't a binary digit).
2. **Predict (C#, intermediate):**
   ```csharp
   var actions = new List<Action>();
   for (int i = 0; i < 3; i++) actions.Add(() => Console.Write(i));
   foreach (var a in actions) a();
   ```
   → `333`. The lambdas capture the single `for` variable `i`, which is 3 when they run. (Since C# 5, `foreach` gives a fresh variable per iteration, but `for` doesn't.)
3. **Bug Hunter (TS, intermediate):** `ids.forEach(async id => { sum += await getPrice(id) }); return sum;` → bug on the `forEach` line. Promises are ignored and the function returns 0. Fix: `for…of` or `Promise.all`.

Each challenge passes a content test: valid schema, ≥ 1 hint, explanation ≥ 40 chars, answer lines exist in the code, the correct option is among the options.
