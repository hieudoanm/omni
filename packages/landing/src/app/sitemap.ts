import type { MetadataRoute } from 'next';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-static';

const SITE_URL = 'https://hieudoanm.github.io/open.harness';

const MINI_APPS_DIR = path.join(process.cwd(), 'src/app/apps/(products)/mini-apps');

const miniAppSlugs = (): string[] =>
  readdirSync(MINI_APPS_DIR, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() && existsSync(path.join(MINI_APPS_DIR, entry.name, 'page.tsx')),
    )
    .map((entry) => entry.name)
    .sort();

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
  { url: `${SITE_URL}/apps`, changeFrequency: 'weekly', priority: 0.9 },
  {
    url: `${SITE_URL}/apps/mini-apps`,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  ...miniAppSlugs().map((slug) => ({
    url: `${SITE_URL}/apps/mini-apps/${slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
];

export default sitemap;
