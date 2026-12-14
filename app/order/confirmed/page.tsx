import { Door } from "@/components/doodles";
import { Eyebrow, PillLink, StickerCard } from "@/components/ui";
import { loadBusiness, loadFindUs, loadHours } from "@/lib/content";
import { confirmation } from "@/lib/square/confirmation";
import { ClearCart } from "./clear-cart";
import "./receipt.css";

const business = loadBusiness();
const route = loadFindUs();
const pickup = new Intl.DateTimeFormat("en-US", {
  timeZone: loadHours().timeZone,
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export const metadata = {
  title: `Pickup details · ${business.name}`,
  description: "Check your pickup confirmation and directions to the counter.",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function Confirmed({
  searchParams,
}: PageProps<"/order/confirmed">) {
  const { checkout } = await searchParams;
  const result = await confirmation(checkout).catch(() => ({
    kind: "unavailable" as const,
  }));
  if (result?.kind !== "paid") {
    const retry = result?.kind === "pending" || result?.kind === "unavailable";
    return (
      <main id="main" tabIndex={-1} data-hero className="wrap preview">
        <Eyebrow>Square sandbox</Eyebrow>
        <h1>
          {retry
            ? "Checking payment"
            : result
              ? "Order canceled"
              : "Order not found"}
        </h1>
        <p>
          {retry
            ? "We can’t confirm payment yet. Check again in a moment before placing another order."
            : "Your cart hasn’t changed."}
        </p>
        {retry && (
          <a
            className="pill pill-primary"
            href={`/order/confirmed?checkout=${checkout}`}
          >
            Check again
          </a>
        )}
        <PillLink href="/order" variant="secondary">
          Back to menu
        </PillLink>
      </main>
    );
  }

  return (
    <main id="main" tabIndex={-1} data-hero className="wrap receipt">
      <ClearCart id={result.checkoutId} />
      <section aria-labelledby="confirmation">
        <Eyebrow>Square sandbox · Test payment</Eyebrow>
        <h1 id="confirmation">Order confirmed</h1>
        <p>This is a demo. No charge was made and no food will be prepared.</p>
        <StickerCard className="ticket">
          <dl>
            <dt>Estimated pickup</dt>
            <dd>
              <time dateTime={result.pickupAt}>
                {pickup.format(new Date(result.pickupAt))}
              </time>
            </dd>
            <dt>Order number</dt>
            <dd className="numeric">{result.orderId}</dd>
          </dl>
        </StickerCard>
      </section>
      <section aria-labelledby="counter" className="directions">
        <Door />
        <h2 id="counter">Find the counter</h2>
        <p>
          {business.address.street} · {business.address.inside}
        </p>
        {route.confirm && (
          <p className="route-note">
            Preview directions · Awaiting shop confirmation
          </p>
        )}
        <ol>
          {route.steps.map((step) => (
            <li key={step.n}>
              <span aria-hidden="true">{step.n}</span>
              {step.label}
            </li>
          ))}
        </ol>
        <PillLink href="/find-us" variant="secondary">
          Find us
        </PillLink>
      </section>
    </main>
  );
}
