import type { Metadata } from 'next';
import { ComingSoon } from '@/components/sections/ComingSoon';

export const metadata: Metadata = { title: 'Terminal', robots: { index: false } };

export default function TerminalPage() {
  return (
    <ComingSoon
      path="~/terminal"
      title="Terminal"
      description="An interactive terminal for exploring this portfolio with commands like help, projects and contact. Arriving soon."
    />
  );
}
