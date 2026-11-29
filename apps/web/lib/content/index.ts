import 'server-only';
import { createStaticSource } from './static-source';
import type { ContentSource } from './source';

export type { ContentSource, ExperienceEntry } from './source';

/** Phase 4 adds ApiSource, selected via CONTENT_SOURCE=api. */
export const contentSource: ContentSource = createStaticSource();
