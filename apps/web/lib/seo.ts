import type { Profile, Project } from '@dev-os/shared';
import type { Metadata } from 'next';
import { siteConfig } from './site';

/** Per-page metadata with consistent OG/Twitter fields and a canonical URL. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: 'website', siteName: 'Rohit Laishram' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export function personJsonLd(profile: Profile, knowsAbout: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: profile.shortBio,
    url: siteConfig.url,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: profile.location },
    sameAs: profile.socialLinks.map((s) => s.url),
    knowsAbout,
  };
}

export function projectJsonLd(project: Project, profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: project.tagline,
    description: project.summary,
    url: `${siteConfig.url}/projects/${project.slug}`,
    author: { '@type': 'Person', name: profile.name },
    keywords: project.stack.join(', '),
  };
}
