import type { SkillLevel } from '@dev-os/shared';

/**
 * Serializable snapshot of portfolio data for client-side OS features (terminal,
 * command palette). Built on the server from ContentSource and served as
 * /os-index.json, so the client never bundles the content package or zod.
 */
export type OsIndex = {
  profile: {
    name: string;
    role: string;
    headline: string;
    about: string[];
    location: string;
    email: string;
    socials: { label: string; url: string }[];
    /** null when no PDF is published yet. */
    resumePdf: string | null;
  };
  experience: {
    id: string;
    org: string;
    title: string;
    period: string;
    summary?: string;
    highlights: string[];
    projects: string[];
  }[];
  projects: {
    slug: string;
    title: string;
    tagline: string;
    period: string;
    kind: 'WORK' | 'PERSONAL';
    stack: string[];
  }[];
  skills: { group: string; skills: { name: string; level: SkillLevel }[] }[];
};
