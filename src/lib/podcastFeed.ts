import { XMLParser } from 'fast-xml-parser';

// Turns the Substack podcast RSS into episode entries. Kept free of Astro and
// network code so it can be unit tested; src/content.config.ts validates the
// result against the episodes schema.
export function parsePodcastFeed(xml: string) {
  // parseTagValue off: otherwise a title like "316" becomes a number, which the
  // episodes schema rejects, failing the build.
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', parseTagValue: false });
  const raw = parser.parse(xml)?.rss?.channel?.item ?? [];
  const items: any[] = Array.isArray(raw) ? raw : [raw];

  // The feed lists newest first; episode 1 is the oldest item.
  return items.map((item, index) => {
    const guid = typeof item.guid === 'object' ? item.guid['#text'] : item.guid;
    return {
      id: String(guid ?? item.link),
      data: {
        title: item.title,
        url: item.link,
        description: item.description ?? '',
        image: item['itunes:image']?.href ?? null,
        audioUrl: item.enclosure?.url ?? null,
        pubDate: item.pubDate,
        episodeNumber: items.length - index,
      },
    };
  });
}
