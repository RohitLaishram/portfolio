import { findGame, gameHref, GAMES } from '@/lib/arena/games';
import { apps } from '@/lib/nav';
import { commonPrefix, didYouMean, parse } from './parse';
import type { Command, CommandContext, CommandResult, Line, Segment } from './types';

const t = (text: string, tone?: Segment['tone']): Segment => (tone ? { text, tone } : { text });
const link = (text: string, href: string, external = false): Segment =>
  external ? { text, href, external } : { text, href };
const line = (...segments: (Segment | string)[]): Line =>
  segments.map((s) => (typeof s === 'string' ? t(s) : s));
const blank: Line = [];
const err = (text: string): CommandResult => ({ lines: [line(t(text, 'error'))] });

/** Two-column table as padded mono lines. */
function table(rows: [Segment, string][], gap = 2): Line[] {
  const width = Math.max(...rows.map(([k]) => k.text.length)) + gap;
  return rows.map(([k, v]) => [k, t(' '.repeat(width - k.text.length)), t(v, 'muted')]);
}

/** Navigable "apps" for ls / cd / open. */
const APP_TARGETS: Record<string, string> = {
  home: apps.home.href,
  about: apps.about.href,
  experience: apps.experience.href,
  projects: apps.projects.href,
  skills: apps.skills.href,
  arena: apps.arena.href,
  resume: apps.resume.href,
  contact: apps.contact.href,
  terminal: apps.terminal.href,
};

const FILES = [
  'about.md',
  'experience/',
  'projects/',
  'skills.json',
  'resume.pdf',
  'contact.txt',
  'arena/',
];

function about({ index }: CommandContext): CommandResult {
  const p = index.profile;
  return {
    lines: [
      line(t(p.name, 'accent'), t(` · ${p.role} · ${p.location}`, 'muted')),
      line(p.headline),
      blank,
      ...p.about.map((para) => line(t(para, 'muted'))),
      blank,
      line(t('more: ', 'faint'), link('/about', apps.about.href)),
    ],
  };
}

function experience(args: string[], { index }: CommandContext): CommandResult {
  const id = args[0]?.toLowerCase();
  if (!id) {
    return {
      lines: [
        ...table(
          index.experience.map((e) => [t(e.id, 'accent'), `${e.title} @ ${e.org} · ${e.period}`]),
        ),
        blank,
        line(t("detail: 'experience <id>'", 'faint')),
      ],
    };
  }
  const e = index.experience.find((x) => x.id === id || x.org.toLowerCase().startsWith(id));
  if (!e)
    return err(
      `experience: no entry '${args[0]}'. Try: ${index.experience.map((x) => x.id).join(', ')}`,
    );
  const projects = index.projects.filter((p) => e.projects.includes(p.slug));
  return {
    lines: [
      line(t(`${e.title} @ ${e.org}`, 'accent'), t(` · ${e.period}`, 'muted')),
      ...(e.summary ? [line(t(e.summary, 'muted'))] : []),
      ...e.highlights.map((h) => line(t('• ', 'faint'), h)),
      ...(projects.length
        ? [
            blank,
            line(t('projects:', 'faint')),
            ...projects.map((p) =>
              line('  ', link(p.title, `/projects/${p.slug}`), t(` · ${p.tagline}`, 'muted')),
            ),
          ]
        : []),
    ],
  };
}

function projects(args: string[], { index }: CommandContext): CommandResult {
  const slug = args[0]?.toLowerCase();
  if (!slug) {
    return {
      lines: [
        ...table(index.projects.map((p) => [t(p.slug, 'accent'), `${p.title} · ${p.period}`])),
        blank,
        line(t("detail: 'projects <slug>' · open: 'open <slug>'", 'faint')),
      ],
    };
  }
  const p = index.projects.find((x) => x.slug === slug);
  if (!p) {
    const guess = didYouMean(
      slug,
      index.projects.map((x) => x.slug),
    );
    return err(`projects: no project '${args[0]}'${guess ? `. Did you mean '${guess}'?` : ''}`);
  }
  return {
    lines: [
      line(
        t(p.title, 'accent'),
        t(` · ${p.period} · ${p.kind === 'WORK' ? 'work' : 'personal'}`, 'muted'),
      ),
      line(p.tagline),
      line(t('stack: ', 'faint'), t(p.stack.join(', '), 'muted')),
      line(t('case study: ', 'faint'), link(`/projects/${p.slug}`, `/projects/${p.slug}`)),
    ],
  };
}

function skills(args: string[], { index }: CommandContext): CommandResult {
  const q = args.join(' ').toLowerCase();
  const groups = q ? index.skills.filter((g) => g.group.toLowerCase().includes(q)) : index.skills;
  if (groups.length === 0)
    return err(
      `skills: no group matching '${q}'. Groups: ${index.skills.map((g) => g.group).join(', ')}`,
    );
  return {
    lines: groups
      .flatMap((g, i) => [
        ...(i ? [blank] : []),
        line(t(g.group, 'accent')),
        line(
          ...g.skills.flatMap((s, j) => [
            ...(j ? [t(', ', 'faint')] : []),
            t(s.name, s.level === 'PRODUCTION' ? undefined : 'muted'),
          ]),
        ),
      ])
      .concat([
        blank,
        line(t('white = used in production work · grey = projects or familiar', 'faint')),
      ]),
  };
}

function contact({ index }: CommandContext): CommandResult {
  const p = index.profile;
  return {
    lines: [
      ...table([
        [t('email'), p.email],
        ...p.socials.map((s): [Segment, string] => [t(s.label.toLowerCase()), s.url]),
      ]).map((l, i) => {
        // Make the value column clickable.
        const value = l[2]!;
        const href = i === 0 ? `mailto:${p.email}` : value.text;
        return [l[0]!, l[1]!, link(value.text, href, i !== 0)];
      }),
      blank,
      line(t('or use the form: ', 'faint'), link('/contact', apps.contact.href)),
    ],
  };
}

function resolveTarget(arg: string | undefined, ctx: CommandContext): string | null {
  if (!arg) return null;
  const a = arg
    .toLowerCase()
    .replace(/^~?\/?/, '')
    .replace(/\/$/, '')
    .replace(/\.(md|json|pdf|txt|app)$/, '');
  if (a === '' || a === '~') return apps.home.href;
  if (a.startsWith('projects/')) {
    const slug = a.slice('projects/'.length);
    return ctx.index.projects.some((p) => p.slug === slug) ? `/projects/${slug}` : null;
  }
  if (APP_TARGETS[a]) return APP_TARGETS[a]!;
  if (ctx.index.projects.some((p) => p.slug === a)) return `/projects/${a}`;
  return null;
}

const commandList: Command[] = [
  {
    name: 'help',
    usage: 'help',
    describe: 'List commands',
    run: () => ({
      lines: [
        ...table(
          commandList.filter((c) => !c.hidden).map((c) => [t(c.usage, 'accent'), c.describe]),
        ),
        blank,
        line(t('Tab completes · ↑/↓ history · Ctrl+L clears', 'faint')),
      ],
    }),
  },
  {
    name: 'about',
    aliases: ['whoami'],
    usage: 'about',
    describe: 'Who I am',
    run: (_, ctx) => about(ctx),
  },
  {
    name: 'experience',
    usage: 'experience [id]',
    describe: 'Work history',
    complete: (ctx) => ctx.index.experience.map((e) => e.id),
    run: experience,
  },
  {
    name: 'projects',
    usage: 'projects [slug]',
    describe: 'Projects and case studies',
    complete: (ctx) => ctx.index.projects.map((p) => p.slug),
    run: projects,
  },
  {
    name: 'skills',
    usage: 'skills [group]',
    describe: 'Tech stack by group',
    run: skills,
  },
  { name: 'contact', usage: 'contact', describe: 'Email and links', run: (_, ctx) => contact(ctx) },
  {
    name: 'resume',
    usage: 'resume',
    describe: 'Resume',
    run: (_, { index }) => ({
      lines: [
        line(t('resume: ', 'faint'), link('/resume', apps.resume.href)),
        index.profile.resumePdf
          ? line(t('pdf: ', 'faint'), link(index.profile.resumePdf, index.profile.resumePdf, true))
          : line(t('pdf: not published yet; the HTML resume prints cleanly to PDF', 'faint')),
      ],
    }),
  },
  {
    name: 'arena',
    usage: 'arena',
    describe: 'Open the Arena (retro games)',
    run: () => ({
      lines: [line(t('opening ~/arena …', 'muted'))],
      navigate: apps.arena.href,
      close: true,
    }),
  },
  {
    name: 'play',
    usage: 'play <game>',
    describe: 'Start a game: snake, stack or merge',
    complete: () => GAMES.map((g) => g.slug),
    run: (args) => {
      const id = args[0]?.toLowerCase();
      if (!id)
        return {
          lines: [
            ...table(GAMES.map((g) => [t(g.slug, 'accent'), g.blurb])),
            blank,
            line(t("start one: 'play snake'", 'faint')),
          ],
        };
      const game = findGame(id);
      if (!game)
        return err(`play: no game '${args[0]}'. Try: ${GAMES.map((g) => g.slug).join(', ')}`);
      return {
        lines: [line(t(`launching ${game.title} …`, 'muted'))],
        navigate: gameHref(game.slug),
        close: true,
      };
    },
  },
  {
    name: 'open',
    aliases: ['cd'],
    usage: 'open <app|slug>',
    describe: 'Navigate (cd works too)',
    complete: (ctx) => [...Object.keys(APP_TARGETS), ...ctx.index.projects.map((p) => p.slug)],
    run: (args, ctx) => {
      if (!args[0]) return err('usage: open <app|slug>  e.g. open projects, open jh-eps');
      const href = resolveTarget(args[0], ctx);
      if (!href) return err(`open: ${args[0]}: No such file or directory`);
      return { lines: [line(t(`opening ${href} …`, 'muted'))], navigate: href, close: true };
    },
  },
  {
    name: 'ls',
    usage: 'ls [projects]',
    describe: 'List files',
    complete: () => ['projects', 'experience'],
    run: (args, ctx) => {
      const dir = args[0]?.replace(/\/$/, '').replace(/^~?\/?/, '');
      if (!dir)
        return {
          lines: [
            line(
              ...FILES.flatMap((f, i) => [
                ...(i ? [t('  ')] : []),
                t(f, f.endsWith('/') ? 'accent' : undefined),
              ]),
            ),
          ],
        };
      if (dir === 'projects')
        return {
          lines: [
            line(
              ...ctx.index.projects.flatMap((p, i) => [...(i ? [t('  ')] : []), t(`${p.slug}.md`)]),
            ),
          ],
        };
      if (dir === 'experience')
        return {
          lines: [
            line(
              ...ctx.index.experience.flatMap((e, i) => [...(i ? [t('  ')] : []), t(`${e.id}.md`)]),
            ),
          ],
        };
      return err(`ls: ${args[0]}: No such file or directory`);
    },
  },
  {
    name: 'cat',
    usage: 'cat <file>',
    describe: 'Print a file',
    complete: () => FILES.filter((f) => !f.endsWith('/')),
    run: (args, ctx) => {
      const f = args[0]?.toLowerCase();
      if (!f) return err('usage: cat <file>  e.g. cat about.md');
      if (f === 'about.md') return about(ctx);
      if (f === 'skills.json') return skills([], ctx);
      if (f === 'contact.txt') return contact(ctx);
      if (f === 'resume.pdf') return commands.get('resume')!.run([], ctx);
      const slug = f.replace(/^projects\//, '').replace(/\.md$/, '');
      if (ctx.index.projects.some((p) => p.slug === slug)) return projects([slug], ctx);
      if (ctx.index.experience.some((e) => e.id === slug)) return experience([slug], ctx);
      if (f.endsWith('/')) return err(`cat: ${args[0]}: Is a directory`);
      return err(`cat: ${args[0]}: No such file or directory`);
    },
  },
  {
    name: 'theme',
    usage: 'theme',
    describe: 'Change theme',
    run: () => ({ lines: [line(t("Only one theme: dark. It's a feature.", 'muted'))] }),
  },
  {
    name: 'clear',
    usage: 'clear',
    describe: 'Clear the screen',
    run: () => ({ clear: true }),
  },
  {
    name: 'exit',
    usage: 'exit',
    describe: 'Close the terminal',
    run: () => ({ close: true }),
  },
  {
    name: 'sudo',
    usage: 'sudo …',
    describe: '',
    hidden: true,
    run: (args) =>
      args.join(' ').toLowerCase() === 'hire rohit'
        ? {
            lines: [
              line(t('[sudo] password for recruiter: ********', 'faint')),
              line(t('Permission granted. ', 'accent'), 'Opening the contact form …'),
            ],
            navigate: apps.contact.href,
            close: true,
          }
        : err('sudo: this incident will be reported. (Try: sudo hire rohit)'),
  },
];

export const commands = new Map<string, Command>();
for (const c of commandList) {
  commands.set(c.name, c);
  for (const a of c.aliases ?? []) commands.set(a, c);
}

export const visibleCommandNames = commandList.filter((c) => !c.hidden).map((c) => c.name);

export function execute(input: string, ctx: CommandContext): CommandResult {
  const parsed = parse(input);
  if (!parsed) return {};
  const command = commands.get(parsed.cmd);
  if (command) return command.run(parsed.args, ctx);
  const guess = didYouMean(parsed.cmd, [...commands.keys()]);
  return {
    lines: [
      line(
        t(`command not found: ${parsed.cmd}`, 'error'),
        ...(guess
          ? [
              t(' · did you mean '),
              { text: guess, command: guess, tone: 'accent' as const },
              t('?'),
            ]
          : []),
        t(" · try 'help'", 'faint'),
      ),
    ],
  };
}

/**
 * Tab completion. Returns the new input and, when ambiguous, the candidates to print.
 */
export function complete(input: string, ctx: CommandContext): { value: string; options: string[] } {
  const endsWithSpace = /\s$/.test(input);
  const parts = input.trimStart().split(/\s+/);
  if (parts.length <= 1 && !endsWithSpace) {
    const word = (parts[0] ?? '').toLowerCase();
    const matches = [...commands.keys()].filter(
      (n) => n.startsWith(word) && !commands.get(n)!.hidden,
    );
    return finish('', word, matches);
  }
  const command = commands.get(parts[0]!.toLowerCase());
  const word = endsWithSpace ? '' : (parts.at(-1) ?? '');
  const head = endsWithSpace ? input : input.slice(0, input.length - word.length);
  const matches = (command?.complete?.(ctx) ?? []).filter((o) => o.startsWith(word.toLowerCase()));
  return finish(head, word, matches);

  function finish(prefix: string, current: string, matches: string[]) {
    if (matches.length === 0) return { value: input, options: [] };
    if (matches.length === 1) return { value: `${prefix}${matches[0]} `, options: [] };
    const common = commonPrefix(matches);
    return {
      value: `${prefix}${common.length > current.length ? common : current}`,
      options: matches,
    };
  }
}
