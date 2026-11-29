# 04 — Delivery: Security, Testing, Deployment, Roadmap

## 1. Security strategy

| Area            | Control                                                                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Admin auth      | Argon2id hashes; opaque session token (256-bit) stored hashed; `HttpOnly; Secure; SameSite=Strict; Path=/` cookie; 8 h idle / 7 d absolute expiry; logout deletes the session row; optional TOTP |
| Brute force     | Login throttle 5 / 15 min / IP, plus per-account exponential lockout; generic "invalid credentials" message                                                                                      |
| Authorization   | `SessionGuard` on every `/v1/admin/*` route (controller-level, deny by default); `RolesGuard` for `OWNER`-only actions; public controllers contain no write handlers                             |
| CSRF            | SameSite=Strict + Origin check + required custom header on mutations                                                                                                                             |
| Input           | Zod validation on every body/query/param; unknown keys stripped; Markdown rendered with a sanitizer (`rehype-sanitize`); Prisma parameterizes all queries                                        |
| Output / XSS    | React escaping; no `dangerouslySetInnerHTML` except sanitized Markdown and admin-authored SVG diagrams, which are sanitized with DOMPurify (SVG profile) on save                                 |
| Headers         | `helmet` on API; strict CSP on web (`script-src 'self' 'nonce-…' challenges.cloudflare.com`), HSTS, `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`                 |
| CORS            | API allowlist = web origin only; credentials only for admin routes                                                                                                                               |
| Spam            | Contact: honeypot + Turnstile + throttle 3 / 10 min / IP; message length limits                                                                                                                  |
| Secrets         | Env vars only, validated at boot; `.env*` gitignored; separate secrets per environment                                                                                                           |
| Privacy         | No visitor tracking cookies; IPs stored only as salted hashes; contact messages deletable from admin; privacy-friendly analytics (Vercel Analytics or Plausible)                                 |
| Supply chain    | Lockfile committed; Dependabot / Renovate; `pnpm audit` in CI                                                                                                                                    |
| Arena           | No code execution; answers excluded from public projections via Prisma `select` (not post-filtering)                                                                                             |
| Confidentiality | Content review checklist before publishing any case study (no client names, hostnames, schemas, screenshots with data)                                                                           |

## 2. Testing strategy

| Layer             | Tool                                                                              | What                                                                                                                                         | Gate                      |
| ----------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Static            | TypeScript strict, ESLint, Prettier                                               | All packages                                                                                                                                 | CI must pass              |
| Shared            | Vitest                                                                            | Zod schemas, **arena evaluator** (table-driven, edge cases), scoring                                                                         | 100% branch on evaluator  |
| Content           | Vitest                                                                            | Every project/challenge in `packages/content` validates; challenge integrity rules (03 §7.4)                                                 | CI must pass              |
| Web unit          | Vitest + Testing Library                                                          | Terminal parser and commands, CommandPalette filtering, ChallengeRunner state machine, Contact form states                                   | ≥ 80% lines on `lib/`     |
| API unit          | Jest                                                                              | Services with mocked repositories (publish rules, reorder, auth/session logic)                                                               | ≥ 80% on services         |
| API e2e           | Jest + Supertest + **Testcontainers Postgres**                                    | Auth flow, guards (401/403 on every admin route via a route-table test), public projections never contain `answer`, throttling, error format | Must pass                 |
| E2E               | Playwright                                                                        | J1–J5 journeys (01 §4), desktop + mobile viewports                                                                                           | Must pass on PR           |
| Accessibility     | `@axe-core/playwright` on every route; manual keyboard + VoiceOver pass per phase | 0 serious/critical violations                                                                                                                |
| Performance       | Lighthouse CI on Home, a case study, Arena                                        | Perf ≥ 95 mobile; JS budget                                                                                                                  | Warn → fail after Phase 6 |
| Visual (optional) | Playwright screenshots of key components                                          | —                                                                                                                                            | Review only               |

## 3. Deployment architecture

```
                 ┌────────────── GitHub (monorepo) ──────────────┐
                 │  PR → Actions: lint · typecheck · test · build │
                 └───────┬─────────────────────────────┬──────────┘
                         │ main                        │ main
                         ▼                             ▼
   Visitors ──▶ Vercel (apps/web)            Railway (apps/api, Docker)
               static/ISR at edge  ──HTTPS──▶ NestJS  ──▶ Railway Postgres
               /admin (server-rendered)       │            (daily backups)
               /api/revalidate  ◀── HMAC ─────┘
                                              ├─▶ Resend (contact email)
               Cloudflare Turnstile ◀─────────┘   (verify token)
```

| Choice                         | Why                                                                                                            | Alternative                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Vercel** for web             | First-class Next.js ISR/tag revalidation, preview deploys per PR, free tier                                    | Cloudflare Pages (OpenNext), more config |
| **Railway** for API + Postgres | Always-on container (no free-tier cold starts that would hurt Arena/contact), Postgres in same project, ~$5/mo | Render + Neon (free but sleeps); Fly.io  |
| Docker for API                 | Reproducible; portable off Railway later                                                                       | Nixpacks auto-build                      |

Environments: **local** (docker-compose Postgres, `.env.local`) → **preview** (Vercel preview + Railway PR environment or shared staging DB) → **production**.
Release: merge to `main` → Actions runs `prisma migrate deploy` against prod and then Railway deploys the API → Vercel deploys web. Migrations must stay backward-compatible for one release (expand → migrate → contract).
Domain: e.g. `rohitlaishram.dev` → web; `api.rohitlaishram.dev` → API (Q19).
Observability: pino JSON logs (Railway log view), `/v1/health` uptime check (Better Stack / UptimeRobot free), Vercel Analytics for web vitals.

---

## 4. Phased roadmap

Complexity scale: **S** (≤ 2 days) · **M** (3–5 days) · **L** (1–2 weeks) · **XL** (2+ weeks), assuming part-time evenings.

### Phase 1 — Foundation & design system · **M**

- **Scope:** monorepo, tooling, tokens, primitives, global chrome.
- **Features:** Menubar, mobile Dock, StatusBar, Window, AppCard, Tag, Button, MetaList, CodeBlock, Timeline, 404/error pages, `/dev/components` showcase (dev-only).
- **Tasks:** pnpm + Turborepo; `packages/config`, `packages/shared` (zod schemas for content), `packages/content` (seed data from resume, with gaps marked `TODO(Q#)`); Next.js + Tailwind v4 tokens; next/font Geist; Shiki server highlighting; ESLint/Prettier/Vitest; GitHub Actions CI; Vercel preview.
- **Dependencies:** approval of this plan; headline choice (01 §2.3).
- **Acceptance:** CI green; components render correctly at 360/768/1280px; axe has 0 serious violations on the showcase; keyboard focus visible on every interactive primitive.

### Phase 2 — Core content pages · **L**

- **Scope:** Home, About, Experience, Projects index, 6+ case studies, Skills, Resume, Contact (UI only).
- **Features:** everything in 02 §3.1–3.6, 3.9, 3.10 (form posts to a stub that returns "use email" until Phase 4); SEO metadata, JSON-LD, sitemap, OG images.
- **Tasks:** `ContentSource` + `StaticSource`; case-study template with optional sections; generalized SVG diagrams; resume PDF in `/public`.
- **Dependencies:** answers to README questions A–D (at minimum Q5–Q8, Q14–Q16). Case studies with unanswered questions ship with those sections omitted.
- **Acceptance:** the 30-second test passes on desktop and a 390px viewport; every claim traces to the resume (content review checklist); Lighthouse ≥ 95 mobile on Home and a case study; journeys J1, J2 and J4 pass in Playwright.

### Phase 3 — Terminal & Code Arena · **L**

- **Scope:** Terminal (overlay + page), CommandPalette, Arena hub, Bug Hunter, Predict the Output, Home teaser.
- **Tasks:** terminal parser/registry + tests; cmdk palette + search index; `evaluate()` in shared + 100% branch tests; ChallengeRunner state machine; server action evaluation; localStorage progress (versioned, try/catch); write and verify 30 challenges.
- **Dependencies:** Phase 1 primitives; Phase 2 content index.
- **Acceptance:** all terminal commands return real data; answers absent from client bundle (verified by grepping the build output in CI); Arena fully keyboard-operable; J3 passes; reduced-motion respected.
- **3b (optional, S–M):** Logic Sprint.

### Phase 4 — NestJS API & PostgreSQL · **L**

- **Scope:** API with public read endpoints, contact, arena attempts; DB seeded from `packages/content`.
- **Tasks:** Nest scaffold; config validation; Prisma schema + initial migration; seed script; public modules; exception filter, pino, throttler, helmet; Swagger; contact via Resend + Turnstile; `ApiSource` in web with fetch tags; Railway deploy; Testcontainers e2e.
- **Dependencies:** Phase 2–3 schemas stable; hosting decision (Q19); email provider (Q20).
- **Acceptance:** switching `CONTENT_SOURCE=api` produces identical pages (Playwright snapshot diff); public responses never include `answer`; error format consistent; Swagger accurate; site still renders with the API stopped (ISR).

### Phase 5 — Admin dashboard · **L**

- **Scope:** auth + CRUD UI for all content + messages inbox + revalidation.
- **Tasks:** auth module (Argon2, sessions, throttling, optional TOTP); guards; admin controllers; audit log; revalidation webhook (HMAC); admin layout + forms with shared zod resolvers; drag reorder; Markdown preview; arena editor with visitor preview; SVG sanitization.
- **Dependencies:** Phase 4.
- **Acceptance:** every admin route returns 401 without a session (route-table test); an edit to a project is live on the public site within 60 s without a redeploy; validation errors appear inline; J5 passes.

### Phase 6 — Hardening, optimization, launch · **M**

- **Scope:** quality gates and production readiness.
- **Tasks:** CSP with nonces; Lighthouse CI as a failing gate; bundle analysis; full axe + manual screen-reader pass; error/loading states audit; uptime monitor; DB backups verified (restore drill); custom domain + HTTPS; README for the repo (architecture overview, so the repo itself is a portfolio piece); final content review against the confidentiality checklist.
- **Dependencies:** Phases 1–5.
- **Acceptance:** all CI gates green; Lighthouse ≥ 95 all categories; 0 serious axe issues; backup restore tested; launch checklist signed off.

### Suggested shipping milestone

Phases 1–3 alone produce a **complete, deployable portfolio** (static content, terminal, arena). I recommend publishing after Phase 3, then adding the backend and admin (Phases 4–5) as a visible "v2". That gets you something to share sooner, and the v2 work becomes a story you can tell.
