import type { ReactNode } from 'react';
import { OsProvider } from '@/components/os/OsProvider';
import { contentSource } from '@/lib/content';
import { Dock } from './Dock';
import { Footer } from './Footer';
import { Menubar } from './Menubar';

/** Global public-site chrome: skip link, menubar, dock, footer + status bar. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const profile = await contentSource.getProfile();
  return (
    <OsProvider>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#content"
          className="sr-only z-50 rounded-control bg-accent px-4 py-2 text-small font-medium text-accent-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Menubar />
        <main id="content" tabIndex={-1} className="flex-1 outline-none focus-visible:shadow-none">
          {children}
        </main>
        <Footer profile={profile} />
        <Dock />
      </div>
    </OsProvider>
  );
}
