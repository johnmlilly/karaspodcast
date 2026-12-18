# ADR-0001: Migrate karalorynlilly.com to Astro, then evaluate EmDash CMS

**Status:** Proposed — Phase 1 superseded by [ADR-0002](0002-astro-on-cloudflare-workers.md)
**Date:** 2026-12-01
**Deciders:** John (developer), Kara (editor, for the CMS decision)
**Research:** [reports/Astro EmDash migration plan.md](../../reports/Astro%20EmDash%20migration%20plan.md)

## Context

The site today is Eleventy 3 + Nunjucks on Netlify:

- **Content:** markdown blog posts, testimonials, a `/links` link-in-bio page (`src/_data/linkinbio.json`), and a home page with the contact form.
- **Episodes:** fetched at build time from the Substack podcast RSS (`src/_data/podcast.js`, eleventy-fetch + fast-xml-parser). Decap also defines a manual `episode` collection.
- **CMS:** Decap at `/admin` through Netlify Identity + Git Gateway. Kara is the only editor and isn't technical. A recent login failed with "reissue the Git Gateway token".
- **Platform features:** Netlify Forms with reCAPTCHA, `@netlify/plugin-csp-nonce`, eleventy-img, metagen, eleventy-plugin-rss.

The goal is to move to Astro with EmDash as the CMS. The research turned up these constraints:

1. **EmDash requires server rendering.** It needs `output: "server"` plus an adapter, a SQL database and a per-minute cron for scheduled publishing. Cloudflare Workers (D1 + R2) is the first-class host and Node is supported. **Netlify isn't a documented target.** So choosing EmDash also means moving off Netlify, which takes Netlify Forms, Git Gateway and the CSP nonce plugin with it.
2. **EmDash is young.** 1.0 shipped 2026-09-28 and the current release is 1.7.0. Plugins, including forms, are still 0.x. There is no markdown or Decap importer and no documented export. Several open bugs touch features this site would use: forms with Turnstile, JPEG transforms and redirect query strings.
3. **Astro is a routine port.** Target Astro 7. A static build on Netlify needs no adapter, and Decap, Netlify Forms and the CSP nonce plugin keep working unchanged.
4. **Episodes belong to Substack.** If the CMS never owns episode data, a CMS change can be undone.
5. **Netlify Free allows about 20 production deploys a month** (300 credits at 15 each), which limits scheduled rebuilds to pick up new episodes.

## Decision

Migrate in **two phases** and keep the framework change separate from the CMS change.

- **Phase 1:** port to a **static Astro 7** site on Netlify with the same CMS, forms and CSP, and ship it.
- **Phase 2:** stand up **Astro (SSR) + EmDash on Cloudflare Workers** as a spike on a preview subdomain. Kara edits real content for one week. Cut over only if she prefers it and the Workers Free limits hold. Otherwise move the static site to **Sveltia CMS** to drop the Git Gateway dependency.

**Substack RSS stays the source of truth for episodes** in both phases. Any extra episode data from the CMS (show notes, platform links) is matched to feed items by RSS GUID.

## Options considered

### Option A: Big-bang move to Astro + EmDash on Cloudflare

| Dimension | Assessment |
|---|---|
| Complexity | High: framework, CMS, host, forms and CSP all change at once |
| Cost | ~$0 on Workers Free. Limits untested: 10 ms CPU per request, ~5k image transforms a month |
| Scalability | More than enough |
| Team familiarity | Low: new CMS, new host, server-side runtime |

**Pros:** one migration, and Kara gets the best editor experience sooner.
**Cons:** when something breaks it's hard to tell which change caused it. There's no fallback if EmDash disappoints. Runtime failures can take the whole site down.

### Option B: Phased, Astro static first, then an EmDash spike (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | Low for Phase 1, medium for Phase 2 |
| Cost | $0 on both hosts |
| Scalability | More than enough |
| Team familiarity | Phase 1 keeps every known platform piece |

**Pros:** each step can be undone. The Astro work is reused whichever CMS wins. EmDash is evaluated with real editor feedback before the site depends on it.
**Cons:** two cutovers. Phase 1 still depends on Git Gateway until Phase 2 lands.

### Option C: Astro static + Sveltia CMS, no EmDash

| Dimension | Assessment |
|---|---|
| Complexity | Very low: Sveltia reuses the Decap `config.yml` and loads with one script tag |
| Cost | $0 |
| Scalability | More than enough |
| Team familiarity | High |

**Pros:** content stays in git, the site stays static, and Git Gateway is no longer needed.
**Cons:** Kara needs a GitHub account. Its editor experience is weaker than EmDash's (no passkeys, scheduling or WordPress-style drafts).

### Option D: Keep Eleventy and just swap the CMS

Rejected. It leaves out the Astro migration the project wants.

## Trade-off analysis

The real question is whether the site should have a server, more than which framework it uses. EmDash turns a static brochure site into a small web app with a database, a cron job and failures that only show up at runtime. In return Kara gets a WordPress-like editor. The Astro port is worth doing whichever CMS wins, so doing it first takes the framework risk off the table. Keeping episodes in Substack means the worst EmDash outcome is re-homing a few blog posts, the testimonials and a links list. That keeps EmDash a cheap experiment rather than a bet on the whole site.

## Consequences

- **Easier:** component templates, typed content schemas, built-in image optimization and a cleaner RSS/SEO setup. If EmDash is adopted, Kara also gets passkey or Google login with no GitHub account, drafts, preview, scheduling and a built-in sitemap.
- **Harder (with EmDash):** content lives in D1 rather than git, so backups have to be scripted. Weekly EmDash releases mean regular upgrades. CPU and transform limits have to be watched. Debugging moves into a server runtime.
- **Revisit:**
  - Whether Git Gateway is really being deprecated (unconfirmed).
  - Whether EmDash officially supports Astro 7.
  - Whether the EmDash forms plugin needs Workers Paid.
  - Whether Substack enclosure URLs stay stable.

## Action items

See the phased plan below. Each phase ends at a go/no-go gate.

---

# Migration plan

## Phase 0: Prep (½ day)

1. [ ] Land the `fix/contact-form` work: the method on `<form>`, reCAPTCHA above submit, textarea whitespace and the field patterns. Verify that reCAPTCHA works with CSP on a deploy preview. This keeps known bugs out of the port.
2. [ ] Fix the Git Gateway token in the Netlify dashboard so Kara can edit during the migration.
3. [ ] Make a URL inventory: crawl the current `public/` output and save the list of every path, feed URL and asset URL to `docs/url-inventory.txt`.
4. [ ] Inspect the Substack feed: GUID stability, enclosure URLs, how much show-note HTML it carries, and the image fields.
5. [ ] Decide what to do with the Decap `episode` collection. The recommendation is to replace it with a GUID-keyed enrichment collection or drop it.

## Phase 1: Static Astro 7 on Netlify (3–5 days)

**Branch:** `astro-migration`. Build into `dist/`. Netlify deploy previews per PR.

1. [ ] **Scaffold.** Astro 7 minimal template and Node ≥22.16 (for EmDash later). Set `site: "https://karalorynlilly.com"` and keep `output: "static"`. No adapter.
2. [ ] **Static files.** Move `src/assets`, fonts, `robots.txt` and the vanilla scripts into `public/` or `src/assets/`. Images that should be optimized go in `src/assets/`.
3. [ ] **Layouts and components.**
   - `base.njk` → `src/layouts/Base.astro`; partials → `src/components/*.astro`.
   - Watch for Astro 7 compiler problems: **unclosed tags error out** and **whitespace between elements is collapsed**.
   - The `year` shortcode → inline `new Date().getFullYear()`. The `padEpisodeNumber` filter → `src/lib/format.ts`.
4. [ ] **Content collections** (`src/content.config.ts`):
   - `blog`: `glob()` loader over the markdown, with a Zod schema using `z.coerce.date()`.
   - `testimonials`: `glob()` or `file()` loader.
   - `links`: `file()` loader over `linkinbio.json`.
   - `episodes`: a custom loader that fetches the Substack RSS with fast-xml-parser and returns GUID, title, link, description, image, pubDate and episodeNumber.
5. [ ] **Pages.** Home (`index.astro`), blog list and `[...id].astro`, `/links`, `404`. Match the URLs in the Phase 0 inventory exactly.
6. [ ] **Images.** Use `astro:assets` `<Image>`/`<Picture>` (webp, lazy) in place of the eleventy-img transform.
7. [ ] **SEO.** A `BaseHead.astro` replaces metagen. Add `@astrojs/sitemap`. Use `@astrojs/rss` only if the site already publishes a feed, and keep its URL identical.
8. [ ] **Podcast JSON-LD.** Add `PodcastSeries` and `PodcastEpisode` with stable `@id`s.
9. [ ] **Contact form.** Port the fixed markup verbatim (`data-netlify`, `data-netlify-recaptcha`, hidden `form-name`). Add a hidden skeleton form in `public/` if Netlify doesn't detect the form. Check the deploy log for detection.
10. [ ] **CSP.** Keep `@netlify/plugin-csp-nonce` and don't enable Astro `security.csp` at the same time.
11. [ ] **Decap.** Move it to `public/admin/` and update the collection `folder` and `file` paths and `media_folder`/`public_folder`.
12. [ ] **Testimonials slider.** Load a11y-slider from a `<script>` in the testimonials component.
13. [ ] **Episode refresh.** Add a Netlify build hook plus a scheduled trigger at most once a day, to stay inside the ~20 deploys a month. A Cloudflare cron Worker that POSTs the hook is fine. Also rebuild on demand after an episode drops.
14. [ ] **Netlify config.** Update `netlify.toml` to `command = "npm run build"` and `publish = "dist"`, and add `_redirects` for any URL that changed.

**Phase 1 go/no-go:**
- The URL diff between the old `public/` and the new `dist/` is empty, or every difference is redirected.
- Lighthouse scores are at least equal to the old site.
- A real submission on the deploy preview shows up in Netlify Forms.
- Kara edits a post in Decap and the deploy picks it up.
- Then merge and remove the Eleventy dependencies.

## Phase 2: EmDash spike on Cloudflare (1 week of elapsed time, ~2 days of work)

**Branch:** `emdash-spike`. Hosted at `cms-preview.karalorynlilly.com` on Workers. Production stays on Netlify.

1. [ ] **Cloudflare setup.** Create the account resources: a Worker with static assets, D1, R2, and the `* * * * *` cron trigger. Skip Durable Objects because there's one editor. Stay on Workers Free.
2. [ ] **Add EmDash.** `output: "server"` with the Cloudflare adapter. **Test Astro 7 compatibility first.** If it fails, stop or pin Astro 6.
3. [ ] **Schema.** Use `seed/seed.json` in git and keep it minimal, with no plugin-specific fields:
   - `posts`: title, date, description, body (rich text), cover image.
   - `testimonials`: name, quote, optional photo.
   - `links`: a singleton with name, bio, hero image, socials and a repeater of `{label, url}`.
   - `episodeExtras`: guid (unique), show notes, Spotify, YouTube and Apple URLs. Optional.
4. [ ] **Import script** (`scripts/import-to-emdash.ts`). Parse the markdown frontmatter, convert markdown to Portable Text, upload media with `emdash media`, and create entries with `emdash content` or the REST API. It runs once.
5. [ ] **Rewire pages.** Read content with `getEmDashCollection`. The episodes loader becomes an Astro **live collection** with `Astro.cache` hints of about 1 hour, which removes the need for rebuilds. Render `<EmDashHead>` and drop `@astrojs/sitemap` and BaseHead pieces that duplicate it.
6. [ ] **Contact form.** Use an **Astro Action** that verifies a Turnstile token server-side and sends through Cloudflare Email Sending to Kara's verified address (free). Don't use the 0.x forms plugin.
7. [ ] **CSP.** Use Astro `security.csp` (hash-based). Allow `challenges.cloudflare.com` for Turnstile, which replaces the reCAPTCHA allowances.
8. [ ] **Backups.** A nightly scheduled export of all collections to JSON, committed to the repo. This covers the 7-day D1 Time Travel window and the missing export tooling.
9. [ ] **Onboard Kara.** Configure an email provider for invites, or send the invite link by hand. She signs in with a passkey or Google.
10. [ ] **Trial week.** Kara publishes and edits real posts and updates `/links`. Watch CPU time per request in Workers analytics, the image transform count and errors.

**Phase 2 go/no-go:**
- **Go if:** Kara prefers EmDash, p95 CPU stays under 10 ms on the main pages (or $5 Workers Paid is acceptable), the form delivers reliably, and the nightly export runs.
- **No-go:** keep the static Phase 1 site and swap Decap for **Sveltia CMS**. That takes one script tag, the same `config.yml` and a small GitHub OAuth helper, and Kara needs a GitHub account.

## Phase 3: Cutover (if go, ½ day)

1. [ ] Lower the DNS TTL a day ahead. Move DNS to Cloudflare and attach the custom domain to the Worker.
2. [ ] Port `_redirects` and `_headers`.
3. [ ] Run a final content sync, or freeze Decap edits during the cutover.
4. [ ] Smoke test the home page, `/links`, blog posts, a form submission, the sitemap, the feeds and the admin login.
5. [ ] Keep the Netlify site deployable for 2 weeks as a rollback (switch DNS back), then delete Decap/`admin/`, `netlify.toml` and the Netlify Forms markup.

## Risks and mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Astro 7 compiler breaks ported Nunjucks markup | High | Fix it during the port. The compiler errors are explicit. |
| Netlify misses the form in Astro output | Medium | Hidden skeleton form, then check the deploy log |
| Git Gateway breaks before Phase 2 | Medium | Sveltia swap is ready (under 1 hour) |
| EmDash doesn't support Astro 7 | Medium | Test first in Phase 2. Pin Astro 6 or stop. |
| Workers Free CPU (10 ms) exceeded | Medium | Cache episodes, use route caching, or pay $5/month |
| EmDash churn or abandonment | Medium | Nightly JSON export to git, minimal schema, episodes stay in Substack |
| Substack copy outranks site episode pages | Medium | Site pages carry different content: summary, takeaways, links and a player |
| Feed or URL changes break subscribers or SEO | Low | URL inventory diff and identical feed paths |
