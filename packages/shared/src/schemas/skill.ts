import { z } from 'zod';
import { NonEmpty, Slug } from './common';

/** Where a skill was used — derived from real experience, never a self-rating. */
export const SkillLevel = z.enum(['PRODUCTION', 'PROJECT', 'FAMILIAR']);
export type SkillLevel = z.infer<typeof SkillLevel>;

export const Skill = z.object({
  name: NonEmpty,
  level: SkillLevel,
});
export type Skill = z.infer<typeof Skill>;

export const SkillGroup = z.object({
  id: Slug,
  name: NonEmpty,
  description: NonEmpty,
  order: z.number().int(),
  skills: z.array(Skill).min(1),
});
export type SkillGroup = z.infer<typeof SkillGroup>;
