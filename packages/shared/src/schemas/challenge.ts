import { z } from 'zod';
import { NonEmpty, PublishStatus, Slug } from './common';

export const ChallengeType = z.enum(['BUG_HUNTER', 'PREDICT_OUTPUT', 'LOGIC_SPRINT']);
export type ChallengeType = z.infer<typeof ChallengeType>;

export const Difficulty = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
export type Difficulty = z.infer<typeof Difficulty>;

export const CodeLanguage = z.enum(['CSHARP', 'JAVASCRIPT', 'TYPESCRIPT', 'PYTHON']);
export type CodeLanguage = z.infer<typeof CodeLanguage>;

export const ChoiceOption = z.object({ id: NonEmpty, label: NonEmpty });
export type ChoiceOption = z.infer<typeof ChoiceOption>;

export const AnswerFormat = z.enum(['LINE_SELECT', 'SINGLE_CHOICE', 'EXACT_TEXT']);
export type AnswerFormat = z.infer<typeof AnswerFormat>;

/** Answer spec — server-side only. Never included in public projections. */
export const AnswerSpec = z.discriminatedUnion('format', [
  z.object({
    format: z.literal('LINE_SELECT'),
    lines: z.array(z.number().int().positive()).min(1),
  }),
  z.object({ format: z.literal('SINGLE_CHOICE'), optionId: NonEmpty }),
  z.object({ format: z.literal('EXACT_TEXT'), text: z.string() }),
]);
export type AnswerSpec = z.infer<typeof AnswerSpec>;

export const Challenge = z.object({
  slug: Slug,
  type: ChallengeType,
  difficulty: Difficulty,
  language: CodeLanguage,
  title: NonEmpty,
  prompt: NonEmpty,
  code: NonEmpty,
  options: z.array(ChoiceOption).optional(),
  answer: AnswerSpec,
  hints: z.array(NonEmpty).min(1),
  explanation: z.string().trim().min(40),
  tags: z.array(NonEmpty).default([]),
  homepage: z.boolean().default(false),
  status: PublishStatus.default('PUBLISHED'),
  order: z.number().int(),
});
export type Challenge = z.infer<typeof Challenge>;

/** What visitors receive: no answer, no explanation. */
export const PublicChallenge = Challenge.omit({ answer: true, explanation: true }).extend({
  answerFormat: AnswerFormat,
});
export type PublicChallenge = z.infer<typeof PublicChallenge>;
