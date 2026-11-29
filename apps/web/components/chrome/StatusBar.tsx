import type { Profile } from '@dev-os/shared';
import { siteConfig } from '@/lib/site';
import { Clock } from './Clock';

export function StatusBar({ profile }: { profile: Profile }) {
  return (
    <div className="border-t border-line">
      <div className="mx-auto flex min-h-8 w-full max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 font-mono text-mono-xs tracking-[0.06em] text-fg-faint uppercase sm:px-6 lg:px-8">
        {profile.availability ? (
          <span className="inline-flex items-center gap-2 text-fg-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {profile.availability}
          </span>
        ) : null}
        <span>
          {profile.location} ·{' '}
          <Clock timeZone={siteConfig.timeZone} label={siteConfig.timeZoneLabel} />
        </span>
        <span className="sm:ml-auto">
          build {siteConfig.build}
          {siteConfig.repoUrl ? (
            <>
              {' · '}
              <a
                href={siteConfig.repoUrl}
                className="hover:text-accent"
                target="_blank"
                rel="noopener noreferrer"
              >
                source ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}
