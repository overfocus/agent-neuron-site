import type { MetadataRoute } from 'next';
import { NAV, SITE } from '@/data/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...NAV.map((n) => n.href)].map((p) => ({ url: `${SITE.url}${p === '/' ? '' : p}` }));
}
