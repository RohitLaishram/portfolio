import { formatYearRange, type Project } from '@dev-os/shared';
import { AppCard, Container, PageHeader } from '@/components/primitives';
import { contentSource } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Projects',
  description:
    'Case studies: legacy PHP to ASP.NET Core migration, a config-driven MCP server, SOAP-to-REST for a financial institution, and more.',
  path: '/projects',
});

function ProjectGrid({ id, title, projects }: { id: string; title: string; projects: Project[] }) {
  if (projects.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <h2 id={id} className="font-mono text-mono-sm tracking-[0.06em] text-fg-muted uppercase">
        {title} <span className="text-fg-faint">({projects.length})</span>
      </h2>
      <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
        {projects.map((p) => (
          <li key={p.slug}>
            <AppCard
              href={`/projects/${p.slug}`}
              eyebrow={p.category}
              meta={formatYearRange(p.startDate, p.endDate)}
              title={p.title}
              summary={p.tagline}
              tags={p.stack}
              headingLevel="h3"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function ProjectsPage() {
  const projects = await contentSource.getProjects();
  const byNewest = (a: Project, b: Project) => b.startDate.localeCompare(a.startDate);

  return (
    <Container className="flex flex-col gap-16 pt-12">
      <PageHeader
        path="~/projects"
        title="Projects"
        intro="Production work at Celsior Technologies, an internship project, and personal builds. Each case study covers the problem, the approach and the architecture."
      />
      <ProjectGrid
        id="work"
        title="Work"
        projects={projects.filter((p) => p.kind === 'WORK').sort(byNewest)}
      />
      <ProjectGrid
        id="personal"
        title="Personal"
        projects={projects.filter((p) => p.kind === 'PERSONAL').sort(byNewest)}
      />
    </Container>
  );
}
