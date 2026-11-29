import { describe, expect, it } from 'vitest';
import { createStaticSource } from './static-source';

const source = createStaticSource();

describe('StaticSource', () => {
  it('returns featured projects in order', async () => {
    const featured = await source.getProjects({ featured: true });
    expect(featured.map((p) => p.slug)).toEqual(['magicbox', 'mcp-forge', 'jh-eps', 'genspark']);
  });

  it('returns null for unknown slugs', async () => {
    expect(await source.getProject('nope')).toBeNull();
  });

  it('nests projects under positions, newest first', async () => {
    const [celsior] = await source.getExperience();
    expect(celsior?.organization.name).toBe('Celsior Technologies');
    expect(celsior?.projects[0]?.slug).toBe('magicbox');
    expect(celsior?.projects.at(-1)?.slug).toBe('genspark');
  });
});
