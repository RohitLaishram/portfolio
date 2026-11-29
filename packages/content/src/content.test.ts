import { describe, expect, it } from 'vitest';
import { content, ContentBundle } from './index';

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
