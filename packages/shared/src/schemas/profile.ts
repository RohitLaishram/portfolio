import { z } from 'zod';
import { MonthDate, NonEmpty } from './common';

export const SocialLink = z.object({
  label: NonEmpty,
  url: z.url(),
});
export type SocialLink = z.infer<typeof SocialLink>;

export const Profile = z.object({
  name: NonEmpty,
  role: NonEmpty,
  headline: NonEmpty,
  shortBio: NonEmpty,
  /** Paragraphs for About.app intro. */
  about: z.array(NonEmpty).min(1),
  location: NonEmpty,
  /** null hides the availability indicator entirely. */
  availability: NonEmpty.nullable(),
  email: z.email(),
  socialLinks: z.array(SocialLink),
  resumeUrl: NonEmpty,
  resumeUpdated: MonthDate,
  currentlyLearning: z.array(NonEmpty),
  /** Years of professional experience, as stated on the resume. */
  yearsExperience: z.number().int().nonnegative(),
});
export type Profile = z.infer<typeof Profile>;
