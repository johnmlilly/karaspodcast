import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { XMLParser } from 'fast-xml-parser';

// Substack owns episode data. Fetched at build time; rebuild to pick up new
// episodes. EmDash later turns this into a live collection (see the ADR).
const PODCAST_RSS = 'https://api.substack.com/feed/podcast/7074658.rss';

const episodes = defineCollection({
  loader: {
    name: 'substack-rss',
    load: async ({ store, parseData, logger }) => {
      // Substack 403s the default Node fetch UA from CI/datacenter IPs.
      const res = await fetch(PODCAST_RSS, {
        headers: {
          'User-Agent': 'karaspodcast-site-build (+https://www.karalorynlilly.com)',
          Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8',
        },
      });
      if (!res.ok) throw new Error(`Podcast RSS fetch failed: ${res.status}`);
      const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
      const feed = parser.parse(await res.text());
      const raw = feed?.rss?.channel?.item ?? [];
      const items: any[] = Array.isArray(raw) ? raw : [raw];
      store.clear();
      // The feed lists newest first; episode 1 is the oldest item.
      for (const [index, item] of items.entries()) {
        const guid = typeof item.guid === 'object' ? item.guid['#text'] : item.guid;
        const id = String(guid ?? item.link);
        store.set({
          id,
          data: await parseData({
            id,
            data: {
              title: item.title,
              url: item.link,
              description: item.description ?? '',
              image: item['itunes:image']?.href ?? null,
              audioUrl: item.enclosure?.url ?? null,
              pubDate: item.pubDate,
              episodeNumber: items.length - index,
            },
          }),
        });
      }
      logger.info(`Loaded ${items.length} episodes from Substack`);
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
