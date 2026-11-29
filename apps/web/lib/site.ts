export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /** Short commit hash shown in the status bar (Vercel injects the SHA at build time). */
  build: (process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev').slice(0, 7),
  /** Optional public repository link for the status bar's "source" link. */
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL,
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
} as const;
