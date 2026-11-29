# 02 — Design: Wireframes, Design System, Page Specs

> **Change (2026-11-29):** Code Arena (Bug Hunter, Predict the Output, Logic Sprint) was replaced by an Arena of three retro games: Snake, Stack (falling blocks) and Merge (sliding tiles). Mentions of challenges below are historical; the current design is in [03-architecture.md §7](03-architecture.md#7-arena-architecture).

## 1. Design concept: "OS vocabulary, website ergonomics"

The OS metaphor appears in **chrome and language**, never in navigation mechanics:

| OS idea    | How it appears                                                               | What we deliberately avoid             |
| ---------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| Apps       | Each section is an "app" (`Projects.app`) with a consistent window header    | Desktop icons you must double-click    |
| Windows    | Content panels with a thin title bar showing a path (`~/projects/jh-eps.md`) | Dragging, minimising, z-index juggling |
| Menubar    | Fixed top nav with normal links                                              | Hidden menus                           |
| Dock       | Mobile bottom tab bar                                                        | Animated magnifying dock on desktop    |
| Terminal   | Optional overlay plus full page                                              | Terminal as the _only_ navigation      |
| Spotlight  | ⌘K command palette                                                           | —                                      |
| Status bar | Footer: availability, local time in IST, build hash                          | Fake CPU/RAM meters                    |

**Signature detail:** window title bars use **three muted 6px grey dots**, not red/yellow/green traffic lights. They read as "OS" without copying macOS. The active app's dot is lime.

---

## 2. Visual design system

### 2.1 Color tokens (dark-first; light theme deferred, but tokens allow it)

```css
:root {
  --bg: #0b0c0d; /* page */
  --surface-1: #111315; /* windows, cards */
  --surface-2: #171a1c; /* hover, inputs, code blocks */
  --surface-3: #1e2225; /* pressed, selected */
  --border: #24282b; /* default 1px hairline */
  --border-strong: #33393d; /* hover / focus-within */
  --text: #e7e9ea; /* primary  ~15.8:1 on bg */
  --text-muted: #a0a6ab; /* secondary ~7.6:1 */
  --text-faint: #838a90; /* meta, placeholders — ≥4.5:1 on every surface (raised from #6e757a in Phase 2) */
  --accent: #b5f23d; /* lime — links, active, focus, primary button */
  --accent-hover: #c7f76a;
  --accent-ink: #0b0c0d; /* text on accent */
  --accent-soft: rgb(181 242 61 / 0.1); /* selected bg, tags */
  --danger: #ff6b6b;
  --warning: #f2c94c;
  --success: var(--accent);
}
```

Rules: accent covers ≤ 5% of any screen. No gradients except one 1px `--accent-soft` top border on the hero window. Glow is limited to the focus ring (`0 0 0 2px var(--bg), 0 0 0 4px var(--accent)`).

### 2.2 Typography

- **Sans: Geist Sans.** **Mono: Geist Mono.** Both load through `next/font` (self-hosted, no layout shift).
- Mono is used for: eyebrows, paths, metadata, dates, tags, terminal, code, status bar. Sans is for everything else. This contrast carries the "developer product" feel without decoration.

| Token   | Size / line-height            | Weight | Use                  |
| ------- | ----------------------------- | ------ | -------------------- |
| display | 56/60 (mobile 36/40), −0.03em | 600    | Home H1 only         |
| h1      | 40/44 (mobile 30/36), −0.02em | 600    | Page titles          |
| h2      | 28/34                         | 600    | Section titles       |
| h3      | 20/28                         | 600    | Card titles          |
| body-lg | 18/30                         | 400    | Lead paragraphs      |
| body    | 16/26                         | 400    | Default              |
| small   | 14/22                         | 400    | Secondary            |
| mono-sm | 13/20, +0.01em                | 500    | Eyebrows, tags, meta |
| mono-xs | 12/16, uppercase, +0.06em     | 500    | Labels in status bar |

Measure: prose max-width 68ch.

### 2.3 Spacing, layout, radius, elevation

- 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Container: max 1200px; gutters 16px (mobile) / 24px (tablet) / 32px (desktop).
- Grid: 12 columns desktop, 6 tablet, 4 mobile; gap 24px (16px mobile).
- Section rhythm: 96px between home sections (64px mobile).
- Radius: 6px controls · 10px cards · 12px windows · 999px pills.
- Elevation: borders, not shadows. Only overlays (palette, terminal overlay, dialogs) get `0 24px 64px rgb(0 0 0 / .5)`.

### 2.4 Motion (Framer Motion, restrained)

| Token | Value                    | Use                |
| ----- | ------------------------ | ------------------ |
| fast  | 120ms                    | hover color/border |
| base  | 200ms                    | reveal, tab switch |
| slow  | 320ms                    | overlay open/close |
| ease  | `cubic-bezier(.2,0,0,1)` | everything         |

Allowed: fade + 8px rise on first scroll into view (once), overlay scale 0.98 → 1, shared-layout underline on the active nav item, terminal cursor blink (CSS).
Not allowed: parallax, typewriter hero text, staggered card cascades longer than 300ms, cursor followers, particle backgrounds.
`prefers-reduced-motion`: all transforms off; opacity fades ≤ 120ms.

### 2.5 Core components

| Component        | Spec                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Window`         | `surface-1`, 1px `border`, radius 12. Title bar is 36px: three dots (left), mono-sm path (centre-left), optional actions (right), bottom hairline. Body padding 24/32.                                                                     |
| `AppCard`        | Clickable `<a>` card. Top row: mono-sm `APP` label + period. h3 title. 2-line summary. Stack row (max 4 tags + "+n"). Bottom: "Read case study →". Hover: border → `border-strong`, arrow moves 2px, bg → `surface-2`. Focus: accent ring. |
| `Tag`            | mono-sm, 22px tall, 1px border, radius 6, `text-muted`. Variant `accent` uses `accent-soft` bg + accent text.                                                                                                                              |
| `Button`         | Primary: accent bg, accent-ink text, 40px tall. Secondary: 1px border, text color. Ghost: text only, mono, with `>` prefix.                                                                                                                |
| `MetaList`       | Two-column `dl`: mono-xs labels / body values. Used in neofetch card and case-study header.                                                                                                                                                |
| `CodeBlock`      | `surface-2`, radius 10, line numbers in `text-faint`, Shiki highlighting with a custom muted theme (keywords in accent, strings `#9FD3C7`, comments `text-faint`). Lines can be selectable (for Bug Hunter).                               |
| `Timeline`       | 1px vertical rule; 9px node (accent if current); date in mono left column on desktop, above title on mobile.                                                                                                                               |
| `StatusBar`      | 32px, mono-xs, top hairline. Left: `● available` (or hidden). Centre: `Delhi NCR · 14:32 IST`. Right: `build a1b2c3d · source ↗`.                                                                                                          |
| `CommandPalette` | Centered 640px overlay, input + grouped results (Apps, Projects, Actions), ↑↓ Enter Esc. Built on `cmdk`.                                                                                                                                  |
| `Toast`          | Bottom-right, surface-1, 1px border, for form/arena feedback.                                                                                                                                                                              |

### 2.6 Iconography and imagery

- Lucide icons, 16/20px, 1.5px stroke.
- No stock images. Project visuals are **architecture diagrams** (inline SVG drawn with the design tokens) and, where allowed, cropped/blurred UI screenshots.
- OG images generated with `next/og`: dark bg, mono path, title, lime underline.

---

## 3. Page-by-page specifications

### 3.0 Global chrome

**Menubar (desktop ≥ 1024px), 56px tall, sticky, `bg` at 80% opacity + backdrop blur 8px, bottom hairline.**

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ▍rohit@dev-os   Home  About  Experience  Projects  Skills  Arena   ⌘K  [Resume] │
└───────────────────────────────────────────────────────────────────────────────┘
```

- Logo: mono `rohit@dev-os` + blinking 2px lime block cursor; links to `/`.
- Active link: text color + 1px lime underline (shared layout animation).
- `⌘K` chip opens the palette. `[Resume]` is a secondary button.
- Terminal and Contact live in the palette, the dock and the footer. This keeps the menubar to 6 items.

**Tablet (640–1023px):** logo + ⌘K + menu button → full-height sheet "App Launcher" (2-col grid of app tiles).

**Mobile (< 640px):** slim top bar (logo + ⌘K icon) and a **bottom dock**, 64px plus safe area:
`Home · Projects · Arena · Terminal · More` (More → sheet with About, Experience, Skills, Resume, Contact).

**Terminal overlay:** press `` ` `` on any page (unless focus is in an input) or choose "Open terminal" in the palette. It's a bottom drawer, 50vh on desktop and full screen on mobile, and Esc closes it.

**Footer:** short sitemap columns + social links + StatusBar.

---

### 3.1 Home.app — wireframe (desktop)

```
┌ menubar ──────────────────────────────────────────────────────────────────────┐
│                                                                               │
│ ┌ ● ● ●  ~/home ───────────────────────────────────────────────────────────┐  │
│ │                                                  ┌ ~/sys/info ────────────┐│ │
│ │  ROHIT LAISHRAM — FULL STACK DEVELOPER   (mono)  │ role     Full Stack Dev ││ │
│ │                                                  │ exp      2 yrs          ││ │
│ │  I modernise legacy systems and                  │ backend  .NET · Node    ││ │
│ │  build AI-powered software.        (display)     │ frontend React · Next   ││ │
│ │                                                  │ ai       OpenAI · Azure ││ │
│ │  Two years shipping production web apps and      │          AI · Claude    ││ │
│ │  REST APIs at Celsior Technologies — .NET, Node, │ cert     OCI AI Found.  ││ │
│ │  React/Next.js, and LLM-backed tools.  (body-lg) │ loc      Delhi NCR, IN  ││ │
│ │                                                  │ status   ● open to work ││ │
│ │  [ View projects ]  [ Resume ↓ ]  > open terminal└────────────────────────┘│ │
│ └──────────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│ 01 / SELECTED WORK (mono eyebrow)                         All projects →      │
│ ┌ AppCard: MagicBox ──────────┐ ┌ AppCard: MCP Forge ─────────┐               │
│ │ RECRUITMENT · 2026–now      │ │ AI · MCP · 2025–26           │               │
│ │ Legacy PHP → .NET + Next.js │ │ Config-driven MCP server:    │               │
│ │ 8-stage onboarding pipeline │ │ databases → AI chatbot tools │               │
│ │ [ASP.NET] [Next.js] [SQL]   │ │ [MCP] [LLM tool calling]     │               │
│ └─────────────────────────────┘ └──────────────────────────────┘               │
│ ┌ AppCard: JH EPS ────────────┐ ┌ AppCard: Genspark ──────────┐               │
│ │ 56 SOAP ops → REST, 95%+    │ │ Employee → Manager → Finance │               │
│ │ NUnit coverage              │ │ reimbursement workflow       │               │
│ └─────────────────────────────┘ └──────────────────────────────┘               │
│                                                                               │
│ 02 / EXPERIENCE                                     Full timeline →           │
│  2024–now ●  Celsior Technologies — Junior Software Engineer                  │
│              MagicBox · MCP Forge · JH EPS · Genspark                         │
│  2024     ○  Korou Technologies — Software Development Intern                 │
│  2020–24  ○  B.Tech CSE — Manipur Technical University                        │
│                                                                               │
│ 03 / STACK                                              Skills.app →          │
│  ┌ Backend ─────┐ ┌ Frontend ────┐ ┌ AI & Agents ─┐ ┌ Data & Cloud ┐          │
│  │ C# / ASP.NET │ │ React        │ │ OpenAI       │ │ SQL Server   │          │
│  │ Core 8       │ │ Next.js      │ │ Azure OpenAI │ │ MongoDB      │          │
│  │ Node/Express │ │ TypeScript   │ │ AI Foundry   │ │ MySQL        │          │
│  │ Python/Flask │ │ Vue.js       │ │ Claude API   │ │ Azure · GCP  │          │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                               │
│ 04 / CODE ARENA                                                               │
│ ┌ ● ● ●  ~/arena/predict-output ──────────────────────────────────────────┐   │
│ │ What does this print?                         JavaScript · beginner     │   │
│ │  1  console.log([1, 2, 3].map(parseInt));                               │   │
│ │  ( ) [1, 2, 3]   ( ) [1, NaN, NaN]   ( ) [NaN, NaN, NaN]   ( ) TypeError│   │
│ │                                         [ Check ]   Play more in Arena →│   │
│ └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                               │
│ ┌ CTA strip ───────────────────────────────────────────────────────────────┐  │
│ │ Hiring for a full stack or AI-integration role?   [ Contact ]  GitHub ↗  │  │
│ └──────────────────────────────────────────────────────────────────────────┘  │
│ footer + status bar                                                           │
└───────────────────────────────────────────────────────────────────────────────┘
```

**Mobile:** the hero window drops its title bar dots and keeps the path. The sys/info card moves below the CTAs as a 2-col `MetaList`. CTAs stack full-width (primary first). Project cards become a single column. The stack is a 2×2 grid. The Arena teaser uses full-width options.

**30-second test:** the first viewport (desktop and 390×844 mobile) must contain name, role, headline, years, core stack, location/status, and Resume + Projects CTAs.

**Data:** profile, featured projects (`featured=true`, ordered), experiences (summary), skill categories (top 4 items each), one `homepage=true` arena challenge.

---

### 3.2 About.app

Layout: single 68ch column with a sticky right-side "On this page" index on desktop.

1. **Intro window** `~/about/README.md`: 3 short paragraphs drafted from the resume summary, plus optional photo (Q18) at 120px with radius 12 and a 1px border.
2. **Journey**: 4 milestone rows: B.Tech (2020) → Korou internship (2024) → Celsior, enterprise .NET (2024–25) → AI/LLM products (2025–now). Each row is one sentence.
3. **Engineering interests**: 4 tiles (Software architecture · Legacy modernisation · AI integration & agentic systems · Building useful products). Each has a 2-line description _written by you_.
4. **How I work (technical philosophy)**: 3–5 principles. _Needs your input._ I'll provide prompts, not invented beliefs.
5. **Currently learning**: a list rendered as `$ cat now.txt` with a "last updated" date, editable in admin.
6. **Education & certifications**: compact cards with verification links (Q13).

### 3.3 Experience.app

- Header: h1 "Experience", mono sub "2 yrs professional · 1 internship".
- **Filter chips** (optional, client-side): All · Backend · Full stack · AI.
- **Timeline**, grouped by employer:
  ```
  ● Celsior Technologies · Junior Software Engineer · Noida · Sep 2024 – Present
     ├─ MagicBox        Full Stack        Feb 2026 – Present   [ASP.NET Core][Next.js]…
     │    • 4 resume bullets
     │    Case study →
     ├─ MCP Forge       Full Stack        Dec 2025 – Feb 2026
     ├─ JH EPS          Backend Engineer  Apr 2025 – Jul 2025  · Team of 5
     └─ Genspark        Full Stack        Sep 2024 – Jan 2025
  ○ Korou Technologies · Software Development Intern · Imphal · Mar – Jun 2024
  ○ Manipur Technical University · B.Tech CSE · 2020 – 2024
  ```
- Each project row is a disclosure (`<details>`-style, animated height). It's collapsed by default on mobile and expanded on desktop for the two most recent.
- Right rail (desktop): "Overlapping projects" note where project dates overlap (e.g. MagicBox started while MCP Forge was finishing).

### 3.4 Projects.app (index)

- h1 + one-line intro. Segmented control: `Work · Personal`.
- Grid of `AppCard`s (2-col desktop, 1-col mobile), sorted by end date desc.
- Each card: category label, period, title, one-line problem→outcome, 4 tags, "Read case study →".

### 3.5 Project case study `/projects/[slug]`

Layout: 8-col article + 4-col sticky rail (desktop). Single column on mobile, with the rail turned into a collapsible "Overview" block at the top.

```
┌ ● ● ●  ~/projects/jh-eps.md ───────────────────────────────────────────────┐
│ ← Projects                                                                 │
│ JH EPS — SOAP to REST API Migration                     (h1)               │
│ Migrating 56 legacy SOAP operations to secured REST endpoints (body-lg)    │
├───────────────────────────────────────────────┬────────────────────────────┤
│ 01 TL;DR (3 bullets)                          │ RAIL                       │
│ 02 Problem                                    │ role   Backend Engineer    │
│ 03 Solution                                   │ period Apr–Jul 2025        │
│ 04 My contributions                           │ team   5                   │
│ 05 Architecture  [inline SVG diagram]         │ client Financial inst.     │
│ 06 API & data design (where appropriate)      │ stack  [C#][ASP.NET][SQL]  │
│ 07 Key decisions  (table: decision/why/trade) │ ───────────────            │
│ 08 Challenges & trade-offs                    │ On this page (scrollspy)   │
│ 09 Outcome (resume-backed facts only)         │                            │
│ 10 What I learned                             │                            │
├───────────────────────────────────────────────┴────────────────────────────┤
│ ← Genspark                                          MCP Forge →            │
└────────────────────────────────────────────────────────────────────────────┘
```

- Sections are optional per project. Empty sections don't render, so we never pad with filler.
- Diagram: inline SVG, generalized boxes (Client → API → DB, external integrations dashed), `aria-label` + text description below.
- A "Confidentiality note" line where applicable: "Details generalized to respect client confidentiality."

### 3.6 Skills.app

Grouped by **capability**, not alphabet. Each group is a window with a 1-line description and rows:

| Group                   | Items (from resume)                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Backend & APIs          | C#, ASP.NET Core 8 (MVC + Web API), Node.js, Express.js, Python, Flask                                                     |
| Frontend                | TypeScript, JavaScript (ES6+), React.js, Next.js, Vue.js, HTML5, CSS3                                                      |
| AI & Agents             | Model Context Protocol (MCP), OpenAI API, Azure OpenAI, Azure AI Foundry, Claude API, LLM tool calling, prompt engineering |
| Architecture & Security | REST API design, SOAP-to-REST migration, layered/repository architecture, JWT, RBAC                                        |
| Data                    | SQL Server, MongoDB, MySQL                                                                                                 |
| Cloud                   | Microsoft Azure, Azure Blob Storage, Google Cloud Platform                                                                 |
| Quality & Tooling       | NUnit, Swagger/OpenAPI, Postman, Git, GitHub, GitLab, GitHub Copilot                                                       |
| Also familiar           | Go                                                                                                                         |

Each row: skill name · "Used in" project chips (linking to case studies) · _no_ percentage bars or star ratings (they're meaningless and invite scrutiny). Optional context label: `production` / `project` / `familiar`, derived from where the skill was used.

### 3.7 Terminal.app

- Full-page window `~/terminal` (same component as the overlay).
- Prompt: `rohit@dev-os:~$` (path in accent). Output is mono 14/22.
- On open, print a 2-line welcome + "Type `help` to get started." No ASCII-art banner wall.
- Features: history (↑/↓), Tab completion, Ctrl+L clear, clickable links in output, `Esc` closes overlay.
- Commands: see 03-architecture §5.
- Mobile: tappable command chips above the input (`help`, `projects`, `contact`) because typing on phones is painful.

### 3.8 Code Arena

**Hub `/arena`:**

- Intro line + local score summary (`12 / 30 solved · best streak 5`), stored in localStorage with a "Reset progress" option.
- Mode cards: Bug Hunter, Predict the Output, Logic Sprint (marked "Coming soon" until built).
- Each card shows 3 difficulty pills with progress (`Beginner 4/5`).

**Runner `/arena/[mode]?level=beginner`:**

```
┌ ● ● ●  ~/arena/bug-hunter · intermediate · 2 / 5 ─────────── score 1 ──┐
│ Prompt: "This should return the total price. Click the buggy line."    │
│ ┌ CodeBlock (TypeScript) ─────────────────────────────────────────────┐│
│ │ 1 async function total(ids: string[]) {                             ││
│ │ 2   let sum = 0;                                                    ││
│ │ 3   ids.forEach(async (id) => { sum += await getPrice(id); });  ◀ sel││
│ │ 4   return sum;                                                     ││
│ │ 5 }                                                                 ││
│ └─────────────────────────────────────────────────────────────────────┘│
│ [ 💡 Hint (1/2) ]                         [ Skip ]  [ Submit answer ]  │
├────────────────────────────────────────────────────────────────────────┤
│ ✓ Correct — forEach ignores the returned promises, so `return sum`     │
│   runs before any await resolves and returns 0. Use for…of or          │
│   Promise.all.                                       [ Next → ]        │
└────────────────────────────────────────────────────────────────────────┘
```

- Bug Hunter: lines are buttons (`aria-pressed`), keyboard ↑/↓ + Space to select.
- Predict the Output: radio group (multiple choice) or a mono text input (normalized exact match) for advanced levels.
- Hints cost 0.5 points. Showing the answer scores 0.
- Completion screen: score, time, per-challenge recap with explanations, "Try next level", and a copyable share text (no image generation).

### 3.9 Resume.app

- Window `~/resume.pdf`: an inline PDF preview (`<object>` with an image fallback for iOS) on desktop. On mobile, a large "Download PDF" button plus a key-facts summary instead of the cramped embed.
- Actions: Download, Open in new tab, "Last updated: <date>".
- Links: GitHub, LinkedIn, Email. The phone number appears only inside the PDF (Q15).

### 3.10 Contact.app

- Two columns: form (left 7 cols) and direct links (right 5 cols).
- Fields: name, email, reason (select: Job opportunity · Freelance · Collaboration · Just saying hi), message (20–2000 chars). Plus a hidden honeypot and a Cloudflare Turnstile widget (invisible mode).
- States: idle → submitting (button spinner, fields disabled) → success (inline window "Message sent. I usually reply within 2 days." — _confirm wording_) → error (inline alert, input preserved, "Email me directly instead" link).
- Validation shows on blur and submit; errors are linked via `aria-describedby`.

### 3.11 Admin dashboard (`/admin`, noindex)

- Layout: 240px left sidebar (Dashboard, Profile, Experience, Projects, Skills, Certifications, Arena, Messages, Settings) + content area. Same tokens, denser (body 14px).
- **Dashboard:** cards for unread messages, published/draft counts, last revalidation time.
- **List pages:** table (title, status, updated, order handle) with drag-to-reorder and Publish/Unpublish toggles.
- **Editors:** form sections that mirror the public template. Markdown fields use a textarea + live preview (no heavy WYSIWYG). Stack uses a multi-select from the Skills table.
- **Arena editor:** code field (mono textarea), language select, type-specific answer builder (choose buggy lines, options plus the correct one), hints list, explanation, and a "Preview as visitor" pane.
- **Messages:** inbox list + detail. Mark read/archived. No reply-from-admin (reply from your email client).
- Every save shows a toast with the result. Validation errors appear inline next to their fields.

### 3.12 System states (all pages)

| State           | Design                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| Loading         | Skeletons that match the card/window shapes (`surface-2` blocks, no shimmer under reduced motion)      |
| Empty           | Mono message in a window, e.g. `$ ls ~/projects → (empty)` + action                                    |
| Error (section) | Inline window with `exit code 1`-style title, human message, Retry                                     |
| 404             | Terminal-styled: `bash: /foo: No such file or directory` + links to Home/Projects + search via palette |
| 500             | Same style, plus "Report issue" mailto                                                                 |
| Offline API     | Public pages still render from the ISR cache. Contact shows "Temporarily unavailable — email me".      |
