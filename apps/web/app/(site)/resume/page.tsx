import { formatPeriod } from '@dev-os/shared';
import { Download } from 'lucide-react';
import type { ReactNode } from 'react';
import { ButtonLink, Container, PageHeader, Window } from '@/components/primitives';
import { PrintButton } from '@/components/sections/PrintButton';
import { contentSource } from '@/lib/content';
import { isResumePdfAvailable } from '@/lib/resume';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Resume',
  description:
    'Resume of Rohit Laishram, Full Stack Developer: experience, skills, education and certifications.',
  path: '/resume',
});

function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex break-inside-avoid-page flex-col gap-4">
      <h2 className="border-b border-line pb-2 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Highlights({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 text-small text-fg-muted marker:text-fg-faint">
      {items.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </ul>
  );
}

export default async function ResumePage() {
  const [profile, experience, projects, skills, education, certifications] = await Promise.all([
    contentSource.getProfile(),
    contentSource.getExperience(),
    contentSource.getProjects({ kind: 'PERSONAL' }),
    contentSource.getSkillGroups(),
    contentSource.getEducation(),
    contentSource.getCertifications(),
  ]);
  const pdf = isResumePdfAvailable(profile.resumeUrl);
  const github = profile.socialLinks.find((s) => s.label === 'GitHub');

  return (
    <Container className="flex max-w-[960px] flex-col gap-8 pt-12 print:max-w-none print:p-0">
      <div className="flex flex-col gap-6 print:hidden">
        <PageHeader
          path="~/resume"
          title="Resume"
          intro={`Last updated ${profile.resumeUpdated.replace('-', ' / ')}.`}
        />
        <div className="flex flex-wrap gap-3">
          {pdf ? (
            <ButtonLink href={profile.resumeUrl} download>
              <Download aria-hidden="true" className="size-4" />
              Download PDF
            </ButtonLink>
          ) : null}
          <PrintButton />
          <ButtonLink href="/contact" variant="ghost">
            contact
          </ButtonLink>
        </div>
      </div>

      <Window
        path="~/resume.md"
        aria-label="Resume"
        className="print:border-0 print:bg-transparent"
        bodyClassName="flex flex-col gap-10 print:p-0"
      >
        <header className="flex flex-col gap-2">
          <h2 className="text-h2 font-semibold">{profile.name}</h2>
          <p className="text-body text-fg-muted">{profile.role}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-mono-sm text-fg-muted">
            <span>{profile.location}</span>
            <a href={`mailto:${profile.email}`} className="hover:text-accent">
              {profile.email}
            </a>
            {github ? (
              <a href={github.url} className="hover:text-accent">
                {github.url.replace('https://', '')}
              </a>
            ) : null}
          </p>
        </header>

        <ResumeSection title="Summary">
          <div className="flex flex-col gap-2 text-small text-fg-muted">
            {profile.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </ResumeSection>

        <ResumeSection title="Experience">
          <div className="flex flex-col gap-8">
            {experience.map((pos) => (
              <div key={pos.id} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-body font-semibold">
                    {pos.title} · {pos.organization.name}
                  </h3>
                  <span className="font-mono text-mono-xs text-fg-faint">
                    {formatPeriod(pos.startDate, pos.endDate)} · {pos.organization.location}
                  </span>
                </div>
                {pos.highlights.length > 0 ? <Highlights items={pos.highlights} /> : null}
                {pos.projects.map((p) => (
                  <div
                    key={p.slug}
                    className="flex break-inside-avoid flex-col gap-2 border-l border-line pl-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <h4 className="text-small font-semibold">
                        {p.title} <span className="font-normal text-fg-muted">— {p.role}</span>
                      </h4>
                      <span className="font-mono text-mono-xs text-fg-faint">
                        {formatPeriod(p.startDate, p.endDate)}
                      </span>
                    </div>
                    <p className="font-mono text-mono-xs text-fg-faint">{p.stack.join(' · ')}</p>
                    <Highlights items={p.highlights} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </ResumeSection>

        <ResumeSection title="Technical skills">
          <dl className="grid gap-x-6 gap-y-2 text-small sm:grid-cols-[10rem_1fr]">
            {skills.map((g) => (
              <div key={g.id} className="contents">
                <dt className="font-medium">{g.name}</dt>
                <dd className="text-fg-muted">{g.skills.map((s) => s.name).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </ResumeSection>

        {projects.length > 0 ? (
          <ResumeSection title="Personal projects">
            {projects.map((p) => (
              <div key={p.slug} className="flex flex-col gap-2">
                <h3 className="text-small font-semibold">
                  {p.title}{' '}
                  <span className="font-normal text-fg-muted">({p.stack.join(', ')})</span>
                </h3>
                <Highlights items={p.highlights} />
              </div>
            ))}
          </ResumeSection>
        ) : null}

        <ResumeSection title="Education">
          {education.map((e) => (
            <div
              key={e.institution}
              className="flex flex-wrap items-baseline justify-between gap-x-4"
            >
              <p className="text-small">
                <span className="font-semibold">{e.degree}</span>
                <span className="text-fg-muted">
                  {' '}
                  · {e.institution}, {e.location}
                </span>
              </p>
              <span className="font-mono text-mono-xs text-fg-faint">
                {formatPeriod(e.startDate, e.endDate)}
              </span>
            </div>
          ))}
        </ResumeSection>

        {certifications.length > 0 ? (
          <ResumeSection title="Certifications">
            <ul className="flex flex-col gap-1 text-small">
              {certifications.map((c) => (
                <li key={c.name}>
                  {c.name} <span className="text-fg-muted">· {c.issuer}</span>
                </li>
              ))}
            </ul>
          </ResumeSection>
        ) : null}
      </Window>
    </Container>
  );
}
