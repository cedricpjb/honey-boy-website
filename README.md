# Honey Boy Pizzeria

Cedric Piard-Jn Baptiste’s concept for a Columbus slice shop. This foundation renders the name from [business content](content/business.json) with Next.js App Router, strict TypeScript and Tailwind CSS v4. Ordering and payments are not connected.

## Run locally

Use Node 22 and npm. Run `npm ci`, then `npm run dev` and open [localhost:3000](http://localhost:3000). No credentials are needed. See [setup](docs/SETUP.md) for accounts and [workflow](docs/workflow.md) for branches, reviews and merges.

Concept mode is the default. Keep Vercel Deployment Protection enabled. The preview shows a disclaimer, blocks indexing and forces Square sandbox. Only an approved `NEXT_PUBLIC_SITE_MODE=live` build can use `SQUARE_ENVIRONMENT=production`. Missing or invalid settings keep Square in sandbox. Rebuild after changing site mode.

For local settings, copy [.env.example](.env.example) to `.env.local`. Keep secrets server-side. Set `ORDERING_ENABLED=false` to pause ordering regardless of the content setting.

## Commands

| Command                                 | Purpose                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run dev`                           | Start Next.js in development                                                                             |
| `npm run build`                         | Build for production                                                                                     |
| `npm run start`                         | Serve the production build                                                                               |
| `npm run lint`                          | Check with ESLint                                                                                        |
| `npm run typecheck`                     | Generate route types and run TypeScript                                                                  |
| `npm run test`                          | Run Vitest once                                                                                          |
| `npm run e2e`                           | Run the Playwright smoke test on port 3100. Install Chromium once with `npx playwright install chromium` |
| `npm run format`                        | Format project code with Prettier                                                                        |
| `npm run content:check`                 | Validate content and list outstanding confirmations and walkthrough notes. Also runs before builds       |
| `npm run video:build -- <path-to-clip>` | Stub until 7.4. Produces no files                                                                        |

Before a PR, run `npm run lint && npm run typecheck && npm run test && npm run build`. CI runs the same checks on pull requests and pushes to main. Only failed jobs attempt to upload a Vitest report. Reports expire after one day, and upload errors do not affect the job result.

## Content and hours

Use the typed loaders in [lib/content](lib/content/index.ts). Each file requires a nonblank source and a verification date. The walkthrough and squad estimates allow a null date while verification is pending. The validator reports each `confirm` entry and `TODO(Cedric)` note with its field path.

In [hours.json](content/hours.json), each exception has a local `date` in `YYYY-MM-DD` format and a `shifts` array with the same shape as a weekday. An empty array cancels shifts starting on that date. A shift that started the previous day still runs to its scheduled end. New York opening times are inclusive and closing times are exclusive. A skipped time takes effect at the spring clock change, and a repeated time uses its first occurrence.
