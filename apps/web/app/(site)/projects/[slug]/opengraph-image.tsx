import { contentSource } from '@/lib/content';
import { ogImage, ogSize } from '@/lib/og';

export const alt = 'Project case study';
export const size = ogSize;
export const contentType = 'image/png';

export async function generateStaticParams() {
  const projects = await contentSource.getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await contentSource.getProject(slug);
  return ogImage({
    path: `~/projects/${slug}.md`,
    title: project?.title ?? 'Project',
    subtitle: project?.tagline ?? '',
  });
}
