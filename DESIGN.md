# DESIGN.md: Honey Boy Pizzeria

How the site looks and moves. Read it before any UI work. If code and this file disagree, fix one of them in the same PR.

## Direction: "hot honey on High Street"
Loud, warm and a little scrappy, like a late-night New York slice counter that happens to live inside a campus beer bar. The energy of a bold indie pizzeria site (big chunky headlines, pill buttons, full-bleed food, a header that turns red on scroll), but everything specific is Honey Boy's own: their red, a honey-gold drizzle, their three-brothers story, their walkthrough video.

What we take from the style reference: the *vocabulary* (full-screen video hero with a dark overlay, huge display headlines, uppercase pill buttons, solid colour section bands, halftone-dot paper texture, tilted photo tiles with thick white borders, playful line doodles, a sticky header). What we never take: their name, logo, copy, illustrations (no skeleton chefs, cowboys, disco balls), photos, or page-for-page layout.

## Palette (one bold colour, one sweet accent)
Light site, cream paper. Tokens live in `lib/theme.ts` and are mirrored as CSS variables in `app/globals.css`; `lib/theme.test.ts` fails if they drift or a text pair falls below WCAG AA. Values are checked for contrast; re-sample `--red` from their logo once it's in `public/brand/`.

| Token | Value | Use |
| --- | --- | --- |
| `--red` | `#C8102E` | primary pills, header on scroll, the red section bands. White or cream text on it (5.9:1) |
| `--honey` | `#F5B82E` | the drizzle: dividers, highlights, badges, the "open now" dot. Ink text on it (10.4:1). **Never** text on red, never red text on it |
| `--ink` | `#151313` | text on paper, the dark band (Groups, footer), secondary pills |
| `--paper` | `#FFF6E6` | page background with a 4% halftone-dot texture |
| `--white` | `#FFFFFF` | cards, photo-tile borders, secondary pills |
| `--muted` | `#5E5650` | secondary text on paper (6.7:1) |
| `--muted-dark` | `#B9AFA4` | secondary text on ink (8.6:1) |
| `--open` / `--closed` | `#1F7A3E` / `#C8102E` | status pill, always with words |

No gradients except the honey drip, no glow, no third accent.

## Type
| Role | Face | Rules |
| --- | --- | --- |
| Display (headlines, pills, section titles) | **Bagel Fat One** (Google Fonts, OFL) via `next/font/google`. 7.2's styleguide shows two alternatives (Shrikhand, Bowlby One) so Cedric can pick one | uppercase for section titles and pills; tight leading (0.95); hero up to `clamp(3rem, 11vw, 9rem)` |
| Body and UI | **Satoshi** (Cedric's house font; copy the woff2 files and licence from another project of his) | 16–18px, line height 1.55, max 68ch |
| Prices and times | Satoshi with `tabular-nums`, weight 700 | right-aligned in menu rows |

## Shapes and texture
- Pills: fully rounded, uppercase display font, 44px min height. Primary = red fill, white text. Secondary = white fill, ink text, 2px ink outline. Dark band secondary = ink fill, paper text.
- Cards: white, 20px radius, a 2px ink outline and a hard 4px offset shadow in ink (sticker look). Not on everything: menu rows are flat.
- Photo tiles: 6–10px white border, rotated −3° to 3°, slight hard shadow, used in the "Squad" and "Story" sections.
- Dividers: a **honey drip** edge (SVG, honey on paper or on red) between major sections. It's our signature instead of checkerboards or waves.
- Doodles: original, simple 2px-line SVGs drawn for this site: a honey dipper, a bee, an 18-inch pie, a slice with a drip, a street sign reading "HIGH ST", a door with an arrow. Red or ink on paper, paper on red. Decorative ones get `aria-hidden`.

## Global chrome
- **Header (sticky):** left: menu button (rounded-square outline, turns into an X). Centre: their logo (from `public/brand/`, a text wordmark in the display font until then). Right: `FIND US` (secondary pill) and `ORDER PICKUP` (red pill, shows a cart count). Transparent over the hero, then solid red with white logo and pills on scroll.
- **Menu overlay:** full screen, paper with texture, big display links: Order · Find us · Squad orders & catering · Our story · Honey Club. Hours, address and phone at the bottom. Focus trapped, Escape closes.
- **Mobile bottom bar** (≤768px, after the hero): status pill + `FIND US` + `ORDER`. Never covers content or the footer.
- **Footer:** dark ink band. Honey Club signup (one email field + red `JOIN` pill), hours table, address with "inside Eupouria", phone, Instagram/TikTok if provided, a quiet "Delivery on DoorDash" link, privacy link, "© 2026 Honey Boy Pizzeria". Concept mode adds "Concept by Cedric Piard-Jn Baptiste".
- A skip-to-content link on every page.

## Home, top to bottom
1. **Find-the-door hero** (`docs/find-us-video.md` has the full spec): full-screen walkthrough video, 45% ink overlay, step captions bottom-left ("1 · High St, look for Eupouria" ...), a step progress bar, `PAUSE VIDEO` and `REPLAY` bottom-right. On the first visit the video plays its route once with the headline small; then the headline ("NEW YORK SLICES. HOT HONEY. INSIDE EUPOURIA.") and the pills (`ORDER PICKUP`, `SHOW ME THE WAY`) rise in. The order pill is tappable from the first second. Status pill top-left under the header.
2. **Signature pies** (red band): the three whole pies from `content/menu.json` as sticker cards with price and `ADD`; the Honey Boy pie is the big one, with a honey drip doodle.
3. **Slice status strip**: "Slices are on" or "Slices are sold out tonight, whole pies still going", from content now and Square later.
4. **Squad Builder teaser**: "Feeding the whole floor?" + headcount stepper → recommended order → `ADD SQUAD ORDER`. Tilted photo tiles behind.
5. **Story teaser**: "Three brothers. One for Dad." with a photo and `OUR STORY` (only after the owners give the story; placeholder until then).
6. **Find us block**: the steps as a numbered list, a map, today's hours, `SHOW ME THE WAY`.
7. Footer with the Honey Club.

## Other pages
- `/order`: sticky category tabs (Slices · Whole pies · Party packs · Sides & dips), flat rows (name, description, price, `ADD` / sold out), cart drawer from the right (bottom sheet on mobile) with the **"Dip it?"** add-on row (ranch, whipped ricotta, marinara), pickup estimate, `CHECKOUT`. Closed state is explicit.
- `/find-us`: full walkthrough video (click to play, sound optional, captions track), the same numbered steps with a photo per landmark, map, hours, parking and transit tips, accessibility notes (steps, door weight, ramp), "Eupouria is a bar; pickup at the Honey Boy counter" note (confirm wording with owners).
- `/groups`: Squad Builder (full), group & catering request form, what groups it's for (Greek life, clubs, watch parties, office lunches, Eupouria events), lead time.
- `/story`: the brothers and their dad, photos, short timeline (opened Sept 16, 2026, and anything the owners add).
- `/order/confirmed`: order number, pickup time, "here's how to find the counter" with the walkthrough steps.

## Motion
Tokens in `lib/motion.ts` (house values): `ease.out [0.22,1,0.36,1]`, `ease.inOut [0.65,0,0.35,1]`, `dur.fast 0.18`, `dur.base 0.32`, `dur.slow 0.7`, `spring.ui { stiffness: 420, damping: 32 }`. Sticker cards lift 2px with a bigger offset shadow on hover; pills press to 0.97; the honey drip draws down once when it enters view; the hero headline rises in after the first route. Doodles may wobble 2° on hover. No parallax, no auto-rotating carousels, no confetti. Reduced motion = no autoplay video (poster + steps), opacity-only transitions.

## Images and video
`next/image` (AVIF/WebP), explicit sizes, hero poster `priority`, nothing else eager, CLS under 0.1. Alt text describes the food or the landmark. Video specs are in `docs/find-us-video.md`.

## Accessibility
WCAG AA contrast, visible focus ring (3px honey outline with ink inner ring on paper; white on red), labels on every field, errors next to the field, keyboard-operable cart and menu, status as text, captions for the full walkthrough.
