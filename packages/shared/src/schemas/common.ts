import { z } from 'zod';

/** Month-precision date used across content ("2025-04"). Resume dates are month-precise. */
export const MonthDate = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');
export type MonthDate = z.infer<typeof MonthDate>;

/** URL-safe identifier ("jh-eps"). */
export const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Expected kebab-case slug');

export const PublishStatus = z.enum(['DRAFT', 'PUBLISHED']);
export type PublishStatus = z.infer<typeof PublishStatus>;

export const NonEmpty = z.string().trim().min(1);
