import { DeliveryLink } from "./delivery-link";
import { formatTime } from "@/lib/format";
import Link from "next/link";
import { loadBusiness, loadHours } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import { isLive } from "@/lib/site-mode";
import { CartLink } from "./cart";
import { Header, MobileBar } from "./navigation";
import { HoneyClub } from "./pages/honey-club";
import { PillLink, StatusPill } from "./ui";

const business = loadBusiness();
const hours = loadHours();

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

export function Hours() {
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

export function SiteHeader() {
  return (
    <Header name={business.name}>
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
      <CartLink place="bar" />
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
            <HoneyClub />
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
          {doordash && (
            <DeliveryLink href={doordash}>Delivery on DoorDash</DeliveryLink>
          )}
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
