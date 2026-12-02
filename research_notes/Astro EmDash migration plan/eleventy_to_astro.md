# Migrating a small Eleventy 3 site to Astro (as of December 2026)

Context: the current site uses Eleventy 3 with Nunjucks layouts and partials, Markdown posts with frontmatter, `_data` JSON, and a Substack RSS episode fetch (eleventy-fetch with a 1h cache, plus fast-xml-parser). It also uses eleventy-img, metagen, eleventy-plugin-rss, CSS/JS bundles, passthrough copy, a11y-slider, Netlify with @netlify/plugin-csp-nonce, Netlify Forms with reCAPTCHA, and Decap CMS with git-gateway.

## Version landscape: what is "current Astro" in Dec 2026?

### Takeaway
Astro 7 is the current major. It shipped June 22, 2026, with 7.x point releases since; a 7.2.7 tag exists. Astro 6 (March 10, 2026) made the breaking changes most relevant here: legacy content collections removed, CSP stable, live collections stable, Node 22. Astro 7's breaking changes are a new Rust compiler and Sätteri as the default Markdown pipeline.

### Cited Findings
- Astro 6.0 shipped stable on March 10, 2026, and Netlify supported it from day one. — [Netlify changelog](https://www.netlify.com/changelog/2026-03-10-astro-6.md); [Astro 6 blog](https://astro.build/blog/astro-6)
- Astro 6 changes:
  - Requires Node 22. Node 18 and 20 are dropped; the upgrade guide says 22.12.0+.
  - Uses Vite 7 and Shiki 4.
  - Uses Zod 4, imported from `astro/zod` (no longer from `astro:content`).
  - Stabilizes live content collections and CSP.
  - Ships a built-in Fonts API (`<Font />` from `astro:assets`, self-hosted, with providers such as fontsource and Google).

  — [Astro 6 blog](https://astro.build/blog/astro-6); [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)
- Astro 7 released June 22, 2026.
  - New Rust `.astro` compiler and Rust Markdown pipeline; Astro claims builds 15–61% faster with Vite 8 and Rolldown.
  - Queued rendering is the default.
  - Advanced Routing via an optional `src/fetch.ts`.
  - Route caching stable (`Astro.cache`), with experimental CDN cache providers: `cacheNetlify()` from `@astrojs/netlify/cache`, `cacheCloudflare()` from `@astrojs/cloudflare/cache`.
  - `astro dev --background` and JSON logs for AI agents.

  — [Astro 7 blog](https://astro.build/blog/astro-7/); [Netlify changelog](https://www.netlify.com/changelog/2026-06-22-astro-7/)
- Astro 7 breaking changes:
  - **Sätteri replaces remark/rehype as the default Markdown processor.** Remark and rehype plugins don't work by default. The unified pipeline is still available via `@astrojs/markdown-remark` (which accepts `remarkPlugins`).
  - **The compiler "treats your markup as-is".** HTML auto-correction is removed, and unclosed tags or unterminated attributes are now errors.
  - **Whitespace between elements collapses JSX-style.** `<span>Hello</span><span>World</span>` renders without a space; add `{' '}` to keep one.

  — [Astro 7 blog](https://astro.build/blog/astro-7/)
- A third-party summary says `@astrojs/db` was removed in Astro 7. — [alternativeto summary](https://alternativeto.net/news/2026/6/astro-7-0-brings-vite-8-performance-boost-advanced-routing-route-caching-and-ai-features/) (not verified against official docs; irrelevant to this site anyway)
- `@astrojs/netlify` was at v8.2.14 per its docs page at time of fetch. — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)
- Sources disagree on the Astro 7 date: Netlify's changelog gives June 22, 2026, and one blog says July 7. The official post says June 22. — [Netlify changelog](https://www.netlify.com/changelog/2026-06-22-astro-7/)
- The way to upgrade is `npx @astrojs/upgrade`. — [Astro 6 blog](https://astro.build/blog/astro-6)

### Inferences
- A fresh migration should target Astro 7.x directly. Most online tutorials predate v6 or v7, so expect stale advice such as `src/content/config.ts`, `type: 'content'`, `Astro.glob`, `entry.slug`, `entry.render()`, `<ViewTransitions />`, `experimental.csp`, `experimentalStaticHeaders`, and Zod from `astro:content`.
- Nunjucks templates often lean on lenient HTML. The Rust compiler's strictness (unclosed tags error out) and JSX-style whitespace collapse are likely sources of conversion bugs, especially inline elements in nav, footers, and buttons.

### Gaps
- The exact latest 7.x patch on 2026-12-01 isn't confirmed; 7.2.7 is seen on a release tracker only.
- The full Astro 7 upgrade guide wasn't read, so there may be more breaking changes.

## Official Eleventy → Astro migration guide and concept mapping

### Takeaway
The official "Migrating from Eleventy" guide is high-level: start from the `blog` template, bring Markdown over, rebuild templates as `.astro` components. It doesn't give a detailed concept-by-concept table. The mapping below comes from the guide plus the relevant Astro reference pages.

### Cited Findings
- The guide covers these points:
  - Both tools are JS-based and support Markdown, headless CMSs, and APIs.
  - Astro uses `src/`, with `src/pages/` for file-based routing and `public/` for unprocessed static assets.
  - Eleventy needs manual CSS/JS bundling, while Astro "handles this for you out-of-the-box."
  - Suggested start: `npm create astro@latest -- --template blog`. Then bring Markdown/MDX over and rebuild page templates as Astro components (UI elements, layouts, or full pages).

  — [Astro: Migrating from Eleventy](https://docs.astro.build/en/guides/migrate-to-astro/from-eleventy/)
- The guide has no detailed sections on `_data`, filters, shortcodes, passthrough, collections, or permalinks. — [Astro: Migrating from Eleventy](https://docs.astro.build/en/guides/migrate-to-astro/from-eleventy/)
- `Astro.glob()` is removed in v6; use `import.meta.glob()`, which no longer returns a Promise. — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)
- Content collections (`src/content.config.ts`) use `glob()` for many local files (md, mdx, json, yaml, toml) and `file()` for a single file with many entries, where each entry needs a unique `id`. Queries use `getCollection()` / `getEntry()`. Sort order isn't guaranteed, so you must sort yourself. — [Content collections](https://docs.astro.build/en/guides/content-collections/)
- In v6+, `entry.id` replaces `entry.slug`, and `render(entry)` from `astro:content` replaces `entry.render()`. — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)
- I found no dedicated Eleventy→Astro "lessons learned" post. Search mostly returns the official guide in many languages. One Eleventy fan's counterpoint: Astro "doesn't really look content oriented, relegating the content into its src/pages, or worse, a subfolder inside src/content/." — [dev.to (Jekyll→Eleventy post)](https://dev.to/tbroyer/migrating-from-jekyll-to-eleventy-1g50)

### Inferences (mapping for this site)
| Eleventy feature | Astro equivalent |
|---|---|
| Nunjucks `_includes/layouts/*.njk` | `src/layouts/*.astro`, with `<slot />` replacing `{{ content \| safe }}`. Markdown posts rendered via a `[...slug].astro` page with `render(entry)` and `<Content />`. |
| Nunjucks partials (`{% include %}`) | `src/components/*.astro` with typed `Astro.props`. |
| Markdown posts with frontmatter | `glob({ pattern: '**/*.md', base: './src/content/posts' })` collection plus a Zod schema. Note the `slug`/`id` and `permalink` differences. |
| `_data/*.json` | `file('src/data/x.json')` collection (needs `id` per entry) or a plain `import data from '../data/x.json'`. |
| `_data` fetch of Substack RSS | Build-time custom loader in `content.config.ts` (see the content layer section). |
| Filters and shortcodes | Plain TS helper functions (`src/lib/*.ts`) called in frontmatter or expressions. Shortcodes become components. |
| `addPassthroughCopy` | `public/` (served as-is). Assets that need processing go in `src/assets/` for `astro:assets`. |
| Eleventy CSS/JS bundle plugin | Astro's built-in bundling: imported CSS, scoped `<style>`, and processed `<script>` tags (bundled as modules). |
| `permalink` frontmatter | File-based routing plus `getStaticPaths()`. Old URLs are preserved via route params or `redirects` in config. |
| eleventy-plugin-rss | `@astrojs/rss` endpoint. |
| eleventy-plugin-metagen | A hand-written `<SEO>` / `<BaseHead>` component (the blog template ships one), or a community package. |
| eleventy-img transform | `astro:assets` `<Image>` / `<Picture>`. |

- a11y-slider is vanilla JS. Put it in a `<script>` in the testimonials component. Astro bundles it as a module, and with CSP enabled it gets hashed.

### Gaps
- I didn't find a detailed first-party filter/shortcode mapping, or community migration write-ups from 2026.

## Content layer: Substack RSS loader, file()/glob(), live collections

### Takeaway
Fetch the Substack feed at build time with a custom loader in `src/content.config.ts`. An inline async loader is simplest; an object loader with `meta` can store a last-modified or ETag value. Live collections need an on-demand adapter and fetch per request. They suit fresh data on a server-rendered site, but not a static Netlify build, unless you want episodes to appear without a rebuild.

### Cited Findings
- An inline loader is an async function that returns an array of entries with an `id`, or an object keyed by id. It has no access to the store or helpers, and at build time it clears the store and reloads everything. — [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/)
- An object loader's `load(context)` receives:
  - `store`: a scoped DataStore with `set`, `get`, `clear`, and `delete`.
  - `meta`: a MetaStore for "sync tokens and last-modified times," persisted between builds alongside the collection data.
  - `parseData`: schema validation.
  - `generateDigest`: makes `store.set()` return `false` when an entry is unchanged.
  - `logger`.
  - `renderMarkdown`: converts a Markdown string into an entry's `rendered` HTML.
  - `refreshContextData`: for example, a webhook body.

  — [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/)
- Build-time collection data "can be cached between builds." Live collections:
  - Live in `src/live.config.ts` with `defineLiveCollection()`.
  - Implement `loadCollection` / `loadEntry`.
  - Are queried with `getLiveCollection()` / `getLiveEntry()`.
  - **Require an adapter for on-demand rendering.**
  - Don't support MDX or image optimization, and aren't persisted to the data store.

  Docs recommend build-time collections whenever possible. Live loaders can return cache hints applied via `Astro.cache.set()`. — [Content collections](https://docs.astro.build/en/guides/content-collections/)
- Live collections went experimental in 5.10 and stable in 6.0. Live and build-time collections can coexist in one project. — [Astro 6 blog](https://astro.build/blog/astro-6)
- Since 6.0, Zod comes from `astro/zod`. Zod 4 changes `z.string().email()` to `z.email()` (and the same for `url()`), uses `error:` instead of `message:`, and `.default()` must match the post-transform type (use `.prefault()` for the old behavior). — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)

### Inferences
- A sketch: `episodes: defineCollection({ loader: async () => { const xml = await fetch(SUBSTACK_FEED).then(r => r.text()); const feed = new XMLParser({...}).parse(xml); return feed.rss.channel.item.map(i => ({ id: i.guid, title: i.title, pubDate: i.pubDate, audio: i.enclosure?.['@_url'], ... })); }, schema: z.object({...}) })`. fast-xml-parser carries over unchanged.
- eleventy-fetch's 1h disk cache has no exact equivalent:
  - On a static Netlify build, every deploy fetches fresh (one fetch per build is fine).
  - To keep episode lists fresh without manual deploys, trigger a rebuild with a Netlify build hook on a schedule (for example a scheduled function or an external cron).
  - Alternatively, use a live collection or an on-demand route with route caching (`Astro.cache` or `cacheOnDemandPages`), which needs the adapter. That is the "hybrid" option.
- Whether Astro's `.astro/data-store` survives between Netlify builds depends on Netlify's build cache. Not documented, see Gaps.

### Gaps
- Docs don't say whether Netlify's build cache persists Astro's data store, so `meta`-based conditional fetches may not help on Netlify.
- I found no official Substack loader. Community RSS loaders exist (for example `@ascorbic/feed-loader`, from training knowledge, not verified this session).

## Images, SEO/meta, RSS, sitemap

### Takeaway
`astro:assets` (`<Image>`/`<Picture>`) replaces eleventy-img but is opt-in per image, not an automatic transform of every `<img>`. On Netlify, the adapter routes images through the Netlify Image CDN by default. RSS uses `@astrojs/rss`, and meta tags are usually a hand-rolled head component.

### Cited Findings
- `@astrojs/rss` setup:
  - Create a `src/pages/rss.xml.js` endpoint exporting `GET(context)` that returns `rss({ title, description, site: context.site, items })`. `site` must be set in `astro.config`.
  - Build items from `getCollection()`. You can apply `rssSchema`.
  - `pagesGlobToRssItems()` works with `import.meta.glob`.
  - Full content can be rendered with markdown-it plus sanitize-html.
  - Add an autodiscovery `<link rel="alternate" type="application/rss+xml">`.

  — [Astro RSS recipe](https://docs.astro.build/en/recipes/rss/)
- The Netlify adapter uses Netlify Image CDN by default, transforming images on the fly "without impacting build times". Opt out with `imageCDN: false`. Remote image domains must be authorized via `image.domains` or `image.remotePatterns`. — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)
- v6 image changes:
  - The default image service crops by default and never upscales.
  - SVGs are rasterized when `format` is set.
  - `getImage()` throws on the client.
  - Responsive image styles use `data-astro-fit`/`data-astro-pos` attributes instead of inline styles.

  — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)
- v6 removed access to endpoints with a file extension (such as `sitemap.xml.ts`) via a trailing slash. — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/)

### Inferences
- eleventy-img's transform plugin rewrote every `<img>` in output HTML automatically. In Astro, Markdown images under `src/` are optimized automatically, but images in templates must use `<Image>`. Images in `public/` (where Decap media likely lands) are not optimized. Decide whether Decap's `media_folder` points to `src/assets` (optimizable, but Decap paths get trickier) or `public/` (simple, unoptimized unless the Netlify Image CDN is used).
- `@astrojs/sitemap` is the standard sitemap integration; the current site has no sitemap plugin listed, so it's an easy add.
- metagen replacement: a `BaseHead.astro` (shipped in the blog template) with title, description, canonical, and OG/Twitter tags, taking props from each layout.

### Gaps
- I didn't fetch the images guide or the `@astrojs/sitemap` page this session; the image notes above come from the v6 upgrade guide and the adapter docs only.

## Output modes and adapters (Netlify, Cloudflare); Astro 6 Cloudflare changes

### Takeaway
This site can stay fully static (`output: 'static'`) on Netlify with no adapter. Add `@astrojs/netlify` only for features like CSP-as-headers (`staticHeaders`), the Image CDN, Actions, live collections, or on-demand routes. Astro 6 rebuilt the dev server on Vite's Environment API, and the Cloudflare adapter now runs workerd in dev, prerender, and prod.

### Cited Findings
- On Netlify, "you usually don't need an adapter" for static output. The adapter is needed for server-based features: the Image CDN, translating `redirects` into `_redirects`, and on-demand rendering. — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)
- Netlify adapter options:
  - `staticHeaders: true` writes custom headers for prerendered pages (such as CSP) into Netlify config instead of a `<meta>`.
  - `middlewareMode: 'edge'` runs middleware as an Edge Function for all requests, including static assets.
  - `cacheOnDemandPages: true` caches SSR pages up to 1 year, overridable via `CDN-Cache-Control`.
  - `imageCDN` toggles the Netlify Image CDN.

  — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)
- Adapter `experimentalStaticHeaders` was renamed `staticHeaders` in the Vercel, Netlify, and Node adapters (third-party guide). — [trevorlasn.com](https://trevorlasn.com/blog/csp-headers-astro)
- Astro 6 dev server changes:
  - `astro dev` uses Vite's Environment API to run the real runtime, and dev and build share code paths.
  - The Cloudflare adapter runs workerd in dev, prerendering, and production.
  - Bindings (KV, D1, R2, Durable Objects) are available locally via `cloudflare:workers`.
  - "No more `Astro.locals.runtime` workarounds."

  — [Astro 6 blog](https://astro.build/blog/astro-6); [InfoQ on v6 beta + Cloudflare](https://www.infoq.com/news/2026/02/astro-v6-beta-cloudflare)

### Inferences
- With no server features, `output: 'static'` with no adapter is the lowest-risk first cut. It's a like-for-like replacement for the Eleventy build: Netlify runs `astro build` and publishes `dist/`.
- A Cloudflare move only matters if the site leaves Netlify. Netlify Forms, Netlify Identity/git-gateway, and the CSP nonce plugin are all Netlify-specific, so moving to Cloudflare means replacing forms (Actions or Worker plus Turnstile) and CMS auth.

### Gaps
- The Cloudflare section of the v6 upgrade guide was truncated: details on Pages vs Workers, removal of `Astro.locals.runtime`, and config changes weren't confirmed. See the linked Cloudflare upgrade instructions.

## CSP: Astro built-in vs @netlify/plugin-csp-nonce

### Takeaway
Astro's CSP (stable since 6.0, config `security.csp`) is **hash-based, not nonce-based**. It auto-hashes Astro-processed scripts and styles and emits a `<meta http-equiv>`, or headers with an adapter's `staticHeaders`. Third-party scripts like reCAPTCHA (`google.com/recaptcha`, `gstatic.com`) and the Decap admin need manual `resources`/`directives`. The Netlify nonce plugin still works on a static Astro build, since it's an edge function rewriting HTML. Running both is redundant and could conflict.

### Cited Findings
- `security.csp` (added in astro@6.0.0) accepts `boolean | object`. Options:
  - `algorithm`: SHA-256, 384, or 512.
  - `directives`: extra directives added to all pages.
  - `styleDirective` / `scriptDirective`, each with `hashes` and `resources` (resources *replace* the defaults; `'self'` isn't included unless added). Since 7.1, `kind` can be element, attribute, or default.
  - `scriptDirective.strictDynamic`: needs import-map integrity support in Chrome 127, Firefox 138, or Safari 18.

  — [Config reference: security.csp](https://docs.astro.build/en/reference/configuration-reference/)
- Delivery is a `<meta http-equiv="content-security-policy">` in `<head>` with `script-src`/`style-src` built from the page's assets plus configured directives. — [Config reference](https://docs.astro.build/en/reference/configuration-reference/)
- Limitations:
  - Not supported in `astro dev` (test with build and preview).
  - External scripts and styles aren't covered automatically (supply hashes or resources).
  - `<ClientRouter />` view transitions aren't supported.
  - Shiki isn't supported (use `<Prism />`).
  - Including `'unsafe-inline'` makes Astro stop emitting hashes for that directive.

  — [Config reference](https://docs.astro.build/en/reference/configuration-reference/)
- Static pages hash at build time; dynamic pages hash per request with runtime headers. Responsive image styles work with CSP. — [Astro 6 blog](https://astro.build/blog/astro-6)
- Header delivery for static pages arrived with adapter support in 5.11 (previously meta only). — [Astro 5.11 blog](https://astro.build/blog/astro-5110/); [trevorlasn.com](https://trevorlasn.com/blog/csp-headers-astro)
- The Netlify adapter's `staticHeaders` writes headers like CSP into Netlify config instead of a `<meta>`. — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)

### Inferences
- A meta-tag CSP can't set `frame-ancestors`, `report-uri`/`report-to`, or `sandbox`. Browsers ignore these in meta, which is general CSP spec knowledge not confirmed in Astro docs this session. Use `staticHeaders` with the adapter, or set those directives in `netlify.toml` `[[headers]]`.
- Choose one approach:
  - **(a)** Astro `security.csp` + `@astrojs/netlify` `staticHeaders`, adding reCAPTCHA hosts to `scriptDirective.resources` and a `frame-src` directive. This needs no edge function.
  - **(b)** Keep `@netlify/plugin-csp-nonce`. It's framework-agnostic, but it adds an edge function invocation per HTML request, and Astro's bundled `<script type="module">` tags must receive the nonce.
- The `/admin` Decap page loads large third-party scripts (`unpkg` and similar) and uses inline styles. It probably needs a separate looser policy, for example a path-specific header in `netlify.toml`, or to be excluded.
- An inline `<script is:inline>` (for example a reCAPTCHA callback) isn't processed by Astro, so whether it's hashed needs verification.

### Gaps
- I couldn't find the current dedicated Astro CSP guide page (the old URL 404'd), so it's unconfirmed how `is:inline` scripts, the `Astro.csp` runtime API, and per-route policies behave in v7.
- I found no source on combining `@netlify/plugin-csp-nonce` with Astro in 2026.

## Forms: Netlify Forms on Astro, Actions, reCAPTCHA/Turnstile

### Takeaway
Netlify Forms works on Astro if the form is in **prerendered static HTML** at deploy time. On a fully static Astro site this mostly just works. Pitfalls: forms rendered only in JS, forms on `prerender = false` routes, and field-name mismatches. The fix is a hidden skeleton form in `public/` (for example `public/__forms.html`). reCAPTCHA via `data-netlify-recaptcha` carries over. Astro Actions are an alternative, but they need on-demand pages and an adapter. You would verify reCAPTCHA or Turnstile yourself in the handler.

### Cited Findings
- Netlify only registers forms found in static HTML at deploy time. Routes with `export const prerender = false` or under `output: "server"` aren't scanned.
  - Fix: put the form on a prerendered page, or add a hidden skeleton (for example `public/__forms.html`) with `data-netlify="true"`, a hidden `form-name` input, and every field name matching exactly. Mismatches fail silently.
  - Form detection must be enabled in the Netlify UI.
  - Gathered from Netlify forum threads and support guides. — [Netlify forum: Astro forms](https://answers.netlify.com/t/netlify-forms-not-working-astro/87364); [Netlify Forms on Astro (no framework)](https://answers.netlify.com/t/netlify-forms-on-astro-no-framework-doesnt-work/103723); [Astro+Svelte SSR thread](https://answers.netlify.com/t/netlify-forms-with-an-astro-site-that-is-using-svelte-and-ssr-is-it-really-this-complicated/122253)
- Netlify-provided reCAPTCHA 2:
  - Add `data-netlify-recaptcha="true"` on the `<form>` plus an empty `<div data-netlify-recaptcha="true">`. Netlify validates server-side and allows one per page.
  - Custom reCAPTCHA uses the `SITE_RECAPTCHA_KEY` (Builds + Runtime scopes) and `SITE_RECAPTCHA_SECRET` (Runtime) env vars, and accepts submissions only with a valid `g-recaptcha-response`.
  - For AJAX submissions, the honeypot and `g-recaptcha-response` must be in the POST body; `FormData()` handles that.
  - Honeypot: `netlify-honeypot="bot-field"`. Akismet filtering is the default.

  — [Netlify spam filters docs](https://docs.netlify.com/manage/forms/spam-filters/)
- Netlify's build strips the `netlify-honeypot` attribute during post-processing. — [Netlify spam filters docs](https://docs.netlify.com/manage/forms/spam-filters/)
- Astro Actions (since 4.15):
  - Defined with `defineAction` in `src/actions/index.ts`. `accept: 'form'` takes FormData, and Zod validates input.
  - Callable from client JS (`{ data, error }`) or as an HTML form `action={actions.x}` for zero-JS submissions.
  - HTML-form use requires the page to be on-demand rendered.
  - Actions are public endpoints (`/_actions/name`), so they need auth and anti-abuse checks.

  — [Astro Actions guide](https://docs.astro.build/en/guides/actions/)

### Inferences
- For this site, the lowest-effort path is to keep Netlify Forms. Port the existing form markup verbatim into a component on a static page, and keep `name`, `data-netlify`, `data-netlify-recaptcha`, and the hidden `form-name`. Diff the "Forms" section of the Netlify deploy log before and after to confirm detection.
- With CSP enabled, Netlify's reCAPTCHA widget injects Google scripts and iframes. Add `https://www.google.com/recaptcha/`, `https://www.gstatic.com/recaptcha/` to `script-src`, and `https://www.google.com` to `frame-src`. Google's standard CSP guidance, not verified this session.
- If moving off Netlify Forms, use an Astro Action or endpoint on an on-demand route. It POSTs the token to Google's `siteverify` (reCAPTCHA) or Cloudflare's `challenges.cloudflare.com/turnstile/v0/siteverify` (Turnstile), then sends email or stores the result. This needs an adapter, secrets, and an email provider. It's more moving parts than Netlify Forms for a single contact form.
- The memory file lists deferred contact-form bugs. Fix those before the migration, or port them knowingly.

### Gaps
- I didn't fetch Turnstile or reCAPTCHA server-verification docs directly this session.
- I found no official Netlify doc page specific to Astro + Forms in 2026; findings come from forum threads.

## Decap CMS on Astro

### Takeaway
Decap works with Astro: config goes in `public/admin/config.yml`, the admin page is `public/admin/index.html` or `src/pages/admin.astro`, and collections point to `src/content/...`. Netlify Identity's deprecation was reversed in Feb 2026, but Git Gateway's long-term status is unclear. Decap 3.17's "Decap Turbo" offers a login without Identity.

### Cited Findings
- The Astro Decap guide:
  - The admin lives at `/admin` (a React app). Use `public/admin/config.yml` with `index.html`, or `src/pages/admin.astro`.
  - Collections use `folder: "src/content/blog"`, and `media_folder`/`public_folder` are required for uploads.
  - Non-Netlify hosts need custom OAuth routes, meaning on-demand routes with an adapter.

  — [Astro: Decap CMS](https://docs.astro.build/en/guides/cms/decap-cms)
- Netlify Identity was deprecated in Feb 2025. Netlify reversed this in Feb 2026, and Identity "will continue as a supported authentication option." — [Netlify changelog](https://netlify.com/changelog/deprecation-netlify-identity); [Netlify forum: Identity is staying](https://answers.netlify.com/t/netlify-identity-is-staying-feb-2026-reversal-what-changed-whos-affected-and-how-to-proceed/162733)
- A community post claims Git Gateway is separately deprecated and not reversed. This is unverified in official sources. — [Decap discussion #7419](https://github.com/decaporg/decap-cms/discussions/7419)
- Decap Turbo is stable as of Decap CMS 3.17.0. Editors can sign in without a Git or Netlify Identity account. — [Decap blog](https://decapcms.org/blog/)

### Inferences
- Migration work for Decap:
  - Update `config.yml` collection `folder` paths (for example `src/posts` → `src/content/posts`) and the data file paths for `_data` JSON collections (for example `src/data/links.json` for the `/links` page added in PR #40).
  - Make sure Decap's frontmatter fields match the new Zod schemas. Decap writes dates as strings, so use `z.coerce.date()`.
- Move `admin/` into `public/admin/` so Astro copies it verbatim.

### Gaps
- The official current status of Git Gateway in late 2026 is unconfirmed.

## Incremental migration, URL preservation, pitfalls

### Takeaway
For a site this small, a branch-based big-bang rewrite with a Netlify deploy preview is the practical approach. It isn't technically incremental, but it's low-risk. The real work is matching URLs, preserving form detection and the CSP, and adapting to v6/v7 strictness.

### Cited Findings
- Astro handles CSS/JS bundling out of the box, so the Eleventy bundle config goes away. — [Astro: Migrating from Eleventy](https://docs.astro.build/en/guides/migrate-to-astro/from-eleventy/)
- The Netlify adapter can translate Astro's `redirects` config into `_redirects`. Without the adapter, use `public/_redirects` or `netlify.toml`. — [Netlify adapter docs](https://docs.astro.build/en/guides/integrations-guide/netlify/)
- Pitfalls documented by Astro:
  - Heading IDs keep trailing hyphens in v6, which breaks old manual anchors.
  - `<script>` and `<style>` render in source order.
  - `import.meta.env` values aren't coerced (`"true"` stays a string).
  - Endpoints with an extension aren't reachable with a trailing slash.
  - Strict markup errors and whitespace collapse in the v7 compiler.
  - Remark/rehype plugins are off by default in v7.

  — [v6 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v6/); [Astro 7 blog](https://astro.build/blog/astro-7/)
- `@astrojs/rss` needs `trailingSlash: false` if the site uses `trailingSlash: "never"`. — [Astro RSS recipe](https://docs.astro.build/en/recipes/rss/)

### Inferences
- Suggested sequence:
  1. Scaffold Astro 7 in a branch, with `site` and `trailingSlash` matching Eleventy's output. Eleventy emits `/post/index.html`, i.e. trailing-slash URLs, so Astro's `build.format: 'directory'` (the default) plus `trailingSlash: 'always'` or `'ignore'` matches.
  2. Port layouts and partials to `.astro`.
  3. Move posts into a `glob()` collection and map Eleventy `permalink`s to the route structure.
  4. Move `_data` to imports or `file()` collections, and the Substack fetch to a loader.
  5. Add the RSS endpoint at the same feed path as before.
  6. Add the head/meta component.
  7. Port the form, the slider, `admin/`, and passthrough assets to `public/`.
  8. Configure the CSP.
  9. Crawl old and new builds (for example compare sitemaps or `find _site -name '*.html'` against `dist/`) and add redirects for differences.
  10. Verify the deploy preview: forms detected, CSP has no console violations, RSS validates, Decap edits commit to the right paths.
- Keep the feed URL identical. Podcast and blog subscribers break silently if it moves; use a 301 if it must change.

### Gaps
- I found no first-hand 2026 Eleventy→Astro migration post that reports real-world pitfalls.
