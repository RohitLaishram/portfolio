import { describe, expect, it } from 'vitest';
import { content, ContentBundle, deriveSkillLevel } from './index';

describe('content bundle', () => {
  it('parses and passes cross-reference checks', () => {
    expect(content.projects.length).toBeGreaterThan(0);
  });

  it('contains no unfilled resume placeholders', () => {
    const text = JSON.stringify(content);
    expect(text).not.toMatch(/\[(N|X days|component)\]/);
  });

  it('features exactly four projects with unique order', () => {
    const featured = content.projects.filter((p) => p.featured);
    expect(featured).toHaveLength(4);
    expect(new Set(content.projects.map((p) => p.order)).size).toBe(content.projects.length);
  });

  it('rejects a project whose stack references an unknown skill', () => {
    const broken = structuredClone(content);
    broken.projects[0]!.stack.push('COBOL');
    expect(ContentBundle.safeParse(broken).success).toBe(false);
  });
});

describe('deriveSkillLevel', () => {
  const fullTime = new Set(['job']);
  const projects = [
    { kind: 'WORK', positionId: 'job', stack: ['C#'] },
    { kind: 'WORK', positionId: 'intern', stack: ['Flask'] },
    { kind: 'PERSONAL', positionId: null, stack: ['MongoDB', 'C#'] },
  ];

  it('ranks full-time work above internship/personal use above resume-only', () => {
    expect(deriveSkillLevel('C#', projects, fullTime)).toBe('PRODUCTION');
    expect(deriveSkillLevel('Flask', projects, fullTime)).toBe('PROJECT');
    expect(deriveSkillLevel('MongoDB', projects, fullTime)).toBe('PROJECT');
    expect(deriveSkillLevel('Go', projects, fullTime)).toBe('FAMILIAR');
  });

  it('never labels a skill PRODUCTION without a work project, unless explicitly overridden', () => {
    const overrides = new Set(['Node.js', 'React.js', 'JavaScript', 'HTML5', 'CSS3']);
    const workStacks = content.projects
      .filter((p) => p.positionId === 'celsior-jse')
      .flatMap((p) => p.stack);
    for (const g of content.skillGroups) {
      for (const s of g.skills) {
        if (s.level === 'PRODUCTION' && !overrides.has(s.name))
          expect(workStacks).toContain(s.name);
      }
    }
  });
});
