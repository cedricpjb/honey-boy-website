# AGENTS.md: Honey Boy Pizzeria

An independent website concept by Cedric for Honey Boy Pizzeria: a family-owned New York–style slice shop that three brothers opened in September 2026 inside Eupouria, the self-serve beer bar at 1568 N. High St., Columbus, OH 43201 (South Campus Gateway). It is hard to find if you've never been. Read `docs/brief.md` (facts and features), `DESIGN.md` (look and motion) and `docs/find-us-video.md` before any work.

## What the site does (and nothing more)
A small, personal site for a new shop. Five jobs:
1. **Show people how to find the door**: the hero is Cedric's iPhone walkthrough from High Street to the counter.
2. **Take pickup orders on the site**: their real menu, a cart, and Square's hosted checkout, so orders land in their existing Square system.
3. **Make group orders easy**: the Squad Builder and the groups & catering form.
4. **Tell their story**: three brothers, a tribute to their dad (written with them).
5. **Build their own list**: the Honey Club signup.

Not in scope (don't build): reservations, gift cards, frozen shipping, multiple locations, a press page, an events calendar, a cookie banner, an accessibility overlay widget, accounts or logins for customers, delivery dispatch. Delivery = a link to their DoorDash page.

## Stack
Next.js (App Router) · TypeScript strict · Tailwind v4 · Motion (`motion/react`) · Square APIs (Checkout `CreatePaymentLink`, Orders, Catalog, webhooks), sandbox until launch · Supabase (Postgres, RLS on every table) for orders mirror, group requests and Honey Club · zod · Vitest · Playwright · Vercel. npm. Node 22.

## Commands
- dev `npm run dev` · build `npm run build` · e2e `npm run e2e`
- checks (all must pass before a PR): `npm run lint && npm run typecheck && npm run test && npm run build`
- content: `npm run content:check` · video: `npm run video:build -- <path-to-clip>`

## Who does what
- **Codex builds everything** (UI, frontend, backend, database, CI). Branches `codex/hb-<task>`.
- **Claude Opus 5.5 reviews** (see CLAUDE.md and `docs/workflow.md`). It pushes only when asked to "review and fix", with `review-fix:` commits on the PR's branch.
- **Cedric** (`cedric/hb-*`) owns business facts, the walkthrough video, photos, accounts and keys.
- BotFather (OpenBot) merges. Never merge your own PR. Never push to main. One task = one branch = one PR; draft PR early.

## Product rules (do not break)
- **Facts come from `content/` only** (menu, prices, hours, phone, address, links, find-us steps), each with `source` and `verifiedOn`. Never invent menu items, prices, reviews, ratings, quotes, awards or story details. Lines marked `confirm` stay out of anything customer-facing that states them as fact.
- **Prices are computed on the server.** The cart sends item ids and quantities only. `/api/checkout` looks up prices (content in sandbox, Square Catalog once connected), builds the Square order and returns the payment link. Never trust a client price or total.
- **No card data ever touches our code.** Payment happens on Square's hosted checkout. Pickup only.
- **Closed means closed.** When `lib/hours` says the shop is closed, checkout is disabled with the next opening time (scheduled pickup only if the owners turn it on in `content/business.json`).
- **Open/closed** uses America/New_York with Intl APIs and handles shifts past midnight.
- **Concept mode** (`NEXT_PUBLIC_SITE_MODE=concept`, the default until a launch is approved): a slim banner "Concept preview by Cedric Piard-Jn Baptiste, not the official Honey Boy Pizzeria site", `noindex` everywhere, Square **sandbox** only, deploys stay behind Vercel Deployment Protection. `live` only after Cedric approves a launch.
- **Photos, logo and video** come only from `public/brand/`, `public/photos/` and `public/video/` (Cedric confirms permission). No stock food photos, no AI food photos, no assets from other restaurants' sites. Blur any stranger's face in the walkthrough.
- **The reference site is a style reference only.** Never copy another restaurant's name, logo, wording, illustrations, photos or exact layouts.

## Security
Follow the checklist in `docs/operations.md` section 5 on every PR, and build the ordering pause switch it describes (`ordering.enabled` in content/business.json plus an env override).
- No secrets in code, tests, fixtures or logs. New env vars go in `.env.example` with a comment and no value.
- Square access token, Square webhook signature key and the Supabase service role key are server-only. Verify every Square webhook signature. Make checkout idempotent (idempotency key per cart).
- RLS ON for every table; no anon policies; writes go through route handlers. zod on all input, rate limits on every write endpoint, honeypot on public forms.
- Anything touching Square, Supabase, env files, CI or analytics is HIGH RISK: say so at the top of the PR.

## UI work
Read `DESIGN.md` first. Mobile at 390px comes first (people open this standing on High Street). Animate transform and opacity only; respect `prefers-reduced-motion`. Screenshots at 1440x900 and 390x844 in `docs/screens/` for every UI PR. Skills in `.agents/skills/`: ui-ux-pro-max, design-taste-frontend, web-design-guidelines (run its audit before "done"), motion, image-to-code, playwright-cli, vercel-react-best-practices.

## Before you open a PR
Run the checks (plus `content:check` when content changed), paste the summary lines in the PR, add screenshots for UI work, use the PR template, and do not merge.
