import type { Profile } from '@dev-os/shared';
import Link from 'next/link';
import { apps } from '@/lib/nav';
import { StatusBar } from './StatusBar';

const columns = [
  { title: 'Portfolio', links: [apps.about, apps.experience, apps.projects, apps.skills] },
  { title: 'Play', links: [apps.arena, apps.terminal] },
  { title: 'Hire', links: [apps.resume, apps.contact] },
];

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="mt-24 border-t border-line pb-[calc(var(--dock-height)+env(safe-area-inset-bottom))] lg:pb-0 print:hidden">
      <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="text-body font-medium">{profile.name}</p>
          <p className="text-small text-fg-muted">{profile.role}</p>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-small">
            {profile.socialLinks.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-fg-muted hover:text-accent"
                >
                  {s.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} className="text-fg-muted hover:text-accent">
                Email
              </a>
            </li>
          </ul>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={`Footer: ${col.title}`}>
            <p className="mb-3 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase">
              {col.title}
            </p>
            <ul className="flex flex-col gap-2 text-small">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-fg-muted hover:text-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <StatusBar profile={profile} />
    </footer>
  );
}
