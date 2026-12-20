import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.url,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
