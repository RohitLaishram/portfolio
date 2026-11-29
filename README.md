# Developer OS

Personal portfolio of Rohit Laishram: a conventional, fast website with an operating-system vocabulary (apps, windows, terminal, status bar).

Planning docs live in [`docs/`](docs/README.md).

## Stack

| Layer         | Choice                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| Web           | Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Motion · Shiki   |
| Contracts     | Zod schemas in `packages/shared`, shared by web, content and (later) API  |
| Content       | Typed, validated seed data in `packages/content` (from the resume)        |
| API (Phase 4) | NestJS · Prisma · PostgreSQL                                              |
| Tooling       | pnpm workspaces · Turborepo · ESLint · Prettier · Vitest · GitHub Actions |

## Layout

```
apps/web            Next.js site (public pages; /admin in Phase 5)
packages/shared     zod schemas, inferred types, formatters
packages/content    resume-backed content, validated at import time
packages/config     shared tsconfig + eslint presets
docs/               PRD, design system, architecture, roadmap
```

## Getting started

```bash
corepack enable          # once: puts pnpm on PATH (pinned in package.json)
pnpm install
pnpm dev                 # http://localhost:3000
```

Design-system showcase (dev only): http://localhost:3000/dev/components

| Command                                      | What it does                   |
| -------------------------------------------- | ------------------------------ |
| `pnpm dev`                                   | Run all apps in dev mode       |
| `pnpm build`                                 | Production build               |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Quality gates (also run in CI) |
| `pnpm format`                                | Prettier                       |

## Environment variables (web)

| Variable                | Purpose                                      | Default                 |
| ----------------------- | -------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_SITE_URL`  | Canonical URL for metadata                   | `http://localhost:3000` |
| `NEXT_PUBLIC_REPO_URL`  | Shows a "source ↗" link in the status bar    | unset (hidden)          |
| `VERCEL_GIT_COMMIT_SHA` | Build hash in the status bar (set by Vercel) | `dev`                   |
