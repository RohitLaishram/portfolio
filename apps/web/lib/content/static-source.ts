import { content, type ContentBundle } from '@dev-os/content';
import type { ContentSource, ExperienceEntry } from './source';

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function createStaticSource(bundle: ContentBundle = content): ContentSource {
  const published = () => bundle.projects.filter((p) => p.status === 'PUBLISHED').sort(byOrder);

  return {
    async getProfile() {
      return bundle.profile;
    },
    async getProjects(opts = {}) {
      return published().filter(
        (p) =>
          (opts.featured === undefined || p.featured === opts.featured) &&
          (opts.kind === undefined || p.kind === opts.kind),
      );
    },
    async getProject(slug) {
      return published().find((p) => p.slug === slug) ?? null;
    },
    async getExperience() {
      const projects = published();
      return [...bundle.positions].sort(byOrder).map((position): ExperienceEntry => {
        const organization = bundle.organizations.find((o) => o.id === position.organizationId);
        if (!organization) throw new Error(`Unknown organization ${position.organizationId}`);
        return {
          ...position,
          organization,
          projects: projects
            .filter((p) => p.positionId === position.id)
            .sort((a, b) => b.startDate.localeCompare(a.startDate)),
        };
      });
    },
    async getSkillGroups() {
      return [...bundle.skillGroups].sort(byOrder);
    },
    async getEducation() {
      return bundle.education;
    },
    async getCertifications() {
      return [...bundle.certifications].sort(byOrder);
    },
  };
}
