'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buttonClasses } from '@/components/primitives/Button';
import { cn } from '@/lib/cn';
import { apps, isActivePath, menubarLinks } from '@/lib/nav';
import { Logo } from './Logo';

export function Menubar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center gap-6 px-4 sm:px-6 lg:px-8">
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
                  {active ? (
                    <motion.span
                      layoutId="menubar-active"
                      className="absolute inset-x-3 -bottom-[11px] h-px bg-accent"
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
        <Link
          href={apps.resume.href}
          className={buttonClasses({
            variant: 'secondary',
            size: 'sm',
            className: 'ml-auto lg:ml-0',
          })}
        >
          Resume
        </Link>
      </div>
    </header>
  );
}
