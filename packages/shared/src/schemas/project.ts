import { z } from 'zod';
import { MonthDate, NonEmpty, PublishStatus, Slug } from './common';

export const ProjectKind = z.enum(['WORK', 'PERSONAL']);
export type ProjectKind = z.infer<typeof ProjectKind>;

export const KeyDecision = z.object({
  decision: NonEmpty,
  why: NonEmpty,
  tradeoff: NonEmpty,
});
export type KeyDecision = z.infer<typeof KeyDecision>;

/**
 * Case-study sections. Every section is optional: a section without verified
 * content is omitted from the page rather than padded with filler.
 */
export const ProjectSections = z.object({
  problem: NonEmpty.optional(),
  solution: NonEmpty.optional(),
  contributions: z.array(NonEmpty).optional(),
  architecture: NonEmpty.optional(),
  apiDesign: NonEmpty.optional(),
  decisions: z.array(KeyDecision).optional(),
  challenges: NonEmpty.optional(),
  outcome: z.array(NonEmpty).optional(),
  learned: NonEmpty.optional(),
});
export type ProjectSections = z.infer<typeof ProjectSections>;

export const Project = z.object({
  slug: Slug,
  title: NonEmpty,
  /** One-line problem → outcome used on cards. */
  tagline: NonEmpty,
  /** Short label shown above card titles ("Recruitment"). */
  category: NonEmpty,
  kind: ProjectKind,
  /** null for personal projects. */
  positionId: Slug.nullable(),
  role: NonEmpty,
  startDate: MonthDate,
  endDate: MonthDate.nullable(),
  teamSize: z.number().int().positive().optional(),
  clientLabel: NonEmpty.optional(),
  summary: NonEmpty,
  /** Resume-backed bullets. */
  highlights: z.array(NonEmpty).min(1),
  /** Skill names; each must exist in the skills catalogue. */
  stack: z.array(NonEmpty).min(1),
  sections: ProjectSections.default({}),
  repoUrl: z.url().optional(),
  liveUrl: z.url().optional(),
  featured: z.boolean().default(false),
  status: PublishStatus.default('PUBLISHED'),
  order: z.number().int(),
});
export type Project = z.infer<typeof Project>;
export type ProjectInput = z.input<typeof Project>;
