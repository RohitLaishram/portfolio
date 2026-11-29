export type AppLink = {
  /** OS-style app name, e.g. "Projects.app". */
  app: string;
  label: string;
  href: string;
};

export const apps = {
  home: { app: 'Home.app', label: 'Home', href: '/' },
  about: { app: 'About.app', label: 'About', href: '/about' },
  experience: { app: 'Experience.app', label: 'Experience', href: '/experience' },
  projects: { app: 'Projects.app', label: 'Projects', href: '/projects' },
  skills: { app: 'Skills.app', label: 'Skills', href: '/skills' },
  arena: { app: 'Arena.app', label: 'Arena', href: '/arena' },
  terminal: { app: 'Terminal.app', label: 'Terminal', href: '/terminal' },
  resume: { app: 'Resume.app', label: 'Resume', href: '/resume' },
  contact: { app: 'Contact.app', label: 'Contact', href: '/contact' },
} satisfies Record<string, AppLink>;

/** Desktop menubar — kept to six items (docs/02-design.md §3.0). */
export const menubarLinks: AppLink[] = [
  apps.home,
  apps.about,
  apps.experience,
  apps.projects,
  apps.skills,
  apps.arena,
];

/** Mobile "More" sheet. */
export const moreLinks: AppLink[] = [
  apps.about,
  apps.experience,
  apps.skills,
  apps.resume,
  apps.contact,
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
