import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { existsSync } from "node:fs";
import { Hours } from "@/components/chrome";
import { Door } from "@/components/doodles";
import { Todo } from "@/components/pages/todo";
import { Eyebrow, StickerCard } from "@/components/ui";
import { loadBusiness, loadFindUs } from "@/lib/content";
import { isLive } from "@/lib/site-mode";
import "../home.css";
import "../pages.css";

const business = loadBusiness();

// Extra things to spot along the way, beside the step whose text mentions them.
const sightings: Record<number, { src: string; alt: string }> = {
  2: {
    src: "/photos/find-us/chalkboard.jpg",
    alt: "Honey Boy chalkboard sign reading “Order inside Eupouria”",
  },
  4: {
    src: "/photos/find-us/qr-sign.jpg",
    alt: "Honey Boy sign reading “NYC style slices, order here or inside” with a QR code",
  },
};

export const metadata = pageMetadata(
  "/find-us",
  "Find us",
  `Find the counter inside ${business.address.inside} at ${business.address.street}, ${business.address.city}. Get directions and check hours.`,
);

export default function FindUs() {
  const route = loadFindUs();
  const { street, city, region, postalCode, inside } = business.address;
  const address = `${street}, ${city}, ${region} ${postalCode}`;
  const query = encodeURIComponent(address);
  const ask = `Call ${business.phoneDisplay} and ask.`;

  return (
    <main id="main" tabIndex={-1} className="page">
      <header data-hero className="page-head wrap">
        <h1>Find us</h1>
        <p>{route.summary}</p>
      </header>

      <section className="wrap walk" aria-labelledby="walk-heading">
        <div className="walk-head">
          <h2 id="walk-heading">Walk this way</h2>
          {route.confirm && <Eyebrow>Placeholder directions</Eyebrow>}
        </div>
        {existsSync("public/video/find-us-full.mp4") ? (
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/video/find-us-poster.jpg"
            className="walk-video"
            width="720"
            height="1280"
            aria-label="Walk to the Honey Boy counter"
          >
            <source src="/video/find-us-full.mp4" type="video/mp4" />
            <track
              default
              kind="captions"
              srcLang="en"
              label="English"
              src="/video/find-us.vtt"
            />
          </video>
        ) : (
          <div className="walk-video placeholder">
            <Door />
            <Eyebrow>Walkthrough video placeholder</Eyebrow>
            <p>Not filmed yet. Follow the numbered steps for now.</p>
          </div>
        )}
        <ol className="steps">
          {route.steps.map(({ n, label, detail, photo }) => (
            <li key={n} className="sticker">
              {photo ? (
                <Image
                  src={photo}
                  alt={`Landmark for step ${n}: ${label}`}
                  width={900}
                  height={1200}
                  sizes="(min-width: 640px) 320px, 90vw"
                />
              ) : (
                <div className="placeholder">
                  <Eyebrow>Landmark photo {n} placeholder</Eyebrow>
                </div>
              )}
              <h3>
                <span className="step-number">{n}</span>
                {label}
              </h3>
              <Todo text={detail} />
              {sightings[n] && (
                <figure className="sighting">
                  <Image
                    src={sightings[n].src}
                    alt={sightings[n].alt}
                    width={96}
                    height={128}
                  />
                  <figcaption>
                    <Eyebrow>You’ll see this</Eyebrow>
                  </figcaption>
                </figure>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section
        className="wrap home-split directions"
        aria-labelledby="map-heading"
      >
        <div>
          <h2 id="map-heading">Map &amp; hours</h2>
          <address>
            <strong>Inside {inside}</strong>
            <br />
            {address}
            <br />
            <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>
          </address>
          <Hours />
          <p>
            <a
              className="pill pill-primary"
              href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
            >
              Get directions
            </a>
          </p>
        </div>
        <div className="location">
          <iframe
            title={`Map of ${business.name} at ${address}`}
            loading="lazy"
            src={`https://www.google.com/maps?q=${query}&output=embed`}
          />
        </div>
      </section>

      <section className="wrap notes" aria-labelledby="notes-heading">
        <h2 id="notes-heading">Before you come</h2>
        <div className="cards">
          {[
            ["Parking", route.parking],
            ["Transit", route.transit],
            ["Accessibility", route.accessibility],
          ].map(([title, text]) => (
            <StickerCard key={title}>
              <h3>{title}</h3>
              <Todo text={text} fallback={ask} />
            </StickerCard>
          ))}
        </div>
        {!isLive && (
          <Todo text="TODO: owners to confirm the wording “Eupouria is a bar; pickup at the Honey Boy counter.”" />
        )}
      </section>
    </main>
  );
}
