import { formatPeriod } from '@dev-os/shared';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Container, JsonLd, MetaList, TagList, Window } from '@/components/primitives';
import { ArchitectureDiagram } from '@/components/sections/ArchitectureDiagram';
import { contentSource } from '@/lib/content';
import { pageMetadata, projectJsonLd } from '@/lib/seo';

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await contentSource.getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const project = await contentSource.getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.tagline,
    path: `/projects/${slug}`,
  });
}

type Section = { id: string; title: string; body: ReactNode };

function Prose({ children }: { children: ReactNode }) {
  return <p className="max-w-[68ch] text-body text-fg-muted">{children}</p>;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex max-w-[68ch] flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-body text-fg-muted">
          <span aria-hidden="true" className="mt-[0.7rem] h-px w-3 shrink-0 bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const { slug } = await params;
  const [project, all, profile] = await Promise.all([
    contentSource.getProject(slug),
    contentSource.getProjects(),
    contentSource.getProfile(),
  ]);
  if (!project) notFound();

  const s = project.sections;
  // Only sections with verified content render — nothing is padded with filler.
  const candidates: (Section | false | 0 | '' | undefined)[] = [
    s.problem && { id: 'problem', title: 'Problem', body: <Prose>{s.problem}</Prose> },
    s.solution && { id: 'solution', title: 'Solution', body: <Prose>{s.solution}</Prose> },
    {
      id: 'contributions',
      title: 'My contributions',
      body: <Bullets items={s.contributions ?? project.highlights} />,
    },
    s.architecture && {
      id: 'architecture',
      title: 'Architecture',
      body: (
        <div className="flex flex-col gap-6">
          <Prose>{s.architecture.summary}</Prose>
          {s.architecture.diagram ? (
            <div className="rounded-card border border-line bg-bg p-4 md:p-6">
              <ArchitectureDiagram diagram={s.architecture.diagram} />
            </div>
          ) : null}
        </div>
      ),
    },
    s.apiDesign && {
      id: 'api-design',
      title: 'API & data design',
      body: <Prose>{s.apiDesign}</Prose>,
    },
    s.decisions?.length && {
      id: 'decisions',
      title: 'Key decisions',
      body: (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-small">
            <thead className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
              <tr>
                <th className="border-b border-line py-2 pr-4 font-medium">Decision</th>
                <th className="border-b border-line py-2 pr-4 font-medium">Why</th>
                <th className="border-b border-line py-2 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody>
              {s.decisions.map((d) => (
                <tr key={d.decision} className="align-top text-fg-muted">
                  <td className="border-b border-line py-3 pr-4 text-fg">{d.decision}</td>
                  <td className="border-b border-line py-3 pr-4">{d.why}</td>
                  <td className="border-b border-line py-3">{d.tradeoff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    s.challenges && { id: 'challenges', title: 'Challenges', body: <Prose>{s.challenges}</Prose> },
    s.outcome?.length && { id: 'outcome', title: 'Outcome', body: <Bullets items={s.outcome} /> },
    s.learned && { id: 'learned', title: 'What I learned', body: <Prose>{s.learned}</Prose> },
  ];
  const sections = candidates.filter((x): x is Section => Boolean(x));

  const index = all.findIndex((p) => p.slug === project.slug);
  const prev = all[index - 1];
  const next = all[index + 1];

  const meta = [
    { label: 'role', value: project.role },
    { label: 'period', value: formatPeriod(project.startDate, project.endDate) },
    ...(project.teamSize ? [{ label: 'team', value: String(project.teamSize) }] : []),
    ...(project.clientLabel ? [{ label: 'context', value: project.clientLabel }] : []),
    ...(project.repoUrl
      ? [
          {
            label: 'code',
            value: (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Repository ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ),
          },
        ]
      : []),
  ];

  return (
    <Container className="pt-8 md:pt-12">
      <JsonLd data={projectJsonLd(project, profile)} />
      <Window path={`~/projects/${project.slug}.md`} active aria-labelledby="project-title" flush>
        <header className="flex flex-col gap-4 border-b border-line p-6 md:p-8">
          <Link
            href="/projects"
            className="inline-flex w-fit items-center gap-1.5 text-small text-fg-muted hover:text-accent"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Projects
          </Link>
          <p className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
            {project.category}
          </p>
          <h1 id="project-title" className="text-h1 font-semibold text-balance md:text-h1-lg">
            {project.title}
          </h1>
          <p className="max-w-[60ch] text-body-lg text-fg-muted">{project.summary}</p>
        </header>

        <div className="grid lg:grid-cols-[1fr_18rem]">
          <aside className="order-first border-b border-line p-6 md:p-8 lg:order-last lg:border-b-0 lg:border-l">
            <div className="flex flex-col gap-6 lg:sticky lg:top-20">
              <MetaList items={meta} />
              <div className="flex flex-col gap-2">
                <p className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                  stack
                </p>
                <TagList items={project.stack} max={20} />
              </div>
              <nav aria-label="On this page" className="hidden lg:block">
                <p className="mb-2 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                  On this page
                </p>
                <ol className="flex flex-col gap-1.5 text-small">
                  {sections.map((sec) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`} className="text-fg-muted hover:text-fg">
                        {sec.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>

          <article className="flex min-w-0 flex-col gap-12 p-6 md:p-8">
            {sections.map((sec, i) => (
              <section
                key={sec.id}
                aria-labelledby={sec.id}
                className="flex scroll-mt-20 flex-col gap-4"
              >
                <h2 id={sec.id} className="flex items-baseline gap-3 text-h3 font-semibold">
                  <span className="font-mono text-mono-sm text-fg-faint">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {sec.title}
                </h2>
                {sec.body}
              </section>
            ))}
            {project.clientLabel || project.kind === 'WORK' ? (
              <p className="font-mono text-mono-xs text-fg-faint">
                Details are generalized to respect employer and client confidentiality.
              </p>
            ) : null}
          </article>
        </div>

        <nav aria-label="More projects" className="grid border-t border-line sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/projects/${prev.slug}`}
              className="group flex flex-col gap-1 p-6 hover:bg-surface-2 md:p-8"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-xs text-fg-faint uppercase">
                <ArrowLeft aria-hidden="true" className="size-3.5" /> Previous
              </span>
              <span className="text-body font-medium group-hover:text-accent">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex flex-col gap-1 border-t border-line p-6 text-right hover:bg-surface-2 sm:border-t-0 sm:border-l md:p-8"
            >
              <span className="inline-flex items-center justify-end gap-1.5 font-mono text-mono-xs text-fg-faint uppercase">
                Next <ArrowRight aria-hidden="true" className="size-3.5" />
              </span>
              <span className="text-body font-medium group-hover:text-accent">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </Window>
    </Container>
  );
}
