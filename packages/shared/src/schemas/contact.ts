import { z } from 'zod';

export const ContactReason = z.enum(['JOB', 'FREELANCE', 'COLLABORATION', 'HELLO']);
export type ContactReason = z.infer<typeof ContactReason>;

export const ContactInput = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(200),
  reason: ContactReason,
  message: z.string().trim().min(20).max(2000),
  /** Honeypot: must stay empty. */
  website: z.string().max(0).optional(),
});
export type ContactInput = z.infer<typeof ContactInput>;
