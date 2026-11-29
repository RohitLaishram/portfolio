import { formatPeriod, formatYearRange } from '@dev-os/shared';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Container, PageHeader, TagList, Timeline } from '@/components/primitives';
import { contentSource } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Experience',
  description:
    'Junior Software Engineer at Celsior Technologies since Sep 2024: MagicBox, MCP Forge, JH EPS and Genspark. Previously a Software Development Intern at Korou Technologies.',
  path: '/experience',
});

export default async function ExperiencePage() {
  const [experience, education] = await Promise.all([
    contentSource.getExperience(),
    contentSource.getEducation(),
  ]);

  return (
    <Container className="flex flex-col gap-12 pt-12">
      <PageHeader
        path="~/experience"
        title="Experience"
        intro="2 years professional · 1 internship"
      />

      <Timeline
        items={[
          ...experience.map((pos) => ({
            id: pos.id,
            period: formatYearRange(pos.startDate, pos.endDate),
            current: pos.endDate === null,
            title: (
              <h2 className="text-h3 font-semibold">
                {pos.organization.name}{' '}
                <span className="font-normal text-fg-muted">· {pos.title}</span>
              </h2>
            ),
            subtitle: `${pos.organization.location} · ${formatPeriod(pos.startDate, pos.endDate)}`,
            children:
              pos.projects.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {pos.projects.map((p, i) => (
                    <li key={p.slug}>
                      {/* Native disclosure: keyboard and screen-reader support for free. */}
                      <details
                        open={i < 2}
                        className="group rounded-card border border-line bg-surface-1 open:bg-surface-1"
                      >
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-4 focus-visible:rounded-card md:p-5 [&::-webkit-details-marker]:hidden">
                          <span className="text-body font-medium">{p.title}</span>
                          <span className="text-small text-fg-muted">{p.role}</span>
                          <span className="font-mono text-mono-xs text-fg-faint">
                            {formatPeriod(p.startDate, p.endDate)}
                            {p.teamSize ? ` · team of ${p.teamSize}` : ''}
                          </span>
                          <ChevronDown
                            aria-hidden="true"
                            className="ml-auto size-4 text-fg-faint transition-transform duration-200 group-open:rotate-180"
                          />
                        </summary>
                        <div className="flex flex-col gap-4 border-t border-line p-4 md:p-5">
                          <ul className="flex flex-col gap-2">
                            {p.highlights.map((h) => (
                              <li key={h} className="flex gap-3 text-small text-fg-muted">
                                <span
                                  aria-hidden="true"
                                  className="mt-[0.6rem] h-px w-3 shrink-0 bg-accent"
                                />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <TagList items={p.stack} max={6} />
                            <Link
                              href={`/projects/${p.slug}`}
                              className="inline-flex items-center gap-1.5 text-small text-fg-muted hover:text-accent"
                            >
                              Case study<span className="sr-only">: {p.title}</span>
                              <ArrowRight aria-hidden="true" className="size-4" />
                            </Link>
                          </div>
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              ) : pos.highlights.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {pos.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-small text-fg-muted">
                      <span
                        aria-hidden="true"
                        className="mt-[0.6rem] h-px w-3 shrink-0 bg-accent"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              ) : undefined,
          })),
          ...education.map((e) => ({
            id: e.institution,
            period: formatYearRange(e.startDate, e.endDate),
            title: (
              <h2 className="text-h3 font-semibold">
                {e.institution} <span className="font-normal text-fg-muted">· {e.degree}</span>
              </h2>
            ),
            subtitle: `${e.location} · ${formatPeriod(e.startDate, e.endDate)}${e.showGrade && e.grade ? ` · ${e.grade}` : ''}`,
          })),
        ]}
      />
    </Container>
  );
}
