import { describe, expect, it } from 'vitest';
import type { OsIndex } from '@/lib/os/index-types';
import { complete, execute, visibleCommandNames } from './commands';
import { commonPrefix, didYouMean, levenshtein, parse } from './parse';
import type { CommandResult } from './types';

const index: OsIndex = {
  profile: {
    name: 'Rohit Laishram',
    role: 'Full Stack Developer',
    headline: 'I modernise legacy systems.',
    about: ['Paragraph one.'],
    location: 'Delhi, India',
    email: 'me@example.com',
    socials: [{ label: 'GitHub', url: 'https://github.com/example' }],
    resumePdf: null,
  },
  experience: [
    {
      id: 'celsior',
      org: 'Celsior',
      title: 'Engineer',
      period: 'Sep 2024 – Present',
      highlights: [],
      projects: ['jh-eps'],
    },
  ],
  projects: [
    {
      slug: 'jh-eps',
      title: 'JH EPS',
      tagline: 'Migration',
      period: '2025',
      kind: 'WORK',
      stack: ['C#'],
    },
    { slug: 'genspark', title: 'Genspark', tagline: 'AI', period: '2025', kind: 'WORK', stack: [] },
  ],
  skills: [{ group: 'Backend', skills: [{ name: 'Node.js', level: 'PRODUCTION' }] }],
};
const ctx = { index };
const text = (r: CommandResult) =>
  (r.lines ?? []).map((l) => l.map((s) => s.text).join('')).join('\n');

describe('parse', () => {
  it('splits on whitespace and lowercases the command only', () => {
    expect(parse('  Projects   JH-EPS ')).toEqual({ cmd: 'projects', args: ['JH-EPS'] });
    expect(parse('   ')).toBeNull();
  });

  it('has no shell semantics', () => {
    expect(parse('help | rm -rf /')).toEqual({ cmd: 'help', args: ['|', 'rm', '-rf', '/'] });
  });
});

describe('levenshtein / didYouMean / commonPrefix', () => {
  it('computes edit distance', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('a', 'a')).toBe(0);
  });

  it('suggests within distance 2 only', () => {
    expect(didYouMean('projcts', ['projects', 'skills'])).toBe('projects');
    expect(didYouMean('xyzzy', ['projects', 'skills'])).toBeNull();
  });

  it('finds common prefixes', () => {
    expect(commonPrefix(['experience', 'exit'])).toBe('ex');
    expect(commonPrefix([])).toBe('');
  });
});

describe('commands', () => {
  it('help lists every visible command and hides easter eggs', () => {
    const out = text(execute('help', ctx));
    for (const name of visibleCommandNames) expect(out).toContain(name);
    expect(out).not.toContain('sudo');
  });

  it('about and whoami return real profile data', () => {
    expect(text(execute('whoami', ctx))).toContain('Rohit Laishram');
    expect(text(execute('about', ctx))).toContain('Delhi, India');
  });

  it('projects lists slugs and shows details with a case-study link', () => {
    expect(text(execute('projects', ctx))).toContain('genspark');
    const detail = execute('projects jh-eps', ctx);
    expect(detail.lines?.flat().some((s) => s.href === '/projects/jh-eps')).toBe(true);
    expect(text(execute('projects jh-ep', ctx))).toContain("Did you mean 'jh-eps'");
  });

  it('experience shows an entry and its projects', () => {
    expect(text(execute('experience celsior', ctx))).toContain('JH EPS');
    expect(text(execute('experience nope', ctx))).toContain('no entry');
  });

  it('open / cd navigate to apps and projects, and reject unknown targets', () => {
    expect(execute('open jh-eps', ctx).navigate).toBe('/projects/jh-eps');
    expect(execute('cd projects/', ctx).navigate).toBe('/projects');
    expect(execute('cd ~', ctx).navigate).toBe('/');
    expect(execute('cat about.md', ctx).lines).toBeDefined();
    expect(text(execute('open nowhere', ctx))).toContain('No such file or directory');
  });

  it('contact links email and socials', () => {
    const hrefs = execute('contact', ctx)
      .lines!.flat()
      .map((s) => s.href);
    expect(hrefs).toContain('mailto:me@example.com');
    expect(hrefs).toContain('https://github.com/example');
  });

  it('resume says when no PDF is published', () => {
    expect(text(execute('resume', ctx))).toContain('not published yet');
  });

  it('clear, exit, arena and sudo hire rohit produce effects', () => {
    expect(execute('clear', ctx).clear).toBe(true);
    expect(execute('exit', ctx).close).toBe(true);
    expect(execute('arena', ctx).navigate).toBe('/arena');
    expect(execute('play stack', ctx).navigate).toBe('/arena/stack');
    expect(text(execute('play', ctx))).toContain('merge');
    expect(text(execute('play pong', ctx))).toContain("no game 'pong'");
    expect(execute('sudo hire rohit', ctx).navigate).toBe('/contact');
  });

  it('unknown commands get a clickable did-you-mean', () => {
    const r = execute('skils', ctx);
    expect(text(r)).toContain('command not found: skils');
    expect(r.lines![0]!.find((s) => s.command)?.command).toBe('skills');
  });

  it('output segments are plain text (no HTML)', () => {
    for (const cmd of ['help', 'about', 'projects', 'skills', 'contact', 'ls', 'experience']) {
      for (const seg of execute(cmd, ctx).lines?.flat() ?? [])
        expect(typeof seg.text).toBe('string');
    }
  });
});

describe('complete', () => {
  it('completes a unique command with a trailing space', () => {
    expect(complete('proj', ctx)).toEqual({ value: 'projects ', options: [] });
  });

  it('extends to the common prefix and lists ambiguous options', () => {
    const r = complete('ex', ctx);
    expect(r.options).toEqual(expect.arrayContaining(['experience', 'exit']));
  });

  it('completes arguments', () => {
    expect(complete('projects jh', ctx).value).toBe('projects jh-eps ');
    expect(complete('open ', ctx).options.length).toBeGreaterThan(2);
    expect(complete('zzz', ctx)).toEqual({ value: 'zzz', options: [] });
  });
});
