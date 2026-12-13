import Link from "next/link";
import business from "@/content/business.json";
import hours from "@/content/hours.json";
import { orderingEnabled } from "@/lib/ordering";
import { isLive } from "@/lib/site-mode";
import { Header, MobileBar } from "./navigation";
import { Input, Pill, PillLink, StatusPill } from "./ui";

function Address() {
  const { street, inside, city, region, postalCode } = business.address;
  return (
    <address>
      {street}
      <br />
      {city}, {region} {postalCode}
      <br />
      Inside {inside}
      <br />
      <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>
    </address>
  );
}

function formatTime(hhmm: string) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: minutes ? "2-digit" : undefined,
  }).format(Date.UTC(2026, 0, 1, hours, minutes));
}

function Hours() {
  return (
    <table className="hours">
      <caption className="display">Hours</caption>
      <tbody>
        {hours.confirm ? (
          <tr>
            <td>Call to confirm hours</td>
          </tr>
        ) : (
          Object.entries(hours.weekly).map(([day, shifts]) => (
            <tr key={day}>
              <th scope="row">{day}</th>
              <td>
                {shifts.length
                  ? shifts.map(({ start, end }) => (
                      <div key={start}>
                        <time dateTime={start}>{formatTime(start)}</time> –{" "}
                        <time dateTime={end}>{formatTime(end)}</time>
                      </div>
                    ))
                  : "Closed"}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export function SiteHeader({ cartCount = 0 }: { cartCount?: number }) {
  return (
    <Header cartCount={cartCount} name={business.name}>
      <div className="contact">
        <Hours />
        <Address />
      </div>
    </Header>
  );
}

export function BottomBar() {
  return (
    <MobileBar>
      {orderingEnabled ? (
        <a href={`tel:${business.phone}`}>
          <StatusPill status="unknown" />
        </a>
      ) : (
        <StatusPill status="paused" />
      )}
      <PillLink variant="secondary" href="/find-us">
        Find us
      </PillLink>
      <PillLink href="/order">Order</PillLink>
    </MobileBar>
  );
}

export function Footer() {
  const { instagram, tiktok, doordash } = business.links;
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <section id="honey-club" tabIndex={-1}>
            <h2>Honey Club</h2>
            <div className="club-field">
              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                disabled
                placeholder="you@example.com…"
                spellCheck={false}
                aria-describedby="club-note"
              />
              <Pill disabled>Join</Pill>
            </div>
            <p id="club-note">Signups are coming soon.</p>
          </section>
          <Hours />
          <section>
            <h2>Find us</h2>
            <Address />
          </section>
        </div>
        <div className="footer-links">
          <span>
            © 2026 <span translate="no">{business.name}</span>
          </span>
          {!isLive && <span>Concept by Cedric Piard-Jn Baptiste</span>}
          {instagram && <a href={instagram}>Instagram</a>}
          {tiktok && <a href={tiktok}>TikTok</a>}
          {doordash && <a href={doordash}>Delivery on DoorDash</a>}
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
