import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { CodeBlock } from '@/components/primitives/CodeBlock';
import {
  AppCard,
  Button,
  ButtonLink,
  Container,
  MetaList,
  SectionHeader,
  Tag,
  TagList,
  Timeline,
  Window,
} from '@/components/primitives';

export const metadata: Metadata = { title: 'Components', robots: { index: false, follow: false } };

const csharp = `var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i));
foreach (var a in actions) a();`;

const ts = `async function total(ids: string[]) {
  let sum = 0;
  ids.forEach(async (id) => { sum += await getPrice(id); });
  return sum;
}`;

function Swatch({ name, className }: { name: string; className: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className={`size-8 rounded-control border border-line ${className}`} />
      <span className="font-mono text-mono-sm text-fg-muted">{name}</span>
    </li>
  );
}

function Demo({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-h3 font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Dev-only design-system showcase (docs/04-delivery.md Phase 1). */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <Container className="flex flex-col gap-16 pt-12">
      <header>
        <p className="font-mono text-mono-sm text-fg-muted">~/dev/components</p>
        <h1 className="mt-2 text-h1 font-semibold md:text-h1-lg">Design system</h1>
      </header>

      <Demo id="colors" title="Color tokens">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch name="bg" className="bg-bg" />
          <Swatch name="surface-1" className="bg-surface-1" />
          <Swatch name="surface-2" className="bg-surface-2" />
          <Swatch name="surface-3" className="bg-surface-3" />
          <Swatch name="line" className="bg-line" />
          <Swatch name="line-strong" className="bg-line-strong" />
          <Swatch name="fg" className="bg-fg" />
          <Swatch name="fg-muted" className="bg-fg-muted" />
          <Swatch name="fg-faint" className="bg-fg-faint" />
          <Swatch name="accent" className="bg-accent" />
          <Swatch name="accent-soft" className="bg-accent-soft" />
          <Swatch name="danger" className="bg-danger" />
        </ul>
      </Demo>

      <Demo id="type" title="Typography">
        <div className="flex flex-col gap-3">
          <p className="text-display font-semibold md:text-display-lg">Display</p>
          <p className="text-h1 font-semibold md:text-h1-lg">Heading 1</p>
          <p className="text-h2 font-semibold">Heading 2</p>
          <p className="text-h3 font-semibold">Heading 3</p>
          <p className="text-body-lg text-fg-muted">Body large — lead paragraphs.</p>
          <p className="text-body">Body — the default reading size.</p>
          <p className="text-small text-fg-muted">Small — secondary information.</p>
          <p className="font-mono text-mono-sm">mono-sm — ~/projects/jh-eps.md</p>
          <p className="font-mono text-mono-xs tracking-[0.06em] uppercase">
            mono-xs — status label
          </p>
        </div>
      </Demo>

      <Demo id="buttons" title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <ButtonLink href="/terminal" variant="ghost">
            open terminal
          </ButtonLink>
          <Button size="sm">Small</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Demo>

      <Demo id="tags" title="Tags">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Tag>ASP.NET Core</Tag>
            <Tag variant="accent">production</Tag>
          </div>
          <TagList items={['C#', 'ASP.NET Core', 'SQL Server', 'JWT', 'RBAC', 'NUnit']} />
        </div>
      </Demo>

      <Demo id="window" title="Window + MetaList">
        <div className="grid gap-6 md:grid-cols-2">
          <Window path="~/projects/jh-eps.md" active aria-label="Active window example">
            <p className="text-fg-muted">An active window lights its first dot.</p>
          </Window>
          <Window path="~/sys/info" aria-label="Meta list example">
            <MetaList
              items={[
                { label: 'role', value: 'Backend Engineer' },
                { label: 'period', value: 'Apr – Jul 2025' },
                { label: 'team', value: '5' },
              ]}
            />
          </Window>
        </div>
      </Demo>

      <Demo id="cards" title="AppCard">
        <SectionHeader
          id="cards-demo"
          index="01"
          title="Selected work"
          action={{ href: '/projects', label: 'All projects' }}
        />
        <ul className="grid gap-6 md:grid-cols-2">
          <li>
            <AppCard
              href="/projects/jh-eps"
              eyebrow="API modernisation"
              meta="2025"
              title="JH EPS"
              summary="56 legacy SOAP operations migrated to secured, documented REST endpoints."
              tags={['C#', 'ASP.NET Core', 'SQL Server', 'JWT', 'NUnit']}
            />
          </li>
          <li>
            <AppCard
              href="/projects/mcp-forge"
              eyebrow="AI · Model Context Protocol"
              meta="2025–26"
              title="MCP Forge"
              summary="A config-driven MCP server that exposes any connected database to AI chatbots."
              tags={['Model Context Protocol (MCP)', 'LLM tool calling']}
            />
          </li>
        </ul>
      </Demo>

      <Demo id="timeline" title="Timeline">
        <Timeline
          items={[
            {
              id: 'a',
              period: '2024–now',
              title: 'Celsior Technologies',
              subtitle: 'Junior Software Engineer',
              current: true,
            },
            {
              id: 'b',
              period: '2024',
              title: 'Korou Technologies',
              subtitle: 'Software Development Intern',
            },
            {
              id: 'c',
              period: '2020–24',
              title: 'Manipur Technical University',
              subtitle: 'B.Tech CSE',
            },
          ]}
        />
      </Demo>

      <Demo id="code" title="CodeBlock">
        <div className="grid gap-6 lg:grid-cols-2">
          <CodeBlock code={csharp} lang="csharp" title="Closures.cs" />
          <CodeBlock
            code={ts}
            lang="typescript"
            title="total.ts — line 3 highlighted"
            highlightLines={[3]}
          />
        </div>
      </Demo>
    </Container>
  );
}
