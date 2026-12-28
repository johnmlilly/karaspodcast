import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parsePodcastFeed } from './podcastFeed';

const sample = readFileSync('src/test/podcast-feed.xml', 'utf8');
const feed = (items: string) => `<rss><channel><title>t</title>${items}</channel></rss>`;

describe('parsePodcastFeed', () => {
  it('reads every field of a full item', () => {
    expect(parsePodcastFeed(sample)[0]).toEqual({
      id: 'post-3',
      data: {
        title: 'Newest & brightest',
        url: 'https://example.com/p/three',
        description: '<p>The third sample episode.</p>',
        image: 'https://example.com/images/three.jpg',
        audioUrl: 'https://example.com/audio/three.mp3',
        pubDate: 'Mon, 02 Nov 2026 10:00:00 GMT',
        episodeNumber: 3,
      },
    });
  });

  it('numbers episodes from the oldest item', () => {
    expect(parsePodcastFeed(sample).map((e) => e.data.episodeNumber)).toEqual([3, 2, 1]);
  });

  it('reads the guid with or without attributes', () => {
    expect(parsePodcastFeed(sample).map((e) => e.id).slice(0, 2)).toEqual(['post-3', 'post-2']);
  });

  it('falls back when optional fields are missing', () => {
    const { id, data } = parsePodcastFeed(sample)[2];
    expect(id).toBe('https://example.com/p/one');
    expect(data).toMatchObject({ description: '', image: null, audioUrl: null });
  });

  it('handles a feed with a single item', () => {
    const entries = parsePodcastFeed(feed('<item><title>Only</title><guid>a</guid></item>'));
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ id: 'a', data: { title: 'Only', episodeNumber: 1 } });
  });

  it.each(['316', '2027', '1e3', '0x10', 'true'])('keeps the text %j as a string', (text) => {
    const [entry] = parsePodcastFeed(
      feed(`<item><title><![CDATA[${text}]]></title><description>${text}</description><guid>a</guid></item>`),
    );
    expect(entry.data).toMatchObject({ title: text, description: text });
  });

  it.each([
    ['no items', feed('')],
    ['an empty document', ''],
    ['a non-RSS page', '<html><body>Not a feed</body></html>'],
  ])('returns no episodes for %s', (_name, xml) => {
    expect(parsePodcastFeed(xml)).toEqual([]);
  });
});
