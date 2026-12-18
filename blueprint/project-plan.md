# Project Plan

## 1. Problem - What problem are we solving?

karalorynlilly.com is the home of Kara Loryn Lilly's *Everything is Grace*
podcast: a landing page that introduces the show and its host, lists episodes,
collects guest inquiries, and a `/links` link-in-bio page for Instagram. Kara
must be able to update content herself without touching code or GitHub.

## 2. Users - Who is this for?

- **Listeners and visitors** arriving from Instagram, Substack and podcast apps.
- **Prospective guests** sending an inquiry through the contact form.
- **Kara**, the only content editor. Not technical; needs an email (non-GitHub)
  login.
- **John**, the developer.

## 3. Features - What does the MVP need?

- Home page: hero, featured intro episode with audio player, foundational
  episode list, host bio, recent episodes, testimonials slider, guest form.
- `/links` page driven by CMS data (socials, calendar countdown, newsletter
  signup, "currently" tiles, podcast picks, affiliate links with codes).
- Episodes pulled from the Substack podcast RSS feed.
- Guest contact form with spam protection, emailed to Kara.
- CMS editing for `/links` and testimonials.

## 4. Data - What are we storing?

- `src/data/linkinbio.json` — `/links` content (Pages CMS file).
- `src/content/testimonials/*.md` — testimonials (Pages CMS collection).
- `src/assets/{links,headshots}` — CMS-managed photos.
- Episodes are **not stored**; Substack RSS is the source of truth.
- Contact form submissions are emailed, not stored.

## 5. Tech - What stack are we using?

- Astro 7, prerendered pages, TypeScript, content collections with Zod schemas.
- `@astrojs/cloudflare` adapter on Cloudflare Workers (static assets + one
  on-demand route for the contact Action).
- Pages CMS (git-based, email-invited collaborators) for now; EmDash is the
  planned next CMS (see `docs/adr/`).
- Cloudflare Turnstile + Email Service `send_email` binding for the form.
- Plausible and Microsoft Clarity analytics; Plyr audio player; a11y-slider.

## 6. Monetize - How will this make money?

Not a revenue product. Affiliate links and discount codes on `/links`.

## 7. UI/UX - How should this look and feel?

Keep the existing brand design (tokens in `public/styles/tokens.css`: Brooklyn,
Outfit and Vegawanty fonts; forest green and blush palette). The Astro port is
a 1:1 visual migration, not a redesign.

## 8. Deployment - Where and how will this ship?

- Host: Cloudflare Workers, Worker name `karaspodcast`. Config: `wrangler.jsonc`.
- Build: `npm run build` (output `dist/`). Deploy: `npm run deploy`, or Workers
  Builds connected to the GitHub repo.
- Node >= 22.23.4.
- Build variable: `PUBLIC_TURNSTILE_SITE_KEY`.
- Worker secrets: `TURNSTILE_SECRET_KEY`, `CONTACT_TO` (Kara's verified Email
  Routing destination address). Var: `CONTACT_FROM`.
- Email Routing must be enabled on karalorynlilly.com.
- Domain: karalorynlilly.com (DNS already on Cloudflare). Attach as a Worker
  custom domain at cutover; Netlify stays as rollback until then.
- New episodes need a rebuild (deploy hook or scheduled build) until EmDash's
  live collections replace build-time fetching.

## 9. Usage model and constraints

- Small public brochure site; low traffic. Internet-facing; form is the only
  untrusted input.
- Must fit Cloudflare Workers Free limits.
- Single editor; no multi-tenant or audit requirements.
- Non-requirements: user accounts, payments, storing submissions.
