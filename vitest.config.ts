import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Plain Vitest rather than Astro's getViteConfig: that loads the Cloudflare
// adapter, whose Vite plugin refuses to start under Vitest on Node 24. The
// aliases cover the virtual modules the tested code imports.
export default defineConfig({
  resolve: {
    alias: {
      'astro:actions': local('./src/test/astro-actions-stub.ts'),
      'astro:content': local('./src/test/astro-content-stub.ts'),
      'cloudflare:workers': local('./src/test/cloudflare-workers-stub.ts'),
    },
  },
  test: { include: ['src/**/*.test.ts'] },
});
