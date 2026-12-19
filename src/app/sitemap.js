export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bahrainmarthomaparish.org';

  const routes = [
    '',
    '/about',
    '/leadership',
    '/ministries',
    '/ministries/yuvajana-sakhyam',
    '/ministries/sunday-school',
    '/ministries/sevika-sangham',
    '/ministries/edavaka-mission',
    '/ministries/choir',
    '/ministries/senior-citizens',
    '/events',
    '/gallery',
    '/messages',
    '/word-of-god',
    '/newsletters',
    '/parish-forms',
    '/church-calendar',
    '/watch-live',
    '/contact',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
