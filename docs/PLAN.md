# neikoli.com: plan and file structure

## Decisions (current as of the Dec 22 2026 audit)

| Item | Choice | Why |
|---|---|---|
| Framework | **Astro 7**, static output | Ships almost no JS by default; only the hero, sections, assistant and form scripts run in the browser. |
| Hosting | **Cloudflare Worker with static assets** (`wrangler.jsonc`). Pushes to `main` deploy automatically through Workers Builds. | The Worker serves `dist/` and only wakes for `/api/*` (the assistant). |
| Assistant | `worker/index.ts` answers `POST /api/chat`: Workers AI by default, Claude Haiku once the `ANTHROPIC_API_KEY` secret is set. | Free to run until it is worth paying for. |
| Leads | The contact form opens the visitor's email app with the brief addressed to Nico, with WhatsApp and copy-to-clipboard as backups. The assistant hands over with pre-filled email/WhatsApp buttons. | No backend needed yet. Supabase `leads` comes with Phase 2. |
| Backend | **Supabase** (auth, Postgres with RLS) | Phase 2. Not built yet. |
| Fonts | Satoshi (body, licensed, self-hosted). Archivo stands in for Akira Expanded in headings. | Akira Expanded is demo-licence only until a commercial licence is bought. |
| Prices | TT dollars everywhere, from `src/data/site.ts`. | One source: the page, the assistant (`worker/knowledge.ts`), the structured data (`src/data/schema.ts`) and `llms.txt` all read it. |

## Page order

Hero, What you get, Work, CTA strip, Clients, Smuggler's Paradise, How it works, Prices, About, FAQ, Contact. Order lives in `src/pages/index.astro`.

## File structure

```
├─ astro.config.mjs          static output, CSS inlined
├─ wrangler.jsonc            Worker config: static assets + /api/* + Workers AI binding
├─ worker/
│  ├─ index.ts               serves the site, answers POST /api/chat
│  └─ knowledge.ts           the assistant's rules and facts, built from src/data/site.ts
├─ public/                   fonts, images, icons, _headers (security + cache rules), IndexNow key
├─ scripts/
│  ├─ seo-check.mjs          `npm run seo:check`: validates titles, JSON-LD, FAQ, sitemap in dist/
│  ├─ indexnow.mjs           `npm run indexnow`: tells Bing the site changed
│  └─ brand/                 `npm run og`: renders the share card and icons
├─ src/
│  ├─ pages/                 index, 404, robots.txt, sitemap.xml, llms.txt, llms-full.txt
│  ├─ layouts/Base.astro     <head>, metadata, JSON-LD, reduced-motion class, grain overlay
│  ├─ components/
│  │  ├─ SiteHeader.astro    fixed header; its logo is the hero's dock target
│  │  ├─ Assistant.astro     floating chat + the copy shown in Contact
│  │  ├─ CtaStrip.astro      mid-page "get a price" strip
│  │  ├─ KineticTitle.astro  headline split into letters for kinetic type
│  │  ├─ hero/               Hero.astro + powers.css (letter powers)
│  │  └─ sections/           Outcomes, Work, ClientsGrid, SmugglersParadise, Process, Services, About, Faq, Contact
│  ├─ scripts/
│  │  ├─ motion.ts           Lenis smooth scroll wired to GSAP + ScrollTrigger
│  │  ├─ sections.ts         scroll motion for the sections below the hero
│  │  ├─ assistant.ts        chat UI, handoff and booking buttons
│  │  └─ hero/
│  │     ├─ config.ts        ← every tunable value and every word the hero shows
│  │     ├─ hero.ts          letters, physics, the Stack layers, scroll story, dock
│  │     ├─ powers.ts        one power per letter (N, E, I, K, L, last I; O is keepy-uppy)
│  │     ├─ keepy.ts         keepy-uppy game on the O
│  │     ├─ scores.ts        top-10 score store (in the visitor's browser for now)
│  │     ├─ reveal.ts        double-tap flip card
│  │     ├─ layout.ts        font metrics and word layout
│  │     └─ fx.ts            canvas for the red fragments
│  ├─ data/
│  │  ├─ site.ts             ← all copy, prices, work, clients, FAQ, contact channels
│  │  ├─ seo.ts              title, description, business facts, sameAs profiles
│  │  ├─ schema.ts           JSON-LD, built from site.ts + seo.ts
│  │  └─ llms.ts             llms.txt text, built from site.ts
│  └─ styles/                tokens.css, fonts.css, global.css
└─ docs/                     PLAN.md (this file), SEO.md
```

## How the hero works

- "The Stack": each NEIKOLI letter is cut into 4 horizontal layers. Moving the pointer shears the layers and they spring back; a deep-red copy shows through while they are apart.
- One tap on a letter runs its power: N client network, E type your business name (its button fills the contact form's business field), I blueprint overlay, K a terminal, O keepy-uppy, L a launch log, last I opens the assistant. A double tap opens the letter's card. Words for all of it live in `HERO_CONFIG` in `config.ts`.
- Letters can still be grabbed and thrown (Matter.js), typed characters fall in, `hire`/`work`/`hello` jump to Contact, and the phone tilt knocks letters loose. Reset brings them home.
- Scroll story: about 3 wheel clicks open the layers into a labelled exploded view (labels in `HERO_CONFIG.stack.labels`), then the layers lock and the word docks in the header.
- `prefers-reduced-motion` and no-JS get a static word and a one-screen hero.

## Phases

1. **Public site**: done (hero, sections, prices, work, clients, FAQ, SEO and AI visibility).
2. **Backend**: Supabase tables (leads, messages, bookings, projects, invoices, page_views) with RLS. Not started.
3. **Contact**: brief form (opens email), Cal.com links and the assistant are live. Cal.com embed + webhook and Supabase leads are still to do.
4. **Dashboard**: `/dashboard` behind Supabase login. Not started.
5. **Launch**: see "Before selling to customers" below.

## Before selling to customers (owner to-dos)

- Decide how a Basic site stays online without a care plan (care plans are optional, but Basic sites run on Nico's hosting). Optionally set a fee for a Basic code copy (now "quoted on request").
- Google Search Console + sitemap, Bing Webmaster Tools, Google Business Profile, then add profile links to `sameAs` in `src/data/seo.ts` (details in `docs/SEO.md`).
- Buy the Akira Expanded commercial licence, or keep Archivo.
- Optional: set `ANTHROPIC_API_KEY` as a Worker secret so the assistant uses Claude.
- Optional: fix Cloudflare preview builds for branches (they fail; production on `main` is fine).

## Run it

Node 22.12+ is required by Astro 7 (the brief said Node 20; Astro 7 needs newer).

```
npm install
npm run dev        # http://localhost:4321
npm run build && npm run preview
npm run check      # worker types + build + SEO check, run before every PR
```

To test on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the printed network URL. Tilt needs HTTPS on a real phone, so test tilt on the live site.

## Test checklist status (headless Chromium; real-phone checks still needed)

- [x] Intro assembles and lands in about 2.5 s
- [x] Letters can be grabbed and thrown (mouse and touch)
- [x] Letters return home (now after 25 s idle, or with Reset)
- [x] Double-click / double-tap reveals a card (and Enter on a focused letter)
- [x] Typing `hire` bursts and jumps to contact
- [ ] Tilt on a real phone (code path in place; needs a device)
- [x] Scroll opens the Stack and docks into the logo
- [x] ~60fps with 4x CPU throttling on a Pixel 7 profile (intro avg 59.6fps, throw avg 60fps)
- [x] Reduced-motion shows a clean static hero

## Performance trade-offs

- Letters are 7 DOM nodes moved only with `transform`; a transform string is written only when it changes.
- Fragments draw on one canvas that only runs during the intro and bursts (DPR capped at 1.5 on phones).
- Physics uses a fixed 60Hz step with sleeping bodies, and does not run while scrolling or off screen.
- The cursor glow (a blurred circle) is desktop-only. The grain is a static SVG with no blend mode.
- Hero JS is ~83 KB gzipped (Matter.js + GSAP + Lenis). It could be cut later by lazy-loading Matter on first interaction.

## Section motion (Phase 1b), calm to energetic

| Section | Motion |
|---|---|
| About | Headline letters start stretched and spread, then settle; copy fades up |
| Work | Headline letters fly in and snap together; rows slide in from alternating sides |
| Smuggler's Paradise | Dark section, pinned horizontal run through Designs / Content / Ethos / Story; title letters ripple with scroll speed; panel titles skew and stretch with speed; marquee races and flips direction |
| Services | Headline snaps in; package prices count up; cards rise |
| Contact | Huge "Let's talk." ripples with scroll speed; doors rise |

Reduced motion turns all of it off (the pinned run becomes wrapped panels). Measured ~59fps through the pinned section on a Pixel 7 profile at 4x CPU slowdown.
