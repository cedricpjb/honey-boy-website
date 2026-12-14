# Pickup checkout in the Square sandbox

This build only creates sandbox links. A successful demo never charges a card or sends food to the kitchen. The cart stays on this site until Square returns a hosted checkout URL. Only Square collects payment and pickup contact details.

## Set up a demo

1. Use Node 22 and `npm ci`. Copy the variable names from `.env.example` to a private, ignored `.env.local`. Keep the site in concept mode and set `SQUARE_ENVIRONMENT=sandbox`.
2. Use the sandbox app's `SQUARE_ACCESS_TOKEN`, `SQUARE_APPLICATION_ID` and `SQUARE_LOCATION_ID`. The hosted flow needs the token and location at runtime. Keep the application ID for identifying the app in the Developer Console. The catalog seed needs catalog read and write access. Checkout and confirmation need order and payment read and write access as described in [CreatePaymentLink](https://developer.squareup.com/reference/square/checkout-api/create-payment-link).
3. Set `SITE_URL` to the canonical site origin, for example `http://localhost:3000` during development. On Vercel, the deployment URL is the fallback. Square needs the same browser origin on return for the cart to persist.
4. Apply [the migration](../supabase/migrations/20261213235000_sandbox_orders.sql) once in the demo Supabase project's SQL editor or through its migration runner. Check for an existing table before applying. Set `SUPABASE_URL` to the project's HTTPS origin and `SUPABASE_SERVICE_ROLE_KEY` on the server only. The client drops any extra path. Dashboard or migration credentials never belong in the app.
5. Run `npm run square:seed` twice. Each priced, available menu item has one fixed-price variation with the content ID as its SKU. The script searches all catalog pages, preserves existing IDs, updates names and direct prices in cents and skips unchanged items. It stops on ambiguous matches. Check the second run reports zero writes. Commit the sandbox variation map if it changed.
6. Start `npm run dev`. In an open shift, add an available item at `/order` and choose Checkout. Both the shop hours and the pause switch apply in the sandbox.

## Try a payment

Square's Sandbox Testing Panel offers **Next** and then **Test Payment**. Use it once. Preview Link only displays the buyer interface. Follow the panel's confirmation URL to check the receipt and cart. If a Square sandbox card form is offered, use the [published test Visa](https://developer.squareup.com/docs/devtools/sandbox/payments) `4111 1111 1111 1111`, CVV `111` and a future expiry. Never use a real card or enter card data on this site.

Compare the order number with Square Order Manager and the matching row in `public.orders`. A paid pickup may still be OPEN in Square until fulfillment. The payment should be COMPLETED and the mirror PAID. The receipt shows the estimated pickup in the shop's time zone. It only clears the saved cart that initiated that checkout.

## Request and retry behavior

- The drawer posts JSON such as `{"lines":[{"itemId":"house-ranch","qty":1}]}` with a random UUID in the `Idempotency-Key` header. Retry with the same UUID for the same cart. Different shoppers can order identical items. A changed checkout gets a new UUID.
- The route accepts 1 to 12 distinct lines and 1 to 20 units per line. Unknown items, unavailable items and malformed quantities fail validation. Only server-selected catalog variation IDs and quantities reach [Square order checkout](https://developer.squareup.com/docs/checkout-api/square-order-checkout). Client prices and totals are ignored. The fulfillment is ASAP pickup with the configured prep estimate.
- The response contains only `{ "url": "…" }`. The link is withheld if the mirror write fails. Duplicate inserts leave the original status intact. The line summary stores content IDs and quantities only.
- The redirect to `/order/confirmed?checkout=<uuid>` identifies the mirror row. A redirect alone never proves payment. If notification delivery is late, the server checks the Square order, amount due and associated payment before confirming. A missing or pending order leaves the cart alone.
- Limits apply per server instance per minute, with 12 attempts for checkout and 180 for notifications. Vercel supplies the source IP. Use shared or edge enforcement before scaling.

## Signed updates

Use a stable HTTPS endpoint accessible to Square at `SITE_URL/api/square/webhook`. Keep concept deployment protection enabled. A localhost server cannot receive Square deliveries directly. Subscribe to `payment.created`, `payment.updated` and `order.updated` in the sandbox Developer Console. Store the subscription's `SQUARE_WEBHOOK_SIGNATURE_KEY` on the server. Keep the registered URL identical, including scheme, host, path and trailing slash convention.

Following [Square's signature instructions](https://developer.squareup.com/docs/webhooks/step3validate), the handler authenticates the exact URL and raw body before parsing. Unsigned or invalid deliveries return 403. A missing signing key or database failure returns 503 for retry. Status changes target existing Square IDs and guard against duplicates and late OPEN events. Confirm a 2xx delivery in the Developer Console and inspect the row before opening the receipt to test webhook delivery independently.

## Going live later

Keep ordering paused with `ORDERING_ENABLED=false` until the owners and Cedric approve the launch in [operations](operations.md). The live switch needs a separate reviewed change. Map approved menu IDs to the owners' real variations, add a production SDK environment and checkout host allowlist, replace the sandbox labels and confirm hours, prices, taxes and preparation times. Never run this seed on their catalog.

Use a separate owner-controlled Supabase project with the migration, RLS and no public policies. Use the owners' production Square app, least-privilege credentials, location and production webhook subscription on the final HTTPS domain. Require both `NEXT_PUBLIC_SITE_MODE=live` and `SQUARE_ENVIRONMENT=production` for production. Verify payment and order delivery on their device with an authorized small purchase and refund before reopening ordering. Keep the pause switch available.
