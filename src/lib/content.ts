// Single place where pages read content. Swapping the source (e.g. to
// EmDash's getEmDashCollection) should only touch this file.
import { getCollection } from 'astro:content';
import { z } from 'astro/zod';
import linkinbioJson from '../data/linkinbio.json';

export async function getEpisodes() {
  const entries = await getCollection('episodes');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => b.episodeNumber - a.episodeNumber); // newest first
}

export async function getTestimonials() {
  const entries = await getCollection('testimonials');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

const icon = z.enum(['calendar', 'leaf', 'heart', 'book', 'coffee', 'bread', 'headphones', 'tv']);

const link = z.object({
  title: z.string(),
  description: z.string().optional(),
  url: z.string(),
  image: z.string().optional(),
  icon: icon.optional(),
  code: z.string().optional(),
  codeLabel: z.string().optional(),
});

// Mirrors the "linkinbio" file in .pages.yml. Keep them in sync.
const linkinbioSchema = z.object({
  name: z.string(),
  bio: z.string().default(''),
  heroImage: z.string().optional(),
  social: z
    .object({
      instagram: z.string().optional(),
      youtube: z.string().optional(),
      pinterest: z.string().optional(),
      spotify: z.string().optional(),
      apple: z.string().optional(),
    })
    .default({}),
  calendar: z
    .object({
      show: z.boolean().default(true),
      eyebrow: z.string().optional(),
      title: z.string().optional(),
      tagline: z.string().optional(),
      image: z.string().optional(),
      launchDate: z.string().optional(),
      notifyUrl: z.string().optional(),
      shopUrl: z.string().optional(),
    })
    .default({ show: false }),
  linksAfterCalendar: z.array(link).default([]),
  newsletter: z
    .object({
      show: z.boolean().default(true),
      eyebrow: z.string().optional(),
      title: z.string().optional(),
      description: z.string().optional(),
      subscribeUrl: z.string().optional(),
      finePrint: z.string().optional(),
    })
    .default({ show: false }),
  currentlyTitle: z.string().optional(),
  currently: z
    .array(z.object({ label: z.string().optional(), text: z.string().optional(), icon: icon.optional() }))
    .default([]),
  podcast: z
    .object({
      show: z.boolean().default(true),
      bannerImage: z.string().optional(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      badge: z.string().optional(),
      intro: z.string().optional(),
      episodes: z.array(z.object({ title: z.string().optional(), url: z.string().optional() })).default([]),
    })
    .default({ show: false, episodes: [] }),
  linksAfterPodcast: z.array(link).default([]),
  favoritesTitle: z.string().optional(),
  favorites: z.array(link).default([]),
  disclosure: z.string().optional(),
});

export type LinkItem = z.infer<typeof link>;
export type IconName = z.infer<typeof icon>;

export function getLinkInBio() {
  return linkinbioSchema.parse(linkinbioJson);
}
