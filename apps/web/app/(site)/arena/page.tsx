import type { Metadata } from 'next';
import { ComingSoon } from '@/components/sections/ComingSoon';

export const metadata: Metadata = { title: 'Code Arena', robots: { index: false } };

export default function ArenaPage() {
  return (
    <ComingSoon
      path="~/arena"
      title="Code Arena"
      description="Bug Hunter and Predict the Output — short C#, JavaScript and TypeScript challenges with hints and explanations. Arriving soon."
    />
  );
}
