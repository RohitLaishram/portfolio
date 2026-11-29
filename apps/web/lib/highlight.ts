import 'server-only';
import type { CodeLanguage } from '@dev-os/shared';
import {
  createCssVariablesTheme,
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from 'shiki';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

/** Colors come from CSS variables in globals.css, so highlighting follows the design tokens. */
const theme = createCssVariablesTheme({
  name: 'dev-os',
  variablePrefix: '--shiki-',
  fontStyle: true,
});

export const languageMap = {
  CSHARP: 'csharp',
  JAVASCRIPT: 'javascript',
  TYPESCRIPT: 'typescript',
  PYTHON: 'python',
} as const satisfies Record<CodeLanguage, BundledLanguage>;

export type HighlightLanguage = (typeof languageMap)[CodeLanguage] | 'json' | 'bash' | 'tsx';

const LANGS: HighlightLanguage[] = [
  'csharp',
  'javascript',
  'typescript',
  'tsx',
  'python',
  'json',
  'bash',
];

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter() {
  // JS regex engine avoids shipping/bundling the Oniguruma WASM binary.
  highlighter ??= createHighlighter({
    themes: [theme],
    langs: LANGS,
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

export type HighlightOptions = {
  lang: HighlightLanguage;
  /** 1-based line numbers to emphasise. */
  highlightLines?: number[];
};

/** Server-side highlighting: returns trusted HTML; no highlighter JS reaches the browser. */
export async function highlight(code: string, { lang, highlightLines = [] }: HighlightOptions) {
  const hl = await getHighlighter();
  const marked = new Set(highlightLines);
  return hl.codeToHtml(code.replace(/\n$/, ''), {
    lang,
    theme: 'dev-os',
    transformers: [
      {
        pre(node) {
          // The figure wrapper is the labelled, focusable scroll region.
          delete node.properties.tabindex;
        },
        line(node, line) {
          node.properties['data-line'] = line;
          if (marked.has(line)) this.addClassToHast(node, 'highlighted');
        },
      },
    ],
  });
}
