# Kara's Podcast

Website for Kara Loryn Lilly's *Everything is Grace* podcast at
[karalorynlilly.com](https://karalorynlilly.com): a landing page with episodes
from the Substack feed, a guest inquiry form, and a `/links` link-in-bio page.

## Stack

- **[Astro 7](https://astro.build/)**: pages are prerendered to static HTML
- **[Cloudflare Workers](https://developers.cloudflare.com/workers/)**: hosting via `@astrojs/cloudflare`; the contact form runs as an Astro Action in the Worker
- **[Pages CMS](https://pagescms.org/)**: git-based CMS; editors sign in by email, no GitHub account needed
- **Cloudflare Turnstile + Email Service**: spam protection and delivery for the contact form
- Episodes come from the Substack podcast RSS at build time

Decisions are recorded in [`docs/adr/`](docs/adr/). The roadmap (including the
planned move to EmDash) is in [`blueprint/build-plan.md`](blueprint/build-plan.md).

## Develop

Requires Node 22.23.4 or newer.

```bash
npm install
npm run dev       # Astro dev server (workerd) at http://localhost:4321
npm run check     # type check
npm run preview   # production build served by wrangler
```

To test the contact form locally, create `.dev.vars` (git-ignored) with
Cloudflare's Turnstile test secret and any address:

```
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
CONTACT_TO=you@example.com
```

Locally the email is not sent; wrangler logs it instead.

## Layout

| Path | What |
| --- | --- |
| `src/pages/` | `index.astro`, `links/index.astro`, `404.astro` |
| `src/components/` | header, footer, SEO, testimonials, contact form, link cards |
| `src/actions/index.ts` | contact form Action (Turnstile + email) |
| `src/content.config.ts` | episodes (Substack RSS) and testimonials collections |
| `src/lib/content.ts` | the one place pages read content from |
| `src/data/linkinbio.json` | `/links` content (Pages CMS) |
| `src/content/testimonials/` | testimonials (Pages CMS) |
| `src/assets/` | images optimized at build (CMS photos live here) |
| `public/` | CSS, fonts, logos, plain scripts, served as-is |

## Deploy

```bash
npm run deploy    # astro build && wrangler deploy
```

One-time Cloudflare setup:

1. **Turnstile:** create a widget for `karalorynlilly.com` (and the workers.dev
   host while previewing). Set the site key as the `PUBLIC_TURNSTILE_SITE_KEY`
   build variable and the secret with `npx wrangler secret put TURNSTILE_SECRET_KEY`.
2. **Email Routing:** enable it on karalorynlilly.com and add and verify Kara's
   inbox as a destination address. Then run `npx wrangler secret put CONTACT_TO`
   with that address.
3. **Workers Builds (optional):** connect this GitHub repo to the `karaspodcast`
   Worker so pushes to `main` deploy, and add a daily deploy-hook trigger to
   pick up new episodes.
4. **Custom domain:** uncomment `routes` in `wrangler.jsonc` once the preview
   is approved.

## Editing content

Edit the Links page and testimonials at [app.pagescms.org](https://app.pagescms.org).
Fields are defined in `.pages.yml`, and each save commits to `main`.

## License

MIT. See `LICENSE`.
