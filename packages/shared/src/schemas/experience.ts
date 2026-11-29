import { z } from 'zod';
import { MonthDate, NonEmpty, Slug } from './common';

export const Organization = z.object({
  id: Slug,
  name: NonEmpty,
  location: NonEmpty,
  url: z.url().optional(),
});
export type Organization = z.infer<typeof Organization>;

export const PositionType = z.enum(['FULL_TIME', 'INTERNSHIP']);
export type PositionType = z.infer<typeof PositionType>;

export const Position = z.object({
  id: Slug,
  organizationId: Slug,
  title: NonEmpty,
  type: PositionType,
  startDate: MonthDate,
  /** null = present */
  endDate: MonthDate.nullable(),
  summary: NonEmpty.optional(),
  /** Bullets for positions without separate project entries (e.g. internships). */
  highlights: z.array(NonEmpty).default([]),
  order: z.number().int(),
});
export type Position = z.infer<typeof Position>;

export const Education = z.object({
  institution: NonEmpty,
  degree: NonEmpty,
  location: NonEmpty,
  startDate: MonthDate,
  endDate: MonthDate,
  grade: NonEmpty.optional(),
  showGrade: z.boolean().default(false),
});
export type Education = z.infer<typeof Education>;

export const Certification = z.object({
  name: NonEmpty,
  issuer: NonEmpty,
  issuedAt: MonthDate.optional(),
  credentialId: NonEmpty.optional(),
  verifyUrl: z.url().optional(),
  order: z.number().int(),
});
export type Certification = z.infer<typeof Certification>;
