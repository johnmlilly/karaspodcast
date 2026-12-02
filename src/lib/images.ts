import type { ImageMetadata } from 'astro';

// CMS content stores public-style paths like "/assets/links/foo.jpg" while the
// files live in src/assets so Astro can optimize them. Map one to the other.
const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{jpg,jpeg,png,webp,gif,avif}',
  { eager: true },
);

export function resolveImage(path: string | undefined | null): ImageMetadata | undefined {
  if (!path) return undefined;
  const key = `/src${path.startsWith('/') ? path : `/${path}`}`;
  const found = images[key]?.default;
  if (!found) throw new Error(`Image not found in src/assets: ${path}`);
  return found;
}
