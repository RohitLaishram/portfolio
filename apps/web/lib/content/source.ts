import type {
  Certification,
  Education,
  Organization,
  Position,
  Profile,
  Project,
  SkillGroup,
} from '@dev-os/shared';

export type ExperienceEntry = Position & {
  organization: Organization;
  projects: Project[];
};

/**
 * The single data boundary for pages (docs/03-architecture.md §2).
 * Phase 1–3: StaticSource (packages/content). Phase 4+: ApiSource (NestJS).
 */
export interface ContentSource {
  getProfile(): Promise<Profile>;
  getProjects(opts?: { featured?: boolean; kind?: Project['kind'] }): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
  getExperience(): Promise<ExperienceEntry[]>;
  getSkillGroups(): Promise<SkillGroup[]>;
  getEducation(): Promise<Education[]>;
  getCertifications(): Promise<Certification[]>;
}
