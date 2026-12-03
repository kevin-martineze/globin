# Globin

Landing page for Globin — a software firm in Barranquilla, Colombia, in its
founding stage. Built with Astro, static output.

The client brief in [`docs/brief-globin.md`](docs/brief-globin.md) is the source
of truth for everything the page says. Open items are tracked in
[`docs/pendientes.md`](docs/pendientes.md).

**Stack:** Astro 7 (static) · Tailwind CSS 4 · GSAP 3 (ScrollTrigger, SplitText)
· Lenis smooth scroll · Plus Jakarta Sans (self-hosted variable font).

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static output in dist/
pnpm preview    # serve the production build locally
pnpm check      # astro check — types and template diagnostics
```

The project is on pnpm. `sharp` is an explicit devDependency (Astro's image
pipeline fails the build without it) and `esbuild` is allowlisted in
`pnpm-workspace.yaml`, since pnpm blocks dependency build scripts by default.

If the dev server reports that another instance is already running, use
`npx astro dev stop` (or `astro dev --background` plus `astro dev status` /
`astro dev logs`).

## The page

One long scroll, composed in [`src/pages/index.astro`](src/pages/index.astro)
and nowhere else — read that file to know what the site says and in what order.

| Section | `id` | Component | Comes from |
| --- | --- | --- | --- |
| Hero | `inicio` | `Hero.astro` | brief §9 |
| Attribute ticker | — | `Marquee.astro` | brief §10 |
| Problem + answer | `enfoque` | `Approach.astro` | brief §9, §4 |
| Services | `servicios` | `Services.astro` | `i18n/*.ts` → `services.items` |
| Commitments (bento) | `diferenciadores` | `Differentiators.astro` | `i18n/*.ts` → `differentiators.items` |
| Process | `proceso` | `Process.astro` | `i18n/*.ts` → `process.phases` |
| Engagement models | `modalidades` | `Engagements.astro` | `i18n/*.ts` → `engagements.items` |
| FAQ | `preguntas` | `Faq.astro` | `i18n/*.ts` → `faq.items` |
| Closing CTA + form | `contacto` | `CtaBand.astro` | brief §9 |

The header links to four of these through `nav` in `src/i18n/*.ts`; each `href`
there must match a section `id`, or the anchor scroll and the header's
active-link tracking silently stop working. A floating WhatsApp button
(`WhatsAppButton.astro`) sits outside the sections.

### What is deliberately absent

The brief rules out inventing clients, testimonials, figures or case studies,
and it leaves several facts undecided. So the page has no testimonial section, no
metrics counter, no client logos, no team section and no prices — the brief has
no material for any of them. Nor is there a project gallery, although the
reference the design follows has one: it comes back when there are real cases a
client has authorised. Pricing is replaced by the client's own line: every
project is scoped by its own complexity, so the ask is an evaluation, not a
quote.

The page also names no city. The brief places the company in Barranquilla, but
it sells to clients anywhere and a street-level address makes a remote firm read
as a local supplier, so only the country survives — in the copy and in the
JSON-LD alike. See the note on `country` in `src/data/site.ts`.

Each FAQ entry carries a `source` field naming the section of the brief it comes
from. It is never rendered; it exists so the page can be audited against the
document.

## Languages

Spanish at `/`, English at `/en/`. Spanish is the default locale and ships
unprefixed, because it is the primary market.

**All copy lives in `src/i18n/`.** One `Content` interface in `types.ts`, two
files that implement it. TypeScript is the entire translation workflow: adding a
key to the Spanish file breaks the build until English has it too, which is the
only reliable way to stop a two-language site from decaying into one and a half.

`src/data/` holds only what is the same in every language — phone number, email,
country, social URLs, images. Keeping the two apart is what stops a translation
from quietly changing a contact detail.

Components read their own copy:

```astro
const t = useContent(toLang(Astro.currentLocale));
```

The page body is composed once in `src/components/Page.astro` and rendered by
both routes, so the section order cannot drift between languages. Section `id`s
and anchor `href`s stay Spanish in both — they are page ids, not copy, and
translating them would break the header's anchors and any shared link.

**Language detection** runs once, inline in `<head>`, before first paint. It
reads `navigator.language`, **not** the IP: a Colombian abroad speaks Spanish
and a foreign client in Bogotá does not, so geolocation gets both wrong. Google
also advises against IP redirects, which can lock crawlers out of a version.

The moment anyone uses the switch — or is redirected once — the choice goes into
`localStorage` and is never overridden again. `location.replace` keeps the back
button working. `LanguageSwitch.astro` is a plain link to the other locale, so
it works before hydration and cannot desync from the route.

`hreflang` alternates (plus `x-default`) are emitted in the layout, and the
sitemap integration is configured with the same locales so the two versions are
declared as one page in two languages rather than as competing duplicates.

## Design system

The page follows a reference the owner chose, desarrollados.com.ar: a white
page, headlines in capitals, a large rounded panel with the headline cut into
it, a giant marquee, plan cards with a ribbon, a pill button with an arrow in a
circle and a floating WhatsApp button. What is Globin's own is the palette, the
copy and the panel art. Several pieces were ported from 21st.dev components;
each component's header comment says which, and what changed in the port.

**Colour.** Two brand colours, both sampled from the logo: the sphere's teal and
the ribbons' silver. The logo's backdrop (#091016, `ink-950`) is now the colour
of the type and of the few dark surfaces: the hero panel, the services preview,
the highlighted engagement, the contact band. Grounds are `paper` (white) and
`mist`, a white pulled slightly towards the teal. Teal has two roles that must
not be swapped: `brand-accent` is a fill (buttons, bullets, dots) and is 1.9:1
as text on white, so teal *text* on a light ground is always `brand-deep`
(6.4:1). Components reference roles, never a hex: resampling the `@theme` block
in `src/styles/global.css` is the whole rebrand. `/estilo` renders every token.

**Type.** One family, Plus Jakarta Sans, at two voices: `.display` (700,
capitals, tight) for section titles, and `.title` (650, sentence case) for card
titles and for anything longer than a line or two. The problem statement and
long questions are deliberately *not* in capitals: a paragraph in capitals is not
read. There is no monospace.

**Pieces** (all in `global.css` unless noted):

- `.btn` — pill with an arrow in a circle; on hover the circle grows until it
  fills the pill. Used through `Button.astro` (`primary`, `dark`, `light`,
  `ghost`) and directly on the form's submit buttons.
- `.label` — section label: a small outlined chip with a teal dot, sentence case.
- `.chip` — technical terms and process stages.
- `Asterisk.astro` — the bullet for lists that are not sequences. Only the
  process phases, which are a sequence, are numbered.
- `Icon.astro` — Phosphor duotone icons, inlined. Duotone because its second
  layer is the same colour at 20%, so an icon never adds a colour.
- `ServiceVisual.astro` — one drawing per service for the services preview,
  and below `lg` (no preview panel) in a dark card at the top of each row
  (dashboard, phones, shop, integration flow, pipeline, monitoring). Skeleton
  bars instead of text and charts without figures: a drawn number is still a
  statistic. Brand colours only. The approach card's "loose tools into one
  system" drawing follows the same rules.
- `.flow-dash`, `.pulse-ring` — the two ambient loops inside those drawings.
  The reduced-motion rule caps every animation at one iteration, so they stop.
- `--radius-panel` — the one radius every large surface shares.
- `.on-dark` — put it on a dark surface's text container to swap the focus ring
  and the ghost button for their dark variants. Not on a light card sitting on a
  dark band (the contact form), which needs the light ring.

**The hero notches.** Each headline line is a paper-coloured tab with a rounded
corner and an inverse-radius corner where it meets the panel. They join cleanly
only when every line is shorter than the one above it, so the line breaks are
part of the copy (`hero.lines` in each language) and must keep that order:
check the tab widths in both languages after changing them (each line at least
`2 × --r` narrower than the one above). The lines are the brief's chosen
tagline, word for word. Below 768px there
are no notches and the headline flows above the panel.

**Motion budget.** One orchestrated moment, the hero's entrance. Everything
else is either ambient (the marquee, the orbits, the dashes in the drawings)
or a direct response to the
pointer (button fills, the services preview, the header). Sections do not fade
in as you scroll.

**Header.** Ported from 21st.dev's Morphing Scroll Navbar: a full-width bar at
the top, a floating capsule once you scroll, narrower with the links folded away
while you keep scrolling down, back as soon as you scroll up. A 2px teal bar
tracks reading progress. The script is in the component, not in `motion.ts`: it
uses no GSAP.

## Animation

[`src/lib/motion.ts`](src/lib/motion.ts) is the only file that touches GSAP.
Components stay declarative and opt into behaviour with attributes:

| Attribute | Effect |
| --- | --- |
| `data-hero-panel` · `data-hero-line` · `data-hero-fade` | The hero's entrance (the page's one orchestrated motion) |
| `data-split` | Headline lines rise out of a clipping mask |
| `data-reveal="up\|fade\|scale\|left"` | Enter animation, with `data-reveal-delay` |
| `data-parallax="12"` | Scroll-linked vertical drift, value is % of travel |
| `data-marquee="30"` | Seamless ticker; the track must be duplicated in markup |
| `data-rail` | Pinned horizontal scroll section (≥1024px only) |
| `data-count="120"` | Number counts up when scrolled into view |
| `data-autoplay-video` | Video plays only while on screen |

The landing currently uses only the hero attributes and `data-marquee`; the
rest are available but unused, on purpose (see the motion budget above).

Pre-animation states never depend on the script having run. The hero's are
gated on `html.js` (set inline in `<head>`) and on
`prefers-reduced-motion: no-preference`; `data-reveal` and `data-split` start at
`opacity: 0`, and if anything in the boot sequence throws, `motion.ts` adds
`no-motion` to `<html>`, which restores them. A JavaScript failure can never
leave the page blank.

Lenis owns the scroll position, so ScrollTrigger reads from it and GSAP's ticker
drives the RAF loop; anchor links are routed through Lenis too.

## The contact form

`ContactForm.astro` never posts anywhere. The site is static output, so there is
no server to receive a POST, and a third-party form service would add a
dependency, a privacy surface and one more place for a lead to get lost.

Instead the form composes a plain-text message from its fields and hands it to
WhatsApp (`wa.me`) or to the mail client, depending on which submit button was
pressed. Nothing is stored, and the visitor sees the message before sending it —
so the form cannot fail silently the way a POST to a dead endpoint does.

Details worth keeping if it is ever rewritten:

- The channel comes from `SubmitEvent.submitter`. Keyboard submission reports no
  submitter, so WhatsApp is the fallback — it is the primary action.
- `form.reportValidity()` drives validation. The browser's own bubbles are
  localised and screen-reader aware; a custom layer would be worse.
- The `wa.me` and `mailto` bases are rendered into `data-` attributes rather
  than inlined into the script, so `src/data/site.ts` stays the only place the
  contact details live.
- `window.open` is called inside the submit handler, which keeps it a user
  gesture and out of the pop-up blocker.
- `<noscript>` exposes both channels directly, so the block is never a dead
  form.

## Brand assets

The logo master is `src/assets/brand/globin-logo.png`, exactly as the client
supplied it: an opaque 400×400 PNG with a dark backdrop baked in. Everything else
is derived from it by

```bash
node scripts/build-brand-assets.mjs
```

which writes `src/assets/brand/globin-mark-alpha.png` (the mark with a reconstructed
alpha channel), the four favicons in `public/` (transparent, except the iOS
home-screen icon, which iOS would fill with black, so it sits on white), and
`public/og-image.png`. The
outputs are committed rather than built on the fly: they change only when the
logo does, and a fresh clone should not need the script to have run.

The alpha is reconstructed by measuring each pixel's distance from the baked
background colour, so the soft drop shadow fades out the way it was drawn
instead of leaving a hard cut-out halo. The master itself must never be placed
in the layout — over the hero gradient its dark square shows as a tile. Use
`brand.mark` from `src/data/media.ts`.

Re-run the script after replacing the master, and check the result on white: a
grey box around the mark means the background colour constant or the noise
floor in the script no longer matches the new file. (The noise floor exists
because the master's backdrop carries compression noise a few steps off flat;
without it that noise becomes a faint grey tile on the white page.)

**Still missing:** a higher-resolution master (400px is the ceiling today) and a
single-colour version of the mark. The silhouette cannot be derived — the
ribbons read only through shading, so a flat threshold collapses into a blob.
That one needs drawing.

### Backdrops

No photography and no generated image is used. The reference cuts its hero
notches into a photograph; here the panel is the brand drawn at scale instead —
the mark on its own backdrop, with the two orbits of the logo turning around it
and a teal wash anchored off-canvas in the far corner. The services preview and
the contact band reuse the same wash. Renders tried earlier are kept in
`media-source/gemini/`, outside version control.

## Adding a section

1. Put the copy in both `src/i18n/es.ts` and `src/i18n/en.ts`, adding its shape
   to `Content` in `src/i18n/types.ts`. Facts that do not translate (numbers,
   URLs, images) go in `src/data/`. Copy does not live in markup.
2. Build `src/components/<Thing>.astro` around `Section.astro`, which supplies
   the label, the display title, the standfirst, an optional action on the
   right (`slot="aside"`) and the spacing.
3. Compose it in `src/components/Page.astro`, which both language routes render.
4. If the header should link to it, add it to `nav` in both `src/i18n/*.ts`.

## Deploy

Static output, so any static host works. The repo is set up for Vercel with zero
config: framework preset Astro, build `pnpm build`, output `dist`, and pnpm
picked up from the lockfile. Connecting the repo in the Vercel dashboard is a
one-time manual step — after that every push to `main` publishes, and every
branch gets its own preview URL.

The one thing that is not zero-config is the absolute base URL, which the
sitemap, the canonical links and `og:image` are built from. `astro.config.mjs`
resolves it at build time in this order:

1. `SITE_URL`, if set. This is what to set once the real domain is bought — it
   is the only change needed at that point, in the host's environment variables.
2. `VERCEL_PROJECT_PRODUCTION_URL`, injected by Vercel. It points at the
   production domain even inside preview builds, which is what canonical and
   `og:image` have to reference; the per-deployment URL would make every preview
   claim to be the canonical page.
3. `http://localhost:4321` for a plain local build.

The fallback chain uses truthiness rather than `??` on purpose: an env var that
exists but is empty is normal in CI, and `??` would pass the empty string to
Astro and fail the build.

## Before launch

See [`docs/pendientes.md`](docs/pendientes.md) for the full list. The two that
block a launch: contact channels, and the production domain in
`astro.config.mjs` — the sitemap, the canonical URLs and the `og:image` URL are
all built from it.
