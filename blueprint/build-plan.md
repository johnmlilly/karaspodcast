# Build Plan

List the features that make up your project, high level and in rough build order.
Keep each item to one line; the details come later in `/feature`.

Run `/feature` to spec the next unchecked item, or `/feature 2` to pick one.
Keep completed items checked and append new features as the project grows.
Do not renumber completed features; their archived specs refer to those IDs.

## Your features

- [x] 1. **Astro port** - Eleventy/Nunjucks site rebuilt in Astro 7 with identical pages and URLs (`/`, `/links/`, 404)
- [x] 2. **Cloudflare Workers hosting** - `@astrojs/cloudflare` adapter, `wrangler.jsonc`, workers.dev preview deploy
- [x] 3. **Contact form on Cloudflare** - Astro Action + Turnstile + Email Service binding, replacing Netlify Forms/reCAPTCHA
- [x] 4. **CSP without Netlify** - Astro `security.csp` hashes with an allowlist for analytics, SnapWidget and Turnstile
- [ ] 5. **Production cutover** - real Turnstile keys, secrets, Email Routing destination, custom domain on the Worker, retire Netlify
- [ ] 6. **Episode refresh** - Workers Builds deploy hook triggered daily so new Substack episodes appear without a manual deploy
- [ ] 7. **Pages CMS unblock** - add the Pages CMS GitHub App to the `main` ruleset bypass list so Kara's saves commit
- [ ] 8. **EmDash spike** - SSR + D1/R2 + cron on a preview subdomain, content imported, Kara trial week (ADR-0001 Phase 2)
- [ ] 9. **EmDash cutover or fallback** - adopt EmDash if the trial passes, otherwise stay on Pages CMS
