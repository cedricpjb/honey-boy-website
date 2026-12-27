# Honey Boy website concept

A website concept for a new pizza counter that is hard to find: it sits inside a bar, with no door of its own on the street. The site shows you the way in, helps you order for a group, and takes you through a secure test checkout.

> **This is an independent concept, not the shop's official site.** The shop did not commission it, and I built it without their involvement. Checkout runs in Square's sandbox, so no card is ever charged and no order reaches a kitchen.

**Live preview: [honey-boy-pizzeria.vercel.app](https://honey-boy-pizzeria.vercel.app)**

![Home page: the walkthrough video plays behind the headline, with step-by-step directions and a pause button](docs/screens/media-home-hero-1440x900.png)

## The problem

Honey Boy Pizzeria is a counter inside Eupouria, a self-serve beer bar near Ohio State. A first-time customer on High Street sees the bar, not the pizza. A normal menu page doesn't fix that, so the way in became the main feature.

## What it does

**Shows you the door.** The home page opens with a video I filmed walking from High Street to the counter, with captions that follow each step. It never blocks the page: the order button works right away, and people who turn off motion or save data get a still image and written steps. [Watch the full walkthrough](public/video/find-us-full.mp4).

**Does the group math.** Enter how many people are coming and how many slices each will eat. The calculator turns that into whole pies and dips, shows its working, and adds everything to the cart in one tap. Eight people at three slices each is 24 slices, so it suggests three pies.

**Takes a pickup order.** The menu, cart and "Dip it?" extras lead to Square's hosted payment page. If the shop is closed, checkout is off and the site shows the next opening time.

|                                                                                          |                                                                                                        |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ![Signature pies with prices and add buttons](docs/screens/media-home-pies-1440x900.png) | ![Cart drawer with extras, subtotal and checkout button](docs/screens/cart-drawer-open-1440x900.png)   |
| ![Group order page with the headcount calculator](docs/screens/groups-1440x900.png)      | ![Sandbox order confirmation with directions to the counter](docs/screens/checkout-1440x900-light.png) |

## How checkout stays safe

- **The server sets the prices.** The browser sends only item IDs and quantities. Any price or total from the browser is ignored. ([`checkout/route.ts`](app/api/checkout/route.ts))
- **Card details never touch this code.** Payment happens on Square's own page.
- **Retries don't create a second order.** Each checkout carries a unique key, so a double click or a dropped connection gets the same order back.
- **Payment updates are verified.** Square signs each message, and the server checks that signature before reading it. ([`webhook/route.ts`](app/api/square/webhook/route.ts))
- **A redirect is not proof of payment.** The confirmation page checks with Square first, and late or repeated messages can't undo a paid order. ([`orders.ts`](lib/square/orders.ts))
- **The rules hold on the server.** Closed hours, sold-out items, quantity limits and rate limits are all checked there, not just hidden in the page.

The setup and test-payment steps are in [docs/square.md](docs/square.md).

## Quality checks

Lighthouse scores on December 13, 2026, for a local production build with simulated mobile speed:

| Pages               | Performance | Accessibility | Best practices | SEO      |
| ------------------- | ----------- | ------------- | -------------- | -------- |
| All 10 pages tested | 100         | 100           | 100            | 63 to 66 |

The SEO score is low on purpose: a concept should not compete with the real shop in search, so every page tells search engines to stay away. This run was made the day before the real video was added. The [full audit](docs/preview-audit.md) lists every page.

There are 213 unit tests covering checkout, payment messages, opening hours past midnight, the group calculator and the database rules, plus browser tests for the main flows. CI runs lint, type checks, unit tests and a production build on every pull request.

## Run it

You need Node 22. No accounts or keys are needed to browse the site.

```bash
npm ci
npm run dev        # http://localhost:3000
```

Checkout and the forms need test keys, listed in [.env.example](.env.example). The project stays in concept mode, with the preview banner and Square's sandbox, unless it is deliberately built as live.

```bash
npm run lint && npm run typecheck && npm run test && npm run build
npm run e2e        # browser tests; run `npx playwright install chromium` once first
```

## Built with

Next.js 16, React 19, strict TypeScript, Tailwind CSS 4, Motion, Square APIs, Supabase, zod, Vitest and Playwright. The project is AI-assisted: OpenAI Codex wrote most of the code and Claude Code reviewed it, following the rules in [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md). I set the direction, filmed the walkthrough and approved the work.

More detail: [design system](DESIGN.md), [forms and data](docs/forms.md), [visit counts](docs/analytics.md) and [how the walkthrough video works](docs/find-us-video.md).

## Known limits

- Some details, such as the hours, directions and slices per pie, are marked as unconfirmed because the shop has not checked them.
- Rate limits are kept per server, which is fine for a demo but would need shared storage for real traffic.
- The story page is a placeholder. That story belongs to the owners to tell.

## License

Copyright (c) 2026 Cedric Piard-Jn Baptiste. All rights reserved. The shop's name and branding belong to the shop. See [LICENSE](LICENSE).
