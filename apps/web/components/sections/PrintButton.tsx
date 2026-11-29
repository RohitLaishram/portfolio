'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/primitives/Button';

export function PrintButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      <Printer aria-hidden="true" className="size-4" />
      Print / Save as PDF
    </Button>
  );
}
