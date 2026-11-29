import type { MetadataRoute } from 'next';
import { contentSource } from '@/lib/content';
import { siteConfig } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await contentSource.getProjects();
  const pages = ['', '/about', '/experience', '/projects', '/skills', '/resume', '/contact'];
  return [
    ...pages.map((p) => ({
      url: `${siteConfig.url}${p}`,
      changeFrequency: 'monthly' as const,
      priority: p === '' ? 1 : 0.8,
    })),
    ...projects.map((p) => ({
      url: `${siteConfig.url}/projects/${p.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
