import { formatYearRange, type SkillGroup } from '@dev-os/shared';
import {
  AppCard,
  ButtonLink,
  Container,
  JsonLd,
  MetaList,
  SectionHeader,
  Timeline,
  Window,
} from '@/components/primitives';
import { GameCards } from '@/components/arena/GameCards';
import { OpenTerminalButton } from '@/components/os/OsButtons';
import { contentSource } from '@/lib/content';
import { apps } from '@/lib/nav';
import { personJsonLd } from '@/lib/seo';

const levelRank = { PRODUCTION: 0, PROJECT: 1, FAMILIAR: 2 } as const;

/** Home shows four capability columns; Data and Cloud share one. */
function stackColumns(groups: SkillGroup[]) {
  const byId = new Map(groups.map((g) => [g.id, g]));
  const pick = (ids: string[], title: string) => ({
    title,
    skills: ids
      .flatMap((id) => byId.get(id)?.skills ?? [])
      .filter((s) => s.level !== 'FAMILIAR')
      .sort((a, b) => levelRank[a.level] - levelRank[b.level])
      .slice(0, 5)
      .map((s) => s.name),
  });
  return [
    pick(['backend'], 'Backend'),
    pick(['frontend'], 'Frontend'),
    pick(['ai'], 'AI & Agents'),
    pick(['data', 'cloud'], 'Data & Cloud'),
  ];
}

export default async function HomePage() {
  const [profile, featured, experience, education, skillGroups, certifications] = await Promise.all(
    [
      contentSource.getProfile(),
      contentSource.getProjects({ featured: true }),
      contentSource.getExperience(),
      contentSource.getEducation(),
      contentSource.getSkillGroups(),
      contentSource.getCertifications(),
    ],
  );
  const github = profile.socialLinks.find((s) => s.label === 'GitHub');

  return (
    <Container className="flex flex-col gap-24 pt-8 md:pt-12">
      <JsonLd
        data={personJsonLd(
          profile,
          skillGroups.flatMap((g) =>
            g.skills.filter((s) => s.level === 'PRODUCTION').map((s) => s.name),
          ),
        )}
      />

      <Window path="~/home" active aria-labelledby="hero-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,20rem)] lg:items-start">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-mono-sm tracking-[0.06em] text-fg-muted uppercase">
              {profile.name} — {profile.role}
            </p>
            <h1
              id="hero-title"
              className="max-w-[18ch] text-display font-semibold text-balance md:text-display-lg"
            >
              {profile.headline}
            </h1>
            <p className="max-w-[60ch] text-body-lg text-fg-muted">{profile.shortBio}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href={apps.projects.href}>View projects</ButtonLink>
              <ButtonLink href={apps.resume.href} variant="secondary">
                Resume
              </ButtonLink>
              <OpenTerminalButton />
            </div>
          </div>
          <Window path="~/sys/info" flush bodyClassName="p-5" className="bg-bg">
            <MetaList
              items={[
                { label: 'role', value: profile.role },
                { label: 'exp', value: `${profile.yearsExperience} yrs` },
                { label: 'backend', value: '.NET · Node.js · Python' },
                { label: 'frontend', value: 'React · Next.js · Vue' },
                { label: 'ai', value: 'MCP · OpenAI · Azure AI · Claude' },
                ...(certifications[0] ? [{ label: 'cert', value: 'OCI AI Foundations' }] : []),
                { label: 'loc', value: profile.location },
                ...(profile.availability
                  ? [
                      {
                        label: 'status',
                        value: (
                          <span className="inline-flex items-center gap-2">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                            {profile.availability}
                          </span>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </Window>
        </div>
      </Window>

      <section aria-labelledby="work-title">
        <SectionHeader
          id="work-title"
          index="01"
          title="Selected work"
          action={{ href: apps.projects.href, label: 'All projects' }}
        />
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {featured.map((p) => (
            <li key={p.slug}>
              <AppCard
                href={`/projects/${p.slug}`}
                eyebrow={p.category}
                meta={formatYearRange(p.startDate, p.endDate)}
                title={p.title}
                summary={p.tagline}
                tags={p.stack}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="exp-title">
        <SectionHeader
          id="exp-title"
          index="02"
          title="Experience"
          action={{ href: apps.experience.href, label: 'Full timeline' }}
        />
        <Timeline
          items={[
            ...experience.map((pos) => ({
              id: pos.id,
              period: formatYearRange(pos.startDate, pos.endDate),
              current: pos.endDate === null,
              title: `${pos.organization.name} — ${pos.title}`,
              subtitle:
                pos.projects.length > 0
                  ? pos.projects.map((p) => p.title).join(' · ')
                  : pos.organization.location,
            })),
            ...education.map((e) => ({
              id: e.institution,
              period: formatYearRange(e.startDate, e.endDate),
              title: `${e.degree} — ${e.institution}`,
            })),
          ]}
        />
      </section>

      <section aria-labelledby="stack-title">
        <SectionHeader
          id="stack-title"
          index="03"
          title="Stack"
          action={{ href: apps.skills.href, label: 'All skills' }}
        />
        <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {stackColumns(skillGroups).map((col) => (
            <li key={col.title} className="rounded-card border border-line bg-surface-1 p-5">
              <h3 className="mb-3 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                {col.title}
              </h3>
              <ul className="flex flex-col gap-1.5 text-small">
                {col.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="arena-title">
        <SectionHeader
          id="arena-title"
          index="04"
          title="Arena"
          action={{ href: apps.arena.href, label: 'Open Arena' }}
        />
        <GameCards />
      </section>

      <section
        aria-labelledby="cta-title"
        className="flex flex-col gap-4 rounded-window border border-line bg-surface-1 p-6 md:flex-row md:items-center md:justify-between md:p-8"
      >
        <h2 id="cta-title" className="text-h3 font-semibold text-balance">
          Hiring for a full stack or AI-integration role?
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href={apps.contact.href}>Get in touch</ButtonLink>
          {github ? (
            <ButtonLink href={github.url} variant="secondary" external>
              GitHub
            </ButtonLink>
          ) : null}
        </div>
      </section>
    </Container>
  );
}
