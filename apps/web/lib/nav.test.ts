import { describe, expect, it } from 'vitest';
import { isActivePath } from './nav';

describe('isActivePath', () => {
  it('matches home only exactly', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/projects', '/')).toBe(false);
  });

  it('matches nested routes but not prefixes of other words', () => {
    expect(isActivePath('/projects/jh-eps', '/projects')).toBe(true);
    expect(isActivePath('/projectsx', '/projects')).toBe(false);
  });
});
