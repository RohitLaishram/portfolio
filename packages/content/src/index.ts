import {
  Certification,
  Education,
  Organization,
  Position,
  Profile,
  Project,
  SkillGroup,
} from '@dev-os/shared';
import { z } from 'zod';
import { certifications, education, organizations, positions } from './experience';
import { profile } from './profile';
import { projects } from './projects';
import { skillGroups } from './skills';

export const ContentBundle = z
  .object({
    profile: Profile,
    organizations: z.array(Organization),
    positions: z.array(Position),
    projects: z.array(Project),
    skillGroups: z.array(SkillGroup),
    education: z.array(Education),
    certifications: z.array(Certification),
  })
  .superRefine((c, ctx) => {
    const orgIds = new Set(c.organizations.map((o) => o.id));
    const positionIds = new Set(c.positions.map((p) => p.id));
    const skillNames = new Set(c.skillGroups.flatMap((g) => g.skills.map((s) => s.name)));
    const slugs = new Set<string>();

    for (const p of c.positions) {
      if (!orgIds.has(p.organizationId))
        ctx.addIssue({
          code: 'custom',
          message: `Position ${p.id}: unknown organization ${p.organizationId}`,
        });
    }
    for (const p of c.projects) {
      if (slugs.has(p.slug))
        ctx.addIssue({ code: 'custom', message: `Duplicate project slug ${p.slug}` });
      slugs.add(p.slug);
      if (p.positionId && !positionIds.has(p.positionId))
        ctx.addIssue({
          code: 'custom',
          message: `Project ${p.slug}: unknown position ${p.positionId}`,
        });
      if (p.kind === 'WORK' && !p.positionId)
        ctx.addIssue({
          code: 'custom',
          message: `Project ${p.slug}: WORK projects need a positionId`,
        });
      if (p.endDate && p.endDate < p.startDate)
        ctx.addIssue({ code: 'custom', message: `Project ${p.slug}: ends before it starts` });
      for (const s of p.stack) {
        if (!skillNames.has(s))
          ctx.addIssue({
            code: 'custom',
            message: `Project ${p.slug}: stack item "${s}" missing from skills`,
          });
      }
    }
  });
export type ContentBundle = z.infer<typeof ContentBundle>;

/** Parsed, validated content. Throws at import time if content is invalid. */
export const content: ContentBundle = ContentBundle.parse({
  profile,
  organizations,
  positions,
  projects,
  skillGroups,
  education,
  certifications,
});
