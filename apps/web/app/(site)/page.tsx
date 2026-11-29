import { formatYearRange } from '@dev-os/shared';
import {
  AppCard,
  ButtonLink,
  Container,
  MetaList,
  SectionHeader,
  Window,
} from '@/components/primitives';
import { contentSource } from '@/lib/content';
import { apps } from '@/lib/nav';

// Phase 1: hero + featured work to exercise the design system.
// Phase 2 completes Home (experience, stack, arena teaser, CTA strip).
export default async function HomePage() {
  const [profile, featured] = await Promise.all([
    contentSource.getProfile(),
    contentSource.getProjects({ featured: true }),
  ]);

  return (
    <Container className="flex flex-col gap-24 pt-8 md:pt-12">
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
              <ButtonLink href={apps.terminal.href} variant="ghost">
                open terminal
              </ButtonLink>
            </div>
          </div>
          <Window path="~/sys/info" bodyClassName="p-5 md:p-5" className="bg-bg">
            <MetaList
              items={[
                { label: 'role', value: profile.role },
                { label: 'exp', value: `${profile.yearsExperience} yrs` },
                { label: 'backend', value: '.NET · Node.js · Python' },
                { label: 'frontend', value: 'React · Next.js · Vue' },
                { label: 'ai', value: 'MCP · OpenAI · Azure AI · Claude' },
                { label: 'cert', value: 'OCI AI Foundations' },
                { label: 'loc', value: profile.location },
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
    </Container>
  );
}
