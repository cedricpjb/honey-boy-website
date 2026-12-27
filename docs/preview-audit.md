# Preview audit

December 13, 2026 · Local production build in concept mode. Lighthouse 13.8.0, default simulated mobile throttling, one navigation per route. Performance target 90. LCP measures when the largest visible element appears. CLS measures layout shifts.

This run was made before the real walkthrough video was added on December 14, 2026.

| Route | Performance | Accessibility | Best practices | SEO | LCP | CLS | Screens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| / | 100 | 100 | 100 | 66 | 1.1 s | 0.000 | [Phone](screens/710/home-390x844-light.png) · [Desktop](screens/710/home-1440x900-light.png) |
| /order | 100 | 100 | 100 | 66 | 0.9 s | 0.035 | [Phone](screens/710/order-390x844-light.png) · [Desktop](screens/710/order-1440x900-light.png) |
| /find-us | 100 | 100 | 100 | 66 | 1.1 s | 0.000 | [Phone](screens/710/find-us-390x844-light.png) · [Desktop](screens/710/find-us-1440x900-light.png) |
| /groups | 100 | 100 | 100 | 66 | 1.1 s | 0.000 | [Phone](screens/710/groups-390x844-light.png) · [Desktop](screens/710/groups-1440x900-light.png) |
| /story | 100 | 100 | 100 | 66 | 0.9 s | 0.000 | [Phone](screens/710/story-390x844-light.png) · [Desktop](screens/710/story-1440x900-light.png) |
| /privacy | 100 | 100 | 100 | 66 | 0.9 s | 0.000 | [Phone](screens/710/privacy-390x844-light.png) · [Desktop](screens/710/privacy-1440x900-light.png) |
| /admin/requests | 100 | 100 | 100 | 63 | 0.9 s | 0.000 | [Phone](screens/710/admin-requests-390x844-light.png) · [Desktop](screens/710/admin-requests-1440x900-light.png) |
| /unsubscribe | 100 | 100 | 100 | 63 | 0.9 s | 0.000 | [Phone](screens/710/unsubscribe-390x844-light.png) · [Desktop](screens/710/unsubscribe-1440x900-light.png) |
| /order/confirmed | 100 | 100 | 100 | 63 | 0.9 s | 0.000 | [Phone](screens/710/order-confirmed-390x844-light.png) · [Desktop](screens/710/order-confirmed-1440x900-light.png) |
| /styleguide | 100 | 100 | 100 | 63 | 0.9 s | 0.000 | [Phone](screens/710/styleguide-390x844-light.png) · [Desktop](screens/710/styleguide-1440x900-light.png) |

The only failed SEO check was crawlability. The concept build intentionally serves `Disallow: /`, `noindex` and `nofollow`. Only six public routes appear in the sitemap. Never make receipts, unsubscribe links, the demo viewer or the styleguide indexable.

[All 40 screenshots](screens/710) cover 390×844 and 1440×900 under both system color preferences. The site uses the same brand palette in both. The viewer is locked, confirmation has no checkout ID, and unsubscribe has no token. No private data was used. The home page uses the illustrated walkthrough. Repeat this audit after filming and on the protected deployment with Web Analytics enabled.

## Web Interface Guidelines

Reviewed all routes against [Vercel’s guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md). Fixed findings and shared regressions below.

- `app/layout.tsx:62` · Named landmark for the preview notice.
- `components/FindDoorHero/index.tsx:100` · Skip moves keyboard focus to the new headline before the next action.
- `components/navigation.tsx:127` · Mobile bar visibility follows the current route.
- `components/chrome.css:286` · Additional scrolling clearance for keyboard targets.
- `app/order/confirmed/page.tsx:37` · Header clearance and mobile bar boundary for receipt states.
- `app/order.css:18` · Stronger phone link hover feedback.
- `app/groups/page.tsx:76` · Full 44px privacy link target.
- `app/globals.css:112` · Focus ring stays visible on date and time subfields.
- `components/ui.css:146` · Highlight the label of a focused field.
- `app/styleguide/page.tsx:11` · Avoid preloading alternate display fonts.
- `instrumentation-client.ts:5` · Skip the validator’s dynamic-code probe under the existing script policy.

At 390px, checked keyboard traversal, touch targets including clickable labels, single H1, skip links, reduced motion, contrast, sticky boundaries and footer access. No axe findings across all ten initial page states for WCAG 2 A/AA, 2.1 AA and best practices. The checks do not assess a future video’s captions, the contents of an external map or Square’s hosted checkout.
