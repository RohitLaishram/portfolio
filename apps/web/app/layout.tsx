import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/chrome/Providers';
import { siteConfig } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: 'Rohit Laishram — Full Stack Developer', template: '%s — Rohit Laishram' },
  description:
    'Full Stack Developer who modernises legacy systems and builds AI-powered software. .NET, Node.js, React/Next.js and LLM integration.',
};

export const viewport: Viewport = {
  themeColor: '#0b0c0d',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
