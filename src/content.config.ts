import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { readFile } from 'node:fs/promises';
import { parsePodcastFeed } from './lib/podcastFeed';

// Substack owns episode data. Fetched at build time; rebuild to pick up new
// episodes. EmDash later turns this into a live collection (see the ADR).
const PODCAST_RSS = 'https://api.substack.com/feed/podcast/7074658.rss';

// Substack answers GitHub's runners with a 403, so `npm run verify` sets
// PODCAST_RSS_FILE to build from a saved sample. Never set it for a deploy.
async function loadFeed(): Promise<{ xml: string; source: string }> {
  const file = process.env.PODCAST_RSS_FILE;
  if (file) return { xml: await readFile(file, 'utf8'), source: file };

  const res = await fetch(PODCAST_RSS);
  if (!res.ok) throw new Error(`Podcast RSS fetch failed: ${res.status}`);
  return { xml: await res.text(), source: 'Substack' };
}

const episodes = defineCollection({
  loader: {
    name: 'substack-rss',
    load: async ({ store, parseData, logger }) => {
      const { xml, source } = await loadFeed();
      const entries = parsePodcastFeed(xml);
      store.clear();
      for (const { id, data } of entries) {
        store.set({ id, data: await parseData({ id, data }) });
      }
      logger.info(`Loaded ${entries.length} episodes from ${source}`);
    },
  },
  schema: z.object({
    title: z.string(),
    url: z.url(),
    description: z.string(),
    image: z.url().nullable(),
    audioUrl: z.url().nullable(),
    pubDate: z.coerce.date(),
    episodeNumber: z.number().int(),
  }),
});

// Edited in Pages CMS (see .pages.yml).
const testimonials = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/testimonials' }),
  schema: z.object({
    name: z.string(),
    quote: z.string(),
    date: z.coerce.date(),
  }),
});

export const collections = { episodes, testimonials };
