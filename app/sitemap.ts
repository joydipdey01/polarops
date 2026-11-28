import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/signup', '/login', '/privacy', '/cookies', '/terms'];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date() }));
}
