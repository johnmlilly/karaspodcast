// Vitest stand-in for the `astro:content` virtual module. No test reads a
// collection; this only satisfies the import in src/lib/content.ts.
export async function getCollection(): Promise<never> {
  throw new Error('Content collections are not available in unit tests');
}
