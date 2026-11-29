'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PaletteButton } from '@/components/os/OsButtons';
import { buttonClasses } from '@/components/primitives/Button';
import { cn } from '@/lib/cn';
import { apps, isActivePath, menubarLinks } from '@/lib/nav';
import { Logo } from './Logo';

export function Menubar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {menubarLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <li key={link.href} className="relative">
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block px-3 py-2 text-small transition-colors duration-[120ms] ease-os',
                      active ? 'text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {link.label}
                  </Link>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-3 -bottom-[11px] h-px bg-accent transition-opacity duration-200 ease-os',
                      active ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </li>
              );
            })}
          </ul>
        </nav>
        <PaletteButton className="ml-auto lg:ml-0" />
        <Link
          href={apps.resume.href}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          Resume
        </Link>
      </div>
    </header>
  );
}
