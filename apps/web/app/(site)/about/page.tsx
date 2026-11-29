import { formatYearRange } from '@dev-os/shared';
import { Container, PageHeader, Timeline, Window } from '@/components/primitives';
import { contentSource } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About',
  description:
    'Rohit Laishram — Full Stack Developer in Delhi working across .NET, Node.js, React/Next.js and LLM integration.',
  path: '/about',
});

/** Interests as stated by Rohit; each tied to evidence from the resume. */
const interests = [
  {
    title: 'Software architecture',
    evidence: 'Layered Controller–Service–Repository backends; configuration-driven platforms.',
  },
  {
    title: 'Full-stack engineering',
    evidence: '.NET and Node.js backends with React, Next.js and Vue.js frontends.',
  },
  { title: 'AI integration', evidence: 'MCP tools that let an LLM query live business data.' },
  { title: 'Agentic systems', evidence: 'LLM tool calling through the Model Context Protocol.' },
  {
    title: 'Building useful products',
    evidence: 'Workflow tools people use daily: onboarding, timesheets, reimbursements.',
  },
];

export default async function AboutPage() {
  const [profile, education, certifications] = await Promise.all([
    contentSource.getProfile(),
    contentSource.getEducation(),
    contentSource.getCertifications(),
  ]);

  const journey = [
    {
      id: 'btech',
      period: '2020',
      title: 'Computer Science & Engineering',
      subtitle: 'Started a B.Tech at Manipur Technical University.',
    },
    {
      id: 'korou',
      period: '2024',
      title: 'First production code',
      subtitle:
        'Internship at Korou Technologies: a Flask content-archival backend and admin dashboard.',
    },
    {
      id: 'celsior',
      period: '2024–25',
      title: 'Enterprise .NET',
      subtitle:
        'Joined Celsior Technologies. Built the Genspark reimbursement workflow and migrated 56 SOAP operations to REST for a financial institution.',
    },
    {
      id: 'ai',
      period: '2025–now',
      title: 'AI and modernisation',
      subtitle:
        'Built MCP Forge, a config-driven MCP server; now migrating MagicBox from legacy PHP to ASP.NET Core and Next.js.',
      current: true,
    },
  ];

  return (
    <Container className="flex max-w-[960px] flex-col gap-16 pt-12">
      <PageHeader path="~/about" title="About" />

      <Window path="~/about/README.md" active aria-label="Introduction">
        <div className="flex max-w-[68ch] flex-col gap-4 text-body-lg text-fg-muted">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Window>

      <section aria-labelledby="journey" className="flex flex-col gap-6">
        <h2 id="journey" className="text-h2 font-semibold">
          Journey
        </h2>
        <Timeline items={journey} />
      </section>

      <section aria-labelledby="interests" className="flex flex-col gap-6">
        <h2 id="interests" className="text-h2 font-semibold">
          What I’m into
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {interests.map((i) => (
            <li key={i.title} className="rounded-card border border-line bg-surface-1 p-5">
              <h3 className="text-body font-semibold">{i.title}</h3>
              <p className="mt-1 text-small text-fg-muted">{i.evidence}</p>
            </li>
          ))}
        </ul>
      </section>

      {profile.currentlyLearning.length > 0 ? (
        <section aria-labelledby="learning" className="flex flex-col gap-6">
          <h2 id="learning" className="text-h2 font-semibold">
            Currently learning
          </h2>
          <Window path="~/now.txt" aria-label="Currently learning">
            <ul className="flex flex-col gap-1 font-mono text-mono-sm text-fg-muted">
              {profile.currentlyLearning.map((item) => (
                <li key={item}>
                  <span aria-hidden="true" className="text-accent">
                    ›{' '}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Window>
        </section>
      ) : null}

      <section aria-labelledby="edu" className="flex flex-col gap-6">
        <h2 id="edu" className="text-h2 font-semibold">
          Education & certifications
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {education.map((e) => (
            <li key={e.institution} className="rounded-card border border-line bg-surface-1 p-5">
              <p className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                Education · {formatYearRange(e.startDate, e.endDate)}
              </p>
              <h3 className="mt-2 text-body font-semibold">{e.degree}</h3>
              <p className="text-small text-fg-muted">
                {e.institution}, {e.location}
              </p>
            </li>
          ))}
          {certifications.map((c) => (
            <li key={c.name} className="rounded-card border border-line bg-surface-1 p-5">
              <p className="font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
                Certification · {c.issuer}
              </p>
              <h3 className="mt-2 text-body font-semibold">{c.name}</h3>
              {c.verifyUrl ? (
                <a
                  href={c.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-small text-accent hover:underline"
                >
                  Verify ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
