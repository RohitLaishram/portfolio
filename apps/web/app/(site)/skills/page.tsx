import type { SkillLevel } from '@dev-os/shared';
import Link from 'next/link';
import { Container, PageHeader, Tag, Window } from '@/components/primitives';
import { contentSource } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Skills',
  description:
    'Skills grouped by capability — backend & APIs, frontend, AI & agents, architecture, data, cloud — each linked to the projects where it was used.',
  path: '/skills',
});

const levelLabel: Record<SkillLevel, string> = {
  PRODUCTION: 'production',
  PROJECT: 'project',
  FAMILIAR: 'familiar',
};

export default async function SkillsPage() {
  const [groups, projects] = await Promise.all([
    contentSource.getSkillGroups(),
    contentSource.getProjects(),
  ]);
  const usedIn = (skill: string) => projects.filter((p) => p.stack.includes(skill));

  return (
    <Container className="flex flex-col gap-12 pt-12">
      <PageHeader
        path="~/skills"
        title="Skills"
        intro="Grouped by what they’re for. No percentage bars — instead, each skill links to where I’ve used it."
      >
        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-small text-fg-muted">
          <div className="flex items-center gap-2">
            <dt>
              <Tag variant="accent">production</Tag>
            </dt>
            <dd>used in a professional project</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <Tag>project</Tag>
            </dt>
            <dd>internship or personal project</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>
              <Tag>familiar</Tag>
            </dt>
            <dd>on my resume, no case study yet</dd>
          </div>
        </dl>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((group) => (
          <Window
            key={group.id}
            path={`~/skills/${group.id}`}
            aria-labelledby={`g-${group.id}`}
            flush
          >
            <div className="border-b border-line px-6 py-4">
              <h2 id={`g-${group.id}`} className="text-h3 font-semibold">
                {group.name}
              </h2>
              <p className="text-small text-fg-muted">{group.description}</p>
            </div>
            <ul>
              {group.skills.map((skill) => {
                const projectsUsing = usedIn(skill.name);
                return (
                  <li
                    key={skill.name}
                    className="flex flex-col gap-2 border-b border-line px-6 py-3 last:border-b-0 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="flex items-center gap-3 sm:w-56 sm:shrink-0">
                      <span className="text-small font-medium">{skill.name}</span>
                      <Tag variant={skill.level === 'PRODUCTION' ? 'accent' : 'default'}>
                        {levelLabel[skill.level]}
                      </Tag>
                    </span>
                    {projectsUsing.length > 0 ? (
                      <span className="flex flex-wrap gap-x-3 gap-y-1 text-small">
                        <span className="sr-only">Used in:</span>
                        {projectsUsing.map((p) => (
                          <Link
                            key={p.slug}
                            href={`/projects/${p.slug}`}
                            className="text-fg-muted hover:text-accent"
                          >
                            {p.title}
                          </Link>
                        ))}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </Window>
        ))}
      </div>
    </Container>
  );
}
