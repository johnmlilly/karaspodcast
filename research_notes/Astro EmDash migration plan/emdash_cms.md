# EmDash CMS (state as of 2026-12-01)

Sources used most: GitHub repo `emdash-cms/emdash` (README, GOVERNANCE.md, releases, issues, checked via `gh` on 2026-12-01), docs at docs.emdashcms.com (read from the repo's `docs/src/content/docs` on `main`, 2026-12-01), npm registry, and press/blog coverage. Docs URLs below map to repo paths. For example, `deployment/cloudflare.mdx` is published at https://docs.emdashcms.com/deployment/cloudflare/.

## What is EmDash, who maintains it, license, versions, activity, stability

### Takeaway
EmDash is an MIT-licensed, full-stack TypeScript CMS that runs as an Astro integration. Cloudflare launched it on 2026-04-01 as a v0.x developer preview, and 1.0 shipped on 2026-09-28. The core version is now **1.7.0** (released 2026-12-01). Releases come out every week or two, and the repo has about 14.7k stars. The project calls itself "stable and ready for production" for its core packages, but first-party plugins are still 0.x.

### Cited Findings
- The repo description reads: "EmDash is a full-stack TypeScript CMS based on Astro; the spiritual successor to WordPress." It is MIT-licensed. Repo created 2026-04-01. As of 2026-12-01 it had 14,677 stars, 1,422 forks and 70 watchers, and its last push was 2026-12-01. — [GitHub repo](https://github.com/emdash-cms/emdash) (via `gh repo view` / `gh api`)
- Open items on 2026-12-01: 273 total, made up of 100 open issues and 173 open PRs. 41 open issues carry the `bug` label. — [GitHub issues](https://github.com/emdash-cms/emdash/issues) (via `gh api` search)
- Core release history from GitHub releases: 0.42.0 (2026-09-27), 1.0.1-rc.0/rc.1 and 1.0.1 (2026-09-28), 1.1.0 (10-01), 1.2.0 (10-06), 1.3.0 (10-15), 1.3.1 (10-18), 1.4.0 (10-29), 1.5.0 (11-11), 1.6.0 (11-22), 1.7.0 (12-01). npm `latest` is 1.7.0. Note: the npm package name `emdash` dates from 2015 and was taken over for this project. — [GitHub releases](https://github.com/emdash-cms/emdash/releases); [npm emdash](https://www.npmjs.com/package/emdash)
- The README status section says EmDash is "**stable** and ready for production." The core packages (`emdash`, `create-emdash`, and the `@emdash-cms` admin, auth, blocks and Cloudflare packages) follow semver. "First-party plugins and plugin tooling are still on `0.x` and may change between minor releases." For example, `@emdash-cms/plugin-forms` is at 0.2.15. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md); npm
- Peer dependencies of emdash 1.7.0: `astro >=6.0.0-beta.0`, `react >=18`, `react-dom >=18`, `@astrojs/react >=5.0.0-beta.0`. Engines: `node >=22.16`. — [npm emdash](https://www.npmjs.com/package/emdash)
- Governance: the Project Lead is Matt Kane (@ascorbic). The five maintainers are Matt Kane, Noah Nguyen Pham, @MA2153, Kevin Kyburz and Daniel Mueller. Four further people are Project Team members. The project commits to "work in public by default" through GitHub Discussions, issues and RFCs. — [GOVERNANCE.md](https://github.com/emdash-cms/emdash/blob/main/GOVERNANCE.md)
- CMSWire (2026-09-30) reported more than 175 contributors, more than 1,800 commits, 25 translations and a Discord of more than 800 members. Noah Pham joined as a Cloudflare intern and became the second maintainer. — [CMSWire](https://www.cmswire.com/digital-experience/cloudflare-releases-emdash-1-0-cms-with-decentralized-plugin-registry/)
- Launch: 2026-04-01 as a developer preview, v0.1.0. — [InfoQ Apr 2026](https://infoq.com/news/2026/04/cloudflare-emdash-wordpress); [InfoQ Sep 2026](https://www.infoq.com/news/2026/09/cloudflare-emdash-migration/). Some in the industry first took the April 1 launch for a prank. — [CMSWire](https://www.cmswire.com/digital-experience/cloudflare-releases-emdash-1-0-cms-with-decentralized-plugin-registry/)
- 1.0 (2026-09-28) added:
  - a Hyperdrive Postgres adapter, Workers Cache compatibility and an optional KV object cache
  - EmDash Build, an alpha AI site builder
  - a plugin registry built on the AT Protocol, at plugins.emdashcms.com

  — [CMSWire](https://www.cmswire.com/digital-experience/cloudflare-releases-emdash-1-0-cms-with-decentralized-plugin-registry/); [Search Engine Journal](https://www.searchenginejournal.com/emdash-1-0-challenges-wordpress-freedom-with-cloudflare-lock-in/591378/)
- Cloudflare moved its own blog to EmDash. The blog runs on Workers with Hyperdrive and PlanetScale, was tested at up to 7,000 RPS, and was ramped from 1% to 100% of traffic in one day. Editors reported early problems with the editing experience and with scheduled posts. — [InfoQ Sep 2026](https://www.infoq.com/news/2026/09/cloudflare-emdash-migration/)
- Many open issues are filed and fixed with bots: labels include `bot:fix` and `triage/awaiting-reporter`. Recent issues include:
  - the image endpoint rejects Astro's `f=jpg` and serves the untransformed original
  - a Turnstile secret mismatch in plugin-forms refuses every submission without logging an error
  - redirects drop query strings, so UTM parameters are lost
  - media-usage repair fails on large D1 collections

  — [GitHub issues](https://github.com/emdash-cms/emdash/issues) (listed 2026-12-01)

### Inferences
- Release cadence is fast: 9 minor or patch releases in about 2 months after 1.0. This is an actively developed project. Expect frequent upgrades, plus "repair"/migration commands such as the 1.6 media-usage repair.
- The "stable" claim covers core APIs and semver discipline. The ecosystem (plugins, registry) is still 0.x and young.

### Gaps
- No download or active-site counts were found.
- I did not check the exact star count at 1.0, so star growth over time is unknown.

## Architecture: Astro integration, live collections, SSR vs static

### Takeaway
EmDash is an Astro integration that adds an admin panel at `/_emdash/admin`, a REST API, auth, media and plugins. Content is read at request time through Astro **Live Content Collections**. The docs say the site **needs `output: "server"` and an adapter**. Individual routes can be prerendered on purpose, but those pages show only build-time content until the next build.

### Cited Findings
- "An EmDash site needs server rendering because the admin, API routes, and current content are served at runtime. Configure Astro with `output: "server"` and an adapter for the deployment platform." `react()` must be registered too, because the admin UI is a React app. — [docs: concepts/architecture](https://docs.emdashcms.com/concepts/architecture/)
- Content queries go through `src/live.config.ts`, which calls `defineLiveCollection({ loader: emdashLoader() })`. Pages then call `getEmDashCollection("posts")` or `getEmDashEntry()`. "A prerendered page runs it during the build and cannot show later edits until another build." — [docs: concepts/architecture](https://docs.emdashcms.com/concepts/architecture/)
- "If you deliberately prerender a route, its HTML contains the content available at build time and changes only after another build." Caching works through Astro's route cache: pass the query's `cacheHint` to `Astro.cache.set()`, and publishing then invalidates the tagged pages. — [docs: guides/querying-content](https://docs.emdashcms.com/guides/querying-content/); [docs: deployment/route-caching](https://docs.emdashcms.com/deployment/route-caching/)
- Cache providers: `memoryCache()` on Node and `cacheCloudflare()` (Workers Cache). "Astro's Netlify and Vercel adapters ship CDN providers as well." Cloudflare cache purges are capped at the Free-plan purge limits (5 requests per minute, burst of 25, per account) whatever plan the account is on. — [docs: deployment/route-caching](https://docs.emdashcms.com/deployment/route-caching/)
- Minimal config: `integrations: [react(), emdash({ database: sqlite({url:"file:./data.db"}), storage: local({...}) })]` with `adapter: node({mode:"standalone"})`. — [docs: concepts/architecture](https://docs.emdashcms.com/concepts/architecture/)
- Content types live in the database, not in code. Each collection gets a real SQL table with typed columns, and `npx emdash types` generates TypeScript types. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- An HN commenter called SSR a move against the trend of returning CMSs to static files. — [HN thread](https://news.ycombinator.com/item?id=47602832)

### Inferences
- A mostly static site (such as an existing prerendered Astro marketing site) has to switch to SSR with an adapter. The alternative is prerendering and rebuilding on publish, but EmDash is not designed around rebuild hooks.
- The admin and API always need a server runtime. Pure static hosting such as GitHub Pages cannot host EmDash.

### Gaps
- I found no official "static export plus deploy hook on publish" workflow. It might be possible with a plugin `content:afterSave` hook that calls a build webhook, but I did not verify this.

## Hosting requirements and costs (Cloudflare, Node, Netlify)

### Takeaway
EmDash runs best on **Cloudflare Workers with D1, R2 and KV** (plus optional Durable Objects for co-editing and Worker Loader for sandboxed plugins). It also runs on **Node.js** with SQLite, libSQL/Turso or PostgreSQL, and S3 or local storage. A small site fits the **Workers Free plan**. The **$5/month Workers Paid plan** is needed only for sandboxed plugins. **Netlify is not a documented deployment target.**

### Cited Findings
- Supported platforms:

  | Layer | Cloudflare | Also works with |
  |---|---|---|
  | Database | D1 | SQLite, Turso/libSQL, PostgreSQL |
  | Storage | R2 | AWS S3, S3-compatible, local filesystem |
  | Sessions | KV | Redis, file |
  | Plugins | Worker isolates | `workerd` child process |

  — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- Cloudflare `wrangler.jsonc` setup:
  - bindings: `DB` (D1), `MEDIA` (R2), `EMDASH_ROOMS` (Durable Object, for co-editing), `LOADER` (worker_loaders)
  - a cron trigger `"* * * * *"`, which runs scheduled publishing, plugin tasks, backups and maintenance
  - Worker entry point: `export { EmDashWorker as default, EmDashRoom, EmDashRoomSite, PluginBridge } from "@emdash-cms/cloudflare/worker"`
  - Wrangler creates D1 and R2 automatically on the first deploy
  - core DB migrations run automatically on the first request (`auto` mode)

  — [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)
- Scheduled publishing on Cloudflare works only when the cron trigger and the `scheduled` handler are wired up. `emdash doctor` checks this. — [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)
- "Dynamic Workers are available on the Workers Paid plan... The `*-cloudflare` templates... leave the binding commented out, so new projects deploy on the Workers free plan unless you enable sandboxed plugins." — [docs: deployment/plugin-sandbox](https://docs.emdashcms.com/deployment/plugin-sandbox/); [docs: plugins/installing](https://docs.emdashcms.com/plugins/installing/)
- Image transforms use Cloudflare's `IMAGES` binding and are billed as Images transformations. Each unique source-plus-parameters combination is billed once per month. — [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)
- Free-tier figures from a third party (Flavio Copes, updated 2026-11-23):
  - 100k Worker requests per day, 5 GB D1, 10 GB R2 per month, free egress
  - sandboxing requires Workers Paid at $5 per month
  - 5,000 free unique image transformations per month, then $0.50 per 1,000; "Beyond that, new resizes fail" (on the free plan)
  - Durable Object charges apply only if co-editing is on

  — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/) *(secondary source; check against Cloudflare pricing pages)*
- D1 Time Travel backups are kept 7 days on Workers Free and 30 days on Paid. — [docs: guides/backups](https://docs.emdashcms.com/guides/backups/)
- Node deployment:
  - SQLite plus local storage for a single server; Postgres or libSQL for multiple instances
  - Docker and Docker Compose examples provided
  - "Ephemeral filesystems will lose your database on restart. Use libSQL with a remote database or persistent storage."
  - built-in full-text search needs SQLite or libSQL with FTS5 and is unavailable on PostgreSQL

  — [docs: deployment/nodejs](https://docs.emdashcms.com/deployment/nodejs/)
- On Node, scheduled publishing needs a running process, so scale-to-zero hosting breaks it. The plugin sandbox enforces CPU and memory limits on Cloudflare but not on Node. — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/)
- Adapters without a configured session store "such as Vercel" need an Astro session driver, or sign-in fails. — [docs: deployment/secrets](https://docs.emdashcms.com/deployment/secrets/)
- At launch (2026-04-01), Joost de Valk said Netlify and Vercel "needs more testing" and that Cloudflare is the most polished option. — [joost.blog](https://joost.blog/emdash-cms/) *(launch-period)*

### Inferences
- **Netlify:** in theory it could run with the Netlify Astro adapter, a remote DB (Turso/libSQL or Postgres), S3 storage and a session driver. However, the docs give no Netlify guide, and scheduled publishing and maintenance rely on a cron or long-running process that serverless functions don't provide. Treat Netlify as unsupported or DIY. For a small site, Cloudflare Workers Free is the path of least resistance.
- A small podcast marketing site likely costs **$0/month** on Workers Free without sandboxed plugins. Native (non-sandboxed) plugins such as forms are installed via npm and `astro.config.mjs` and need no Paid plan, though this is inferred from the docs and not tested. Watch the image-transform allowance.

### Gaps
- No official Netlify deployment doc was found.
- I did not verify current Cloudflare free-tier limits against Cloudflare's own pricing pages.

## Content modeling

### Takeaway
Collections and fields are defined **in the admin UI (Content Types)**, or in a version-controlled **seed file** (`seed/seed.json`), or through the schema API, CLI or MCP. They are stored as real SQL tables. Field types include Portable Text rich text, image, file, reference, repeater, blocks, select and more. Drafts, autosave, revisions, scheduling and signed preview links are built in.

### Cited Findings
- Field types: `string`, `text`, `url`, `number`, `integer`, `boolean`, `datetime`, `select`, `multiSelect`, `portableText`, `image`, `file`, `reference`, `json`, `slug`, `repeater`, `blocks`. Field properties include `required`, `unique`, `searchable`, `indexed`, `translatable`, `defaultValue`, `validation` and `widget`. — [docs: reference/field-types](https://docs.emdashcms.com/reference/field-types/)
- "Administrators manage collections under **Content Types**. Seed files can define the same collection." The admin panel keeps an existing field's type and slug fixed, and collection slugs cannot be renamed. — [docs: concepts/collections](https://docs.emdashcms.com/concepts/collections/)
- Deleting a field drops its column, and changes to a field's type are limited. — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/)
- Seed files are embedded at build time and applied on first setup. They are "not... a migration that runs on every deployment". Schema changes on a live site follow the "Evolving a Deployed Site" guide, and `emdash export-seed` exists. — [docs: themes/seed-files](https://docs.emdashcms.com/themes/seed-files/); [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/); [docs: reference/cli](https://docs.emdashcms.com/reference/cli/)
- Rich text uses a TipTap editor and is stored as Portable Text JSON. Other features: revisions, drafts, scheduled publishing, FTS5 full-text search, inline visual editing, menus, taxonomies and widgets. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- Save and Publish are separate steps. Autosave fires 2 seconds after typing stops. Editing a published entry changes only its draft until it is republished. — [docs: guides/working-with-content](https://docs.emdashcms.com/guides/working-with-content/)
- Preview uses HMAC-SHA256 signed, time-limited `_preview` URLs that can be shared with reviewers. It works with no setup, and `EMDASH_PREVIEW_SECRET` is optional. — [docs: guides/preview](https://docs.emdashcms.com/guides/preview/)
- Co-editing (real-time) is off by default and needs a Durable Object on Cloudflare. Without it, the editor uses single-editor mode with edit locks. — [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)

### Inferences
- The model lives in the DB, not in git. For a developer-managed site, keep a seed file in git for reproducibility, but production schema changes are made in the admin or through the API and CLI.

### Gaps
- I did not inspect the detailed repeater and blocks configuration syntax.

## Admin UI and auth (passkeys, roles, inviting editors)

### Takeaway
Login is passkey-first (WebAuthn). GitHub, Google and Microsoft OAuth are built in, with magic links as a fallback. Roles are Administrator, Editor, Author and Contributor. Invites need an email provider (built-in SMTP or a plugin); without one, invite links have to be copied manually. All content and users live in the database.

### Cited Findings
- "Passkey-first (WebAuthn) with OAuth and magic link fallbacks. Role-based access control: Administrator, Editor, Author, Contributor." — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- Auth details:
  - GitHub, Google and Microsoft are included via `authProviders: [github(), google()]`
  - Atmosphere (AT Protocol) is a separate package
  - Cloudflare Access can replace passkey auth
  - magic links are single-use, expire after 15 minutes, and need an email provider

  — [docs: guides/authentication](https://docs.emdashcms.com/guides/authentication/)
- Email is used for magic links, invites, account recovery and comment notifications. "If no provider is active... invite links must then be copied and shared manually from the Users page." A built-in SMTP transport (Brevo, SES, Fastmail and others) can be configured in Settings → Email or with `EMAIL_SMTP_*` env vars. — [docs: guides/email](https://docs.emdashcms.com/guides/email/)
- The admin lives at `/_emdash/admin`. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)

### Inferences
- Onboarding a non-technical editor: send an invite, and the editor creates a passkey or signs in with Google. No GitHub account is needed, unlike git-based CMSs such as Decap.

### Gaps
- I did not verify per-collection permissions or custom roles beyond the four built-in roles.

## Plugin system and available plugins (forms, SEO, sitemaps, RSS)

### Takeaway
There are two plugin formats:
- **Sandboxed** plugins have a capability manifest and run in Worker Loader isolates (Workers Paid plan) or a `workerd` child process on Node.
- **Native** plugins come from npm, run in-process and have full access.

SEO, sitemaps and robots.txt are **built into core**. RSS ships in the blog and portfolio templates. A first-party **forms plugin** (0.x) supports Turnstile and a honeypot. The registry held about 98 plugins as of October 2026.

### Cited Findings
- `definePlugin({ id, capabilities: ["content:read","email:send"], hooks: {"content:afterSave": ...} })`. Plugins can add lifecycle hooks, KV storage, settings, admin pages, dashboard widgets, block types and API routes. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- "Native plugins run in the same process as your Astro site... install from npm through `astro.config.mjs` and require a deploy." The docs advise preferring sandboxed plugins unless React admin pages or Portable Text components are needed. — [docs: plugins/overview](https://docs.emdashcms.com/plugins/overview/)
- First-party plugin packages in the repo: ai-moderation, ai-search, atproto, audit-log, color, embeds, field-kit, forms, webhook-notifier, plus test packages. — [GitHub packages/plugins](https://github.com/emdash-cms/emdash/tree/main/packages/plugins)
- `@emdash-cms/plugin-forms` 0.2.15 ("build forms, collect submissions, send notifications") has source files for Turnstile and honeypot spam protection. An open issue reports that a mismatched Turnstile secret silently rejects every submission. — [GitHub forms plugin](https://github.com/emdash-cms/emdash/tree/main/packages/plugins/forms); [GitHub issues](https://github.com/emdash-cms/emdash/issues)
- Built-in SEO, once a collection has SEO enabled and the layout renders `<EmDashHead>`:
  - a per-entry SEO panel (OG image, SEO title, meta description, noindex)
  - Open Graph and Twitter tags, plus JSON-LD
  - `/sitemap.xml` and per-collection sitemaps
  - `/robots.txt`
  - redirects and hreflang

  — [docs: guides/seo](https://docs.emdashcms.com/guides/seo/)
- Templates: Blog (RSS, search, categories and tags), Marketing (hero, features, pricing, FAQ blocks), Portfolio (RSS). — [README](https://github.com/emdash-cms/emdash/blob/main/README.md)
- Registry: built on the AT Protocol, with publishers signing releases. EmDash verifies the checksum, requested access and provenance before installing. Moderation uses a Workers AI labeler. Only free plugins are supported. — [CMSWire](https://www.cmswire.com/digital-experience/cloudflare-releases-emdash-1-0-cms-with-decentralized-plugin-registry/)
- The catalog had about 98 plugins in October 2026, against more than 60,000 on WordPress.org. There is no built-in newsletter or membership system. — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/)
- Third-party plugins exist, such as DashCommerce (commerce) and EmVB (page builder). — [GitHub search](https://github.com/emdashCommerce/dashcommerce)

### Inferences
- A podcast site's needs (contact form, SEO, sitemap, RSS for blog posts) are mostly covered by core features plus the forms plugin. A **podcast RSS feed** (iTunes tags, enclosures) would need custom Astro endpoint code. I found no podcast plugin.

### Gaps
- I did not verify whether the forms plugin runs sandboxed or native, and so whether it needs Workers Paid. Its package has an admin `.tsx` export, which suggests native/React admin. Check this.
- I found no podcast or episode-specific plugin.

## Media handling and image optimization

### Takeaway
The media library offers drag-drop uploads via signed URLs, folders, focal points, cropping, alt text and captions, with a 50 MB default upload limit. Images are optimized through Astro's image endpoint, wrapped by EmDash. On Cloudflare this uses the `IMAGES` binding, which is billed per unique transform. On Node it uses `sharp`, falling back to the original file without it.

### Cited Findings
- Media library features: drag-drop uploads, a 50 MB default per-file limit (configurable), focal points, crop with "Create cropped copy" or "Replace original", replace-in-place that keeps the media ID, and gallery fields with per-image alt text and captions. — [docs: guides/media-library](https://docs.emdashcms.com/guides/media-library/)
- EmDash wraps Astro's image endpoint so `<Image>` and `getImage()` read from the storage adapter. "On Node without `sharp` installed, the endpoint serves the original file." — [docs: reference/configuration](https://docs.emdashcms.com/reference/configuration/)
- On Cloudflare, if the `IMAGES` binding is missing, internal-route images are served full-size without any log message. Bucket-URL images return a 500. `imageService: "passthrough"` disables transforms. — [docs: deployment/cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)
- Open bug (2026-12-01): the image endpoint rejects Astro's `f=jpg`, so JPEG transforms serve the original. — [GitHub issues](https://github.com/emdash-cms/emdash/issues)

### Gaps
- No formal benchmarks for image performance were found.

## Migration tooling (WordPress; markdown / Decap)

### Takeaway
Migration tooling is **WordPress-only**: WXR file upload, an "EmDash Exporter" WordPress plugin connection, and a CLI that converts WXR to JSON. **There is no markdown/frontmatter or Decap CMS importer.** Moving a git-markdown site means writing a script against the REST API, CLI (`emdash content`) or MCP server, or building a seed file.

### Cited Findings
- The import source registry has three WordPress sources only: `wxr` (export file), `wordpress-plugin` (EmDash Exporter credentials) and `wordpress-rest` (probe and counts only, no content import). "There is no `wordpress-com` OAuth import source." — [docs: migration/content-import](https://docs.emdashcms.com/migration/content-import/)
- Launch-period README and press said imports from "WordPress.com" were supported. The current docs explicitly say there is no such source. — [README](https://github.com/emdash-cms/emdash/blob/main/README.md) vs [docs: migration/content-import](https://docs.emdashcms.com/migration/content-import/) *(conflict; the docs are more specific)*
- `emdash import wordpress <file>` converts Gutenberg or Classic markup to Portable Text JSON files and downloads media. — [docs: reference/cli](https://docs.emdashcms.com/reference/cli/)
- CLI commands for programmatic migration: `emdash content`, `schema`, `media`, `taxonomy`, `menu`, `site`, `seed`, `export-seed`, `types`. A REST API and an MCP server are also available. — [docs: reference/cli](https://docs.emdashcms.com/reference/cli/)
- The monorepo includes `contentful-to-portable-text` and `gutenberg-to-portable-text` converter packages. — [GitHub packages](https://github.com/emdash-cms/emdash/tree/main/packages)
- Rich text is Portable Text, not HTML or markdown, so migrations need a conversion step. — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/)

### Inferences
- Markdown or Decap content needs a custom script:
  1. Parse the frontmatter.
  2. Convert markdown to Portable Text, for example with markdown → HTML → `@portabletext/block-tools`, or an existing converter.
  3. Upload media with `emdash media`.
  4. Create entries with `emdash content` or REST.

  For a small site, re-entering content by hand or having an agent do it over MCP is also realistic.

### Gaps
- I did not check whether `emdash content create` accepts markdown input directly.

## Known limitations, criticisms, risks, reception

### Takeaway
Reception was high-profile but split. The launch HN thread reached about 700 points and 500 comments. Criticisms center on Cloudflare lock-in (sandboxing and 1.0 extras are Cloudflare-specific), AI-built ("vibe coded") origins, the SSR requirement, a tiny plugin ecosystem and governance. Praise centers on the plugin security model, TypeScript and Workers, passkeys, and agent/MCP tooling. Operationally, recent issues show rough edges around D1 limits, image transforms and forms.

### Cited Findings
- The HN launch thread ("EmDash – A spiritual successor to WordPress that solves plugin security") reached about 703 points and 504 comments. Earlier snapshots showed 620 and 462. — [HN](https://news.ycombinator.com/item?id=47602832)
  - Critics said sandboxing "only works on Cloudflare's runtime"; that it is "vibe coded" or "vibeslop"; that commits came mostly from one developer; that it is not WordPress-compatible beyond import; and that SSR is overkill compared with static files.
  - Supporters said TypeScript and Worker plugins are "spot on", praised plugins as plain TS modules, and called deployment "php levels of easy."
  - *(launch period)*
- Joost de Valk (2026-04-01) noted it was built in about 2 months with AI coding agents and is unproven in production. He also flagged the empty plugin ecosystem, governance uncertainty as a Cloudflare project, uneven non-Cloudflare hosting, an API-only marketplace at the time, and that its SEO is not a full suite. He praised the agent-native design, passkeys and SEO hooks. — [joost.blog](https://joost.blog/emdash-cms/) *(launch period; governance has since been formalized in GOVERNANCE.md)*
- Search Engine Journal (2026-09-29) argued that most 1.0 features (Hyperdrive, Workers Cache, Sandbox, Artifacts, EmDash Build AI) are Cloudflare-specific. It also said the "decentralized" registry is run and moderated by Cloudflare on its own subdomain. — [SEJ](https://www.searchenginejournal.com/emdash-1-0-challenges-wordpress-freedom-with-cloudflare-lock-in/591378/)
- CMSWire noted the registry is "new and untested at scale", that production evidence comes mainly from early adopters and Cloudflare's own blog, and that the security benefit depends on admins reviewing permissions. — [CMSWire](https://www.cmswire.com/digital-experience/cloudflare-releases-emdash-1-0-cms-with-decentralized-plugin-registry/)
- Limitations noted by Flavio Copes (version 1.6.0, November 2026):
  - built-in search returns `503 SEARCH_UNAVAILABLE` on Postgres/Hyperdrive and on Node SQLite without FTS5
  - deleting a field drops its column
  - co-editing is off by default
  - Node scheduled publishing needs an always-on process
  - cached 404s skip the admin's 404 log

  — [flaviocopes.com/emdash](https://flaviocopes.com/emdash/)
- Cloudflare's blog migration ran into editor problems with the editing experience and scheduled posts. — [InfoQ](https://www.infoq.com/news/2026/09/cloudflare-emdash-migration/)
- The repo has an `AI_POLICY.md`, and many issues carry `bot:fix` labels, which points to heavy AI-assisted maintenance. — [GitHub repo](https://github.com/emdash-cms/emdash)

### Inferences
- Risks for a small podcast site:
  1. Cloudflare dependence. It can move to Node, but with fewer features.
  2. A fast-moving codebase with frequent minor releases and repair/migration steps.
  3. 0.x plugins, the forms plugin included.
  4. SSR adds runtime failure modes that a static site doesn't have.
  5. A custom migration script is needed from markdown or Decap.
- Upsides: a polished non-technical editor experience (passkeys or Google login, drafts, preview, scheduling), built-in SEO and sitemaps, and $0 hosting on Workers Free.

### Gaps
- I did not read the full HN thread (about 275k characters; only the first 100k were analyzed).
- I found no Reddit hands-on threads beyond those quoted by InfoQ.
- I found no independent post-1.0 reports of small-site production experience.
