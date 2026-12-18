// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Pages are prerendered to static HTML. Only on-demand routes (the contact
// form Action) run in the Worker. EmDash will later switch this to
// server output; see docs/adr/0001-astro-emdash-migration.md.
export default defineConfig({
  site: 'https://karalorynlilly.com',
  trailingSlash: 'ignore',
  // No Astro sessions; avoids auto-provisioning a KV namespace on deploy.
  session: false,
  adapter: cloudflare({
    // Optimize images with sharp at build time; no Images binding needed.
    imageService: 'compile',
  }),
  env: {
    schema: {
      // Cloudflare's always-pass test key by default. Set the real key as a
      // build variable in Workers Builds (and in .env locally if wanted).
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        default: '0x4AAAAAAGcGDDlfbHmcAGc4',
      }),
    },
  },
  security: {
    csp: {
      scriptDirective: {
        resources: [
          "'self'",
          'https://plausible.io',
          'https://www.clarity.ms',
          'https://*.clarity.ms',
          'https://cdn.lightwidget.com',
          'https://challenges.cloudflare.com',
        ],
      },
      styleDirective: {
        // Third-party widgets (Video.js, Turnstile, LightWidget) set inline styles.
        resources: ["'self'", "'unsafe-inline'"],
      },
    },
  },
});
