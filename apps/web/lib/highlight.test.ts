// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { highlight } from './highlight';

describe('highlight', () => {
  it('renders numbered lines and marks highlighted ones', async () => {
    const html = await highlight('const a = 1;\nconst b = 2;\n', {
      lang: 'typescript',
      highlightLines: [2],
    });
    expect(html).toContain('data-line="1"');
    expect(html).toContain('data-line="2"');
    expect(html.match(/class="line highlighted"/g)).toHaveLength(1);
    expect(html).toContain('var(--shiki-token-keyword)');
  });

  it('highlights C#', async () => {
    const html = await highlight('var x = new List<int>();', { lang: 'csharp' });
    expect(html).toContain('shiki');
  });
});
