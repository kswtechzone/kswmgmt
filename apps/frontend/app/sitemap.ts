import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const routes = [
    '',
    '/marketing/features',
    '/marketing/pricing',
    '/marketing/about',
    '/marketing/contact',
    '/marketing/blog',
    '/marketing/faq',
    '/marketing/privacy',
    '/marketing/terms',
    '/auth/login',
    '/auth/register',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
