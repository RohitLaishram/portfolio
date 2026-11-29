import 'server-only';
import { formatPeriod } from '@dev-os/shared';
import { contentSource } from '@/lib/content';
import { isResumePdfAvailable } from '@/lib/resume';
import type { OsIndex } from './index-types';

export async function buildOsIndex(): Promise<OsIndex> {
  const [profile, experience, projects, skillGroups] = await Promise.all([
    contentSource.getProfile(),
    contentSource.getExperience(),
    contentSource.getProjects(),
    contentSource.getSkillGroups(),
  ]);
  return {
    profile: {
      name: profile.name,
      role: profile.role,
      headline: profile.headline,
      about: profile.about,
      location: profile.location,
      email: profile.email,
      socials: profile.socialLinks,
      resumePdf: isResumePdfAvailable(profile.resumeUrl) ? profile.resumeUrl : null,
    },
    experience: experience.map((e) => ({
      id: e.organization.id,
      org: e.organization.name,
      title: e.title,
      period: formatPeriod(e.startDate, e.endDate),
      ...(e.summary ? { summary: e.summary } : {}),
      highlights: e.highlights,
      projects: e.projects.map((p) => p.slug),
    })),
    projects: projects.map((p) => ({
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      period: formatPeriod(p.startDate, p.endDate),
      kind: p.kind,
      stack: p.stack,
    })),
    skills: skillGroups.map((g) => ({
      group: g.name,
      skills: g.skills.map((s) => ({ name: s.name, level: s.level })),
    })),
  };
}
