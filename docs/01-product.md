# 01 — Product: PRD, Positioning, Sitemap, Journeys

> **Change (2026-11-29):** Code Arena (Bug Hunter, Predict the Output, Logic Sprint) was replaced by an Arena of three retro games: Snake, Stack (falling blocks) and Merge (sliding tiles). Mentions of challenges below are historical; the current design is in [03-architecture.md §7](03-architecture.md#7-arena-architecture).

## 1. Product Requirements Document

### 1.1 Problem

A two-page resume can't show _how_ an engineer thinks: how they break down a legacy system, why they chose a pattern, or whether they enjoy the craft. Most developer portfolios fail in one of two ways. Some are generic templates that are forgettable. Others are gimmicky "fake desktops" that hide basic information behind interaction.

### 1.2 Product

**Developer OS** is a personal portfolio website for Rohit Laishram. It's a conventional, fast, responsive site with an operating-system vocabulary: apps, windows, a terminal, a command palette and a status bar. It turns resume facts into engineering case studies and adds one signature interactive feature, **Code Arena**.

### 1.3 Goals (in priority order)

1. **Communicate value in 30 seconds**: role, years, core stack, specialty and contact, all above the fold.
2. **Prove engineering depth** through case studies that explain problems, decisions and trade-offs, not just stacks.
3. **Be memorable**: a terminal and Code Arena that are fun but optional.
4. **Be a portfolio piece in itself**: the codebase (Next.js + NestJS + Prisma monorepo) is public evidence of architecture skill.
5. **Be maintainable**: content is editable through an admin dashboard with no code changes.

### 1.4 Non-goals

- No draggable or resizable desktop windows, wallpapers or boot sequences that block content.
- No online IDE and no server-side execution of visitor code.
- No visitor accounts, leaderboards or comments (v1).
- No blog in v1. The schema leaves room for one later.
- No microservices.

### 1.5 Audiences

| Audience                        | Time spent | Wants                                                   | Primary path                           |
| ------------------------------- | ---------- | ------------------------------------------------------- | -------------------------------------- |
| Recruiter / talent partner      | 30–90 s    | Role fit, years, stack, location, resume PDF, contact   | Home → Resume                          |
| Engineering manager / tech lead | 3–8 min    | Depth: architecture, decisions, ownership, code quality | Home → Project case study → Experience |
| Developer community / peers     | 2–10 min   | Something interesting: Arena, terminal, source code     | Home → Arena / Terminal → GitHub       |
| Rohit (admin)                   | —          | Update content quickly and safely                       | /admin                                 |

### 1.6 Functional requirements

| ID  | Requirement                                                                                                       | Priority                 |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------------ |
| F1  | Home shows name, headline, 2-line bio, featured projects, stack, experience summary, resume and contact CTAs      | Must                     |
| F2  | Experience timeline: employer → role → projects nested, dates, stack, contributions                               | Must                     |
| F3  | Project case studies at `/projects/[slug]` using a fixed section template                                         | Must                     |
| F4  | Skills grouped by capability, each linked to the projects that used it                                            | Must                     |
| F5  | Resume page: inline PDF preview, download, last-updated date                                                      | Must                     |
| F6  | Contact form with validation, spam protection, success and error states; email/GitHub/LinkedIn links              | Must                     |
| F7  | Terminal app with real-data commands, history, tab completion                                                     | Should                   |
| F8  | Command palette (⌘K / Ctrl+K) to jump to any app or project                                                       | Should                   |
| F9  | Code Arena: Bug Hunter + Predict the Output, 3 difficulty levels, hints, explanations, score                      | Must (signature)         |
| F10 | Code Arena: Logic Sprint                                                                                          | Could (Phase 3b / later) |
| F11 | Admin: auth, CRUD for profile, experience, projects, skills, certifications, challenges; view contact submissions | Must (Phase 5)           |
| F12 | Content edits appear on the public site within ~1 minute, without a redeploy                                      | Should                   |

### 1.7 Non-functional requirements

- **Performance**: Lighthouse ≥ 95 on all categories (mobile). LCP < 2.0 s on 4G. Home JS ≤ 120 KB gzipped.
- **Accessibility**: WCAG 2.2 AA. Every feature is keyboard-operable, terminal included, and respects `prefers-reduced-motion`.
- **SEO**: SSR/SSG HTML, per-page metadata, OG images, `Person` + `CreativeWork` JSON-LD, sitemap.xml, robots.txt.
- **Resilience**: public pages render from cache even when the API is down.
- **Security**: public API read-only except contact and arena attempts (both rate-limited). Admin behind authenticated sessions.

### 1.8 Success measures (privacy-friendly analytics)

- Share of visitors who reach a case study or the resume.
- Resume downloads and contact submissions per month.
- Arena: challenges started vs. completed.

---

## 2. Personal Branding & Positioning

### 2.1 The thread in the resume

Three of the five experiences are about **modernising existing systems**:

- MagicBox: legacy PHP → ASP.NET Core + Next.js
- JH EPS: 56 SOAP operations → REST
- Genspark: workflow digitisation (reimbursement approvals)

Running alongside that is **AI integration**: MCP Forge (exposing databases to AI chatbots through the Model Context Protocol) and the OCI AI Foundations certification.

That combination is more distinctive than "full stack developer who knows React".

### 2.2 Positioning statement

> **Full Stack Developer who modernises legacy systems and builds AI-powered software.**
> Two years shipping production web apps and REST APIs with .NET, Node.js, React and Next.js, most recently LLM-backed tools for agentic workflows and AI-assisted code migration.

### 2.3 Headline options (pick one)

1. "I modernise legacy systems and build AI-powered software." _(recommended)_
2. "Full stack developer. Legacy in, modern out, AI along the way."
3. "Building the bridge between legacy systems and AI-native software."

### 2.4 Voice

- First person, plain and specific. Use verbs from the resume: migrated, rebuilt, integrated, enforced.
- No hype words ("passionate", "ninja", "cutting-edge") and no invented metrics.
- Use real numbers only where the resume supports them: 56 SOAP operations, 8-stage pipeline, 3 internal migration projects, 95%+ coverage, 5 roles, 3-stage approval.

### 2.5 Proof points available today (resume-backed)

| Proof                                                                                                                               | Source          |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 2 years at Celsior Technologies (Sep 2024–present)                                                                                  | Work experience |
| Migrated 56 legacy SOAP operations to REST for a financial institution; NUnit 95%+ coverage on migration layer                      | JH EPS          |
| Rebuilt 8-stage onboarding pipeline with stage-gated approvals; JobDiva integration                                                 | MagicBox        |
| Config-driven MCP server exposing any configured database as MCP tools for an AI chatbot; new data sources from configuration alone | MCP Forge       |
| Controller–Service–Repository backend, RBAC for 5 roles, 3-stage approval                                                           | Genspark        |
| Oracle Cloud Infrastructure AI Foundations Associate                                                                                | Certifications  |

---

## 3. Sitemap

```
/                         Home.app
/about                    About.app
/experience               Experience.app
/projects                 Projects.app (index)
/projects/magicbox        case study
/projects/mcp-forge       case study
/projects/jh-eps          case study
/projects/genspark        case study
/projects/korou-archive   case study (internship)
/projects/library-management  case study (personal, pending Q11)
/skills                   Skills.app
/arena                    Code Arena hub
/arena/bug-hunter         mode: level select → challenge runner
/arena/predict-output     mode
/arena/logic-sprint       mode (later)
/terminal                 Terminal.app (full screen; also available as an overlay everywhere)
/resume                   Resume.app
/contact                  Contact.app
/admin/login              (noindex)
/admin/...                dashboard (noindex) — see 02-design §3.10
/sitemap.xml /robots.txt /opengraph-image
```

**Global UI (every public page):** top menubar, ⌘K command palette, terminal overlay (backtick key), status bar footer, mobile dock.

**Merges I'm recommending:** none for v1. Resume and Contact stay separate because both are top recruiter actions and each deserves a URL you can share.

---

## 4. User Journeys

### J1 — Recruiter, 60 seconds, mobile

1. Opens a link from LinkedIn → Home.
2. Above the fold: name, headline, "2 yrs · .NET · Node · React/Next · AI", location, availability, and **Resume** and **Contact** buttons.
3. Scrolls once: four featured project cards with one-line outcomes.
4. Taps **Resume** in the dock → PDF preview → Download.
   **Success:** resume downloaded in ≤ 3 taps; no interaction puzzles.

### J2 — Engineering manager, 5 minutes, desktop

1. Home → clicks **JH EPS** card.
2. Case study: TL;DR → Problem → My role → Architecture diagram → Key decisions (table) → Challenges → Learned.
3. "Next project" → **MCP Forge** (config-driven MCP server).
4. Opens Experience to check the timeline and how project dates overlap.
5. Contact form or LinkedIn.
   **Success:** reads ≥ 1 full case study and leaves through Contact, LinkedIn or GitHub.

### J3 — Developer, curious

1. Home → notices `press \` to open terminal` hint, or the Arena teaser.
2. Plays one Predict-the-Output snippet inline on Home → "3 more like this in Arena".
3. Arena → Bug Hunter → Intermediate → 5 challenges, uses a hint, sees a score summary.
4. Runs `sudo hire rohit` in the terminal (easter egg) → contact.
5. Footer → "View source" on GitHub.
   **Success:** completes a challenge set; visits the repo.

### J4 — Keyboard / screen-reader user

1. Tab → "Skip to content" link.
2. Menubar links are standard `<a>` elements; ⌘K is optional.
3. Terminal output is an `aria-live="polite"` log; Arena answers are radio groups or buttons with clear labels.
   **Success:** every journey above can be completed without a mouse.

### J5 — Admin (Rohit)

1. `/admin/login` → email + password (+ TOTP, optional).
2. Dashboard: unread contact submissions, last content update.
3. Projects → edit MagicBox → save → the public page revalidates within about a minute.
4. Arena → add a challenge → preview → publish.
   **Success:** an edit is live without a code change or redeploy.

---

## 5. Content inventory (from resume → site)

| Resume item                                                      | Site location                 | Content gaps                       |
| ---------------------------------------------------------------- | ----------------------------- | ---------------------------------- |
| Summary                                                          | Home hero + About intro       | —                                  |
| Celsior Technologies, Junior Software Engineer, Sep 2024–present | Experience (employer node)    | —                                  |
| MagicBox (Feb 2026–present)                                      | Featured · case study         | Q5, Q6, Q9, Q10                    |
| MCP Forge (Dec 2025–Feb 2026)                                    | Featured · case study         | Q2, Q9                             |
| JH EPS (Apr–Jul 2025)                                            | Featured · case study         | Q3, Q5                             |
| Genspark (Sep 2024–Jan 2025)                                     | Case study                    | Q7, Q9                             |
| Korou Technologies internship (Mar–Jun 2024)                     | Experience + short case study | Q4                                 |
| Library Management System                                        | Projects (personal)           | Q11                                |
| Technical skills table                                           | Skills.app (re-grouped)       | —                                  |
| B.Tech CSE, Manipur Technical University, 2020–2024              | About + Experience            | Show CGPA? (optional, default: no) |
| OCI AI Foundations                                               | About + Skills + Resume       | Q13                                |

### Case-study content plan

Each case study uses the same template (02-design §3.5). For each one, here's what the resume supports **now** and what needs **your input**:

| Project       | Supported by resume                                                                                                                                                                                                                                                            | Needs your input                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **MagicBox**  | Legacy PHP → ASP.NET Core + Next.js; reverse-engineered undocumented logic; 8-stage pipeline; stage-gated approvals (branch head, candidate care, HR); JobDiva integration; templated emails per stage; Google Places autocomplete                                             | Coexistence approach; how stage permissions were modelled; biggest challenge; learnings           |
| **MCP Forge** | Config-driven MCP application; connects to any user-configured database and exposes it as MCP tools; new data source from configuration alone; external AI chatbot turns natural-language questions into queries returning live transaction, insurance and other business data | Language/framework, supported DB engines and count, query-safety approach (Q2); team vs solo (Q9) |
| **JH EPS**    | 56 SOAP ops → REST; business logic and data model mapping; JWT + RBAC; NUnit 95%+ coverage on migration layer; Swagger docs; team of 5                                                                                                                                         | Endpoint and role counts; how SOAP contracts were mapped to resources; testing approach details   |
| **Genspark**  | Expense reimbursement; Employee → Manager → Finance; Controller–Service–Repository; auth + RBAC for 5 roles; REST APIs; real-time claim status; NUnit; Swagger; Vue + ASP.NET Core 8 MVC + Web API                                                                             | Project nature (Q7); how "real-time" status was implemented                                       |
| **Korou**     | Flask archival backend; scraping YouTube/Twitter/news to cloud storage; web UI + admin dashboard; auth                                                                                                                                                                         | Counts (Q4); which cloud                                                                          |
