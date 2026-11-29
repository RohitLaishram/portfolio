import { contentSource } from '@/lib/content';
import { ogImage, ogSize } from '@/lib/og';

export const alt = 'Rohit Laishram — Full Stack Developer';
export const size = ogSize;
export const contentType = 'image/png';

export default async function Image() {
  const profile = await contentSource.getProfile();
  return ogImage({
    path: '~/home — rohit laishram',
    title: profile.headline,
    subtitle: `${profile.role} · ${profile.location}`,
  });
}
