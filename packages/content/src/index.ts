import {
  Certification,
  Education,
  Organization,
  Position,
  Profile,
  Project,
  SkillGroup,
  type SkillLevel,
} from '@dev-os/shared';
import { z } from 'zod';
import { caseStudies } from './case-studies';
import { certifications, education, organizations, positions } from './experience';
import { profile } from './profile';
import { projects } from './projects';
import { skillGroups } from './skills';

type ProjectLike = { kind: string; positionId: string | null; stack: string[] };

/**
 * PRODUCTION: used in a full-time work project · PROJECT: internship or personal
 * project · FAMILIAR: listed on the resume without a project.
 */
export function deriveSkillLevel(
  skill: string,
  projectList: ProjectLike[],
  fullTimePositionIds: Set<string>,
): SkillLevel {
  const using = projectList.filter((p) => p.stack.includes(skill));
  if (using.some((p) => p.positionId && fullTimePositionIds.has(p.positionId))) return 'PRODUCTION';
  if (using.length > 0) return 'PROJECT';
  return 'FAMILIAR';
}

const fullTime = new Set(positions.filter((p) => p.type === 'FULL_TIME').map((p) => p.id));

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
    for (const slug of Object.keys(caseStudies)) {
      if (!c.projects.some((p) => p.slug === slug))
        ctx.addIssue({ code: 'custom', message: `Case study "${slug}" has no matching project` });
    }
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
  projects: projects.map((p) => ({ ...p, sections: caseStudies[p.slug] ?? p.sections ?? {} })),
  skillGroups: skillGroups.map((g) => ({
    ...g,
    skills: g.skills.map((sk) => ({
      name: sk.name,
      level: sk.level ?? deriveSkillLevel(sk.name, projects, fullTime),
    })),
  })),
  education,
  certifications,
});
