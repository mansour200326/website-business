# Websmith — Websites & AI Concierge, Dubai

A single-page portfolio/services site for **Websmith**, an independent studio
in Dubai (a Web Smith FZCO company) that builds custom websites and 24/7
AI Concierge for WhatsApp & Instagram. Built with **Next.js 14
(App Router) + TypeScript** and **GSAP + ScrollTrigger** — "The Living Period":
the cyan dot from the "Websmith." wordmark writes the name on first load, then
travels down the page as you scroll, docking beside each section title and
finally landing in the WhatsApp CTA. Ivory / ink with a single cyan accent;
Instrument Serif for the wordmark, project names and the ghost watermark;
Manrope for all UI text. Normal vertical scrolling — the wheel is never hijacked.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # production build
npm start        # serve the production build
```

## Configuration — everything lives in `config/site.ts`

`config/site.ts` is the **single source of truth**. Changing it updates the
whole site — copy, projects, package prices, reel, footer, and SEO.

### Set the studio name

```ts
// config/site.ts
export const site = {
  studioName: "",   // ← leave "" to keep the "name in production" placeholder
  ...
};
```

- **Empty (`""`)** — the nav monogram and footer render the prototype's
  `name in production` placeholder treatment, and the browser/OG title falls
  back to `Independent Web Studio — Dubai`.
- **Set** (e.g. `studioName: "Northline"`) — the real name renders in the nav
  and footer copyright, and becomes the page/OG title everywhere automatically.

### Set the WhatsApp number

```ts
export const site = {
  ...
  whatsappNumber: "+971 58 546 1253",   // ← the business WhatsApp number
};
```

Every CTA (the hero WhatsApp button, each package "Get started →"
link, and the closing "Message on WhatsApp" button) builds a
[`wa.me`](https://wa.me) link from this number with a pre-filled message — the
package links name the package. Use full international format; the number is
reduced to digits for the link (e.g. `+971 58 546 1253` →
`https://wa.me/971585461253`).

### Everything else

`config/site.ts` also holds the services (`name`, `subject`, `description`,
`price`), work scenes (`slug`, `wno`, `title`, `meta`,
`description`, `hue`, `hue2`), the ruled section headers, process steps, the
bilingual panel, footer, and SEO metadata. Each field is documented inline in
that file.

## Project structure

```
app/
  layout.tsx        # metadata, OpenGraph, favicon/app icons, theme-color, fonts
  page.tsx          # resolves portfolio images (server) → <Home/>
  globals.css       # global stylesheet (ivory / ink + cyan accent)
  fonts.ts          # Instrument Serif (wordmark/display) + Manrope (UI), via next/font
  privacy/page.tsx  # /privacy — a normal vertical page
components/
  Home.tsx          # the homepage: all sections + GSAP/ScrollTrigger choreography
  Nav.tsx  Footer.tsx  Logo.tsx
config/site.ts      # ← single source of truth (hero, portfolio, websites, AI Concierge, about, close)
lib/whatsapp.ts     # builds wa.me links from the config
lib/portfolio.ts    # resolves each portfolio screenshot (.jpg/.jpeg/.png) + intrinsic size
public/portfolio/   # project screenshots (see public/portfolio/README.md)
public/favicon.svg  # favicon — Instrument Serif "W" (ink) + cyan period, on ivory
public/icon-32|180|512.png   # PNG icon fallbacks
public/og.png       # 1200×630 OpenGraph image
```

## Motion ("The Living Period")

All scroll choreography is GSAP + ScrollTrigger, set up in `components/Home.tsx`:

- **Intro** — on every page load the cyan dot sweeps across the hero and the
  letters of *Websmith* rise behind it, the dot settling as the period with a
  slight overshoot. Any click / tap / scroll / keypress skips instantly to the
  finished state.
- **The travelling dot** — one `position:fixed` element moved with
  `transform: translate3d` only (never top/left). A continuous
  `requestAnimationFrame` lerp glides it toward its current target anchor — the
  hero period, an invisible anchor beside each section title, and finally a
  reserved slot inside the WhatsApp CTA (which then plays a single "breathe") —
  so it flows smoothly through momentum scrolling with no snapping. The static
  period in the wordmark is the no-JS / reduced fallback.
- **Kinetic type** — section headlines split into words and rise-and-settle on
  scroll; body text fades up; a huge Instrument Serif *Websmith* watermark drifts
  behind alternating sections at 4% opacity (the drift is desktop-only — on
  mobile it stays static for performance).
- **Portfolio** — client projects (Sumou Jet, Grailhaus, Maison Padel, LUUM Active, Prairies Fodder Trading),
  each a full-viewport moment with tight spacing so the next peeks as one ends.
  A browser-framed **screen recording** of the real site (its opening animation +
  a short scroll) plays inside the frame, and the background tints toward the
  project's palette at very low saturation, returning to ivory between. The clips
  are web-optimised (WebM + MP4, desktop + mobile sizes, muted, audio stripped),
  lazy-loaded and played only while on screen via an `IntersectionObserver`, with
  a poster still until playback. Drop new recordings into `/public/portfolio/`
  (see its README for exact filenames and the ffmpeg recipe).
- **Micro-interactions** — magnetic hover on primary buttons (desktop only),
  a cyan underline sweep on text links, 2px card lift.

Scrolling is always native — the wheel is never hijacked.

## Colour & type

Ivory (`#F6F4EF`) background, ink (`#141416`) text, and a single cyan accent
(`#00B5C8`) used sparingly. Instrument Serif appears only in the wordmark,
project names and the watermark; Manrope handles all UI text.

## Performance & accessibility

- Fonts via `next/font/google` (self-hosted); the serif is preloaded (it is
  above the fold in the hero).
- Portfolio clips are web-optimised (WebM + MP4, desktop + mobile sizes, muted
  and audio-stripped, desktop under 2.5 MB / mobile under 1 MB) and
  `preload="none"`. Each clip lazy-loads the right size/codec as it approaches (an
  `IntersectionObserver` with a `rootMargin` starts it slightly before it enters)
  and plays while it is in or near the viewport, pausing once it leaves — so all
  visible project videos run at once as you scroll. On desktop every visible clip
  plays; on mobile playback is capped to the two nearest the viewport centre, a
  safeguard against multi-decode scroll stutter on mid-range phones. A rejected
  autoplay is retried on first tap. Nothing downloads until the visitor approaches
  the portfolio. The frame's aspect-ratio comes from the poster's intrinsic size,
  so there is no layout shift; the hero reserves its space, so the intro causes no
  CLS.
- Mobile scroll is tuned for 60 fps: below-fold sections use
  `content-visibility: auto`, headline reveals collapse to a single fade (no
  per-word spans), scrubbed parallax and the sticky-nav backdrop blur are dropped,
  all scroll animations are transform/opacity only, and no shadow/filter is ever
  animated. Lighthouse mobile lands in the mid-90s with no long tasks during
  scroll.
- `prefers-reduced-motion` is respected end-to-end: every reveal renders
  instantly, the intro is skipped, the dot stays static as the wordmark period,
  and portfolio clips never autoload or autoplay — their poster still is shown.
- Responsive down to 375px with no horizontal scroll; the dot's docking
  positions are tested at 390px. `/privacy` and secondary pages are normal
  vertical pages.

## Analytics & the admin dashboard

First-party, privacy-friendly analytics — no cookies for visitors, no
third-party scripts, no raw IPs stored.

- **Tracking** — `components/Analytics.tsx` sends a `navigator.sendBeacon`
  (fire-and-forget, zero paint impact) to `/api/track` on every page load, plus
  click events for WhatsApp (`wa.me`) links, `tel:` links, and portfolio
  "Visit live site" links. The server derives country from Vercel's geo header
  and device from the user agent, and stores a **daily-rotating salted SHA-256**
  (`salt | ip | user-agent | date`) instead of any IP. `/dashboard` is never
  tracked, and visiting it sets a `ws_exclude` cookie so the admin's own browser
  is excluded everywhere (checked client- and server-side).
- **Tracked short links** — `/wa` logs a `whatsapp_click` (referrer preserved,
  `?src=instagram` supported for in-app browsers that strip the Referer) and
  302-redirects straight to the WhatsApp chat; `/call` does the same for
  `tel:+971585461253` as a `tel_click`. Put `websmith.ae/wa?src=instagram` in
  the Instagram bio and taps become attributable in the Sources card.
- **Dashboard** — `/dashboard`, password-protected (httpOnly cookie session via
  `ADMIN_PASSWORD`), `noindex`, mobile-friendly, brand-styled. Today / 7 days /
  30 days switcher; KPI cards with page views and WhatsApp taps as the two hero
  cards (plus unique visitors, phone taps, conversion = WhatsApp ÷ visitors); a
  daily views+visitors line chart; a Sources card splitting visitors and
  WhatsApp taps by Instagram / Google / Direct / Other; top pages / referrers /
  countries / device split; a Leads section reading the agent project's `leads`
  table (total, this week, latest 10); a "last event" heartbeat; auto-refresh
  every 60 s. The full layout always renders (zeros when empty), and any
  failure — missing env vars, missing `site_events` table, unreachable
  Supabase — surfaces as a visible error banner naming the cause.
- **Setup** — run `supabase/schema.sql` in the Supabase SQL editor, then set
  the env vars (locally in `.env.local`, and in Vercel):

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | the Supabase project URL (same as the agent project) |
| `SUPABASE_SERVICE_ROLE_KEY` | the service-role key (server-only; RLS is enabled with no policies, so only this key can touch `site_events`) |
| `ADMIN_PASSWORD` | password for `/dashboard` |
| `ANALYTICS_SALT` | *(optional)* dedicated salt for the visitor hash — falls back to `ADMIN_PASSWORD` |

## Regenerating the OG image & icons

`public/og.png` is a committed static asset: the "Websmith." wordmark centered
on ivory with the tagline in Archivo beneath. It was rendered from the app's own
components (self-hosted fonts) via a temporary `/og-preview` route screenshotted
at 1200×630. To regenerate, recreate that preview page and capture it, or
re-render an equivalent 1200×630 composition.

`public/favicon.svg` is self-contained (the Instrument Serif "W" as a vector
path in ink, with a cyan period, on ivory); the PNG fallbacks `icon-32.png`,
`icon-180.png`, and `icon-512.png` are rasterized from it.

## Deploying on Vercel

1. Push this repo to GitHub.
2. In [Vercel](https://vercel.com/new), **Import** the repository.
3. Vercel auto-detects Next.js — no configuration needed (Build Command
   `next build`, Output handled automatically).
4. Click **Deploy**.
5. After deploying, set the real domain and update `site.meta.url` in
   `config/site.ts` so OpenGraph tags use the correct absolute URL, then
   redeploy.

To promote to production later, push to the default branch (or run
`vercel --prod` with the Vercel CLI).

## Outreach unsubscribe (`/unsubscribe`)

Cold B2B emails link to `https://websmith.ae/unsubscribe?e=<email>&t=<token>`.

- `t = base64url(HMAC-SHA256(UNSUB_SECRET, lowercased+trimmed email))` (43 chars, no padding).
  Generate links with `UNSUB_SECRET=… node scripts/unsub-link.mjs jane@acme.com` (a Python
  equivalent is in the script header).
- `GET /unsubscribe` shows a page with a one-click button (prefilled with `e`; an email field
  when `e` is absent). Nothing is recorded on GET, so mail scanners that pre-fetch links don't opt anyone out.
- `POST /unsubscribe` records the opt-out. It also accepts RFC 8058 one-click
  (`List-Unsubscribe=One-Click`, with `e`/`t` in the query string). Source is `one-click`, `link`
  (valid token for that email) or `manual` (typed address, no valid token).
  Tradeoff: manual opt-outs are accepted without proof of ownership, so anyone could opt out an
  address they don't own. The harm is only that we stop emailing that address, so we accept it
  rather than refuse a genuine opt-out.
- Store: Vercel Blob (private store), one blob per address under `unsubscribes/`. Local dev without a
  Blob token falls back to `.data/unsubscribes.json` (never in production).
- Read the list: `curl -H "Authorization: Bearer $UNSUB_LIST_TOKEN" https://websmith.ae/api/unsubscribes`
  → CSV `email,date,source`.
- Env vars (Vercel → Project → Settings → Environment Variables; see `.env.example`):
  `UNSUB_SECRET`, `UNSUB_LIST_TOKEN`, `BLOB_READ_WRITE_TOKEN` (auto-set when a Blob store is connected).
