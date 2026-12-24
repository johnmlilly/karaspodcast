import { describe, expect, it } from 'vitest';
import { getLinkInBio } from './content';
import { padEpisodeNumber } from './format';
import { resolveImage } from './images';

// Kara edits this data in Pages CMS, so these run against the real file.
describe('link-in-bio data', () => {
  const data = getLinkInBio();
  const links = [...data.linksAfterCalendar, ...data.linksAfterPodcast, ...data.favorites];

  it('matches the schema and has links', () => {
    expect(data.name).not.toBe('');
    expect(links.length).toBeGreaterThan(0);
  });

  it('only points at images that exist', () => {
    const paths = [data.heroImage, data.podcast.bannerImage, ...links.map((l) => l.image)];
    for (const path of paths.filter(Boolean)) expect(resolveImage(path), path).toBeDefined();
  });
});

describe('resolveImage', () => {
  it('accepts paths with or without a leading slash', () => {
    const image = resolveImage('/assets/links/sons-story.jpg');
    expect(image).toBeDefined();
    expect(resolveImage('assets/links/sons-story.jpg')).toBe(image);
  });

  it.each([undefined, null, ''])('returns undefined for %j', (path) => {
    expect(resolveImage(path)).toBeUndefined();
  });

  it('throws for an image that is not there', () => {
    expect(() => resolveImage('/assets/links/missing.jpg')).toThrow('Image not found');
  });
});

describe('padEpisodeNumber', () => {
  it.each([
    [1, '01'],
    [10, '10'],
    [100, '100'],
  ])('formats %i as %s', (n, expected) => {
    expect(padEpisodeNumber(n)).toBe(expected);
  });
});
