import Image from "next/image";
import {
  loadBusiness,
  loadFindUs,
  loadMenu,
  type MenuItem,
} from "@/lib/content";
import { available } from "@/lib/cart";
import { orderingEnabled } from "@/lib/ordering";
import { Bee, HoneyDipper, Pie, Slice } from "../doodles";
import {
  Eyebrow,
  HoneyDrip,
  PhotoTile,
  PillLink,
  PriceTag,
  StickerCard,
} from "../ui";
import { AddToCart } from "../cart";
import { Builder } from "./builder";
import { Today } from "./today";

const business = loadBusiness();
const { categories } = loadMenu();
const pies = categories.find((c) => c.id === "whole-pies")?.items ?? [];
const slices = categories.find((c) => c.id === "slices")?.items ?? [];

function SignaturePie({ item }: { item: MenuItem }) {
  const featured = item.id === "whole-honey-boy";
  return (
    <StickerCard className={featured ? "pie-card featured" : "pie-card"}>
      {item.photo ? (
        <Image
          className="pie-photo"
          src={item.photo.path}
          alt={item.photo.alt}
          width={1200}
          height={900}
          sizes="(min-width: 960px) 30vw, (min-width: 640px) 45vw, 90vw"
        />
      ) : (
        <div className="photo-slot paper" aria-hidden="true">
          {featured ? (
            <>
              <HoneyDrip />
              <HoneyDipper />
            </>
          ) : item.id === "whole-og-pepperoni" ? (
            <Pie />
          ) : (
            <Slice />
          )}
          <Eyebrow>Pie photo placeholder</Eyebrow>
        </div>
      )}
      <h3>{item.name}</h3>
      {!item.confirm && item.description && <p>{item.description}</p>}
      <div className="pie-actions">
        {item.price !== null && (
          <PriceTag price={item.price} priceFrom={item.priceFrom} />
        )}
        {!available(item) ? (
          <strong>Sold out</strong>
        ) : (
          orderingEnabled && (
            <AddToCart lines={[{ itemId: item.id, qty: 1 }]} name={item.name} />
          )
        )}
      </div>
    </StickerCard>
  );
}

export function Signatures() {
  // While any slice is unconfirmed, "sold out" would be a guess, not a fact.
  const status = slices.some((item) => item.confirm)
    ? "Tonight’s slices: ask what’s left"
    : slices.some(available)
      ? "Slices are on"
      : pies.some(available)
        ? "Slices are sold out tonight, whole pies still going"
        : "Slices and whole pies are sold out tonight";
  return (
    <>
      <section className="signatures on-red" aria-labelledby="pies-heading">
        <HoneyDrip />
        <div className="wrap">
          <h2 id="pies-heading">Signature pies</h2>
          {!orderingEnabled && <p>Online ordering is paused.</p>}
          <div className="pie-grid">
            {pies
              .filter((item) => item.signature)
              .map((item) => (
                <SignaturePie key={item.id} item={item} />
              ))}
          </div>
        </div>
      </section>
      <div className="slice-strip">
        <div className="wrap">
          <Slice />
          <div>
            <p className="display">{status}</p>
            {!slices.some(available) && (
              <a href={`tel:${business.phone}`}>Call {business.phoneDisplay}</a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export function Squad() {
  return (
    <section id="squad" aria-labelledby="squad-heading">
      <div className="wrap home-split">
        <div>
          <Eyebrow>Squad Builder</Eyebrow>
          <h2 id="squad-heading">Feeding the whole floor?</h2>
          <div className="squad-tiles" aria-hidden="true">
            <PhotoTile className="photo-slot">
              <Pie />
              <Eyebrow>Pie photo placeholder</Eyebrow>
            </PhotoTile>
            <PhotoTile className="photo-slot" tilt="right">
              <Slice />
              <Eyebrow>Slice photo placeholder</Eyebrow>
            </PhotoTile>
          </div>
        </div>
        <Builder enabled={orderingEnabled} />
      </div>
    </section>
  );
}

export function Story() {
  return (
    <section className="wrap home-split home-story">
      <PhotoTile className="photo-slot" aria-hidden="true">
        <Bee />
        <Eyebrow>Family photo placeholder</Eyebrow>
      </PhotoTile>
      <div>
        <h2>Our story</h2>
        <p>The Adkins brothers&apos; story goes here, written with them</p>
      </div>
    </section>
  );
}

export function Directions() {
  const { street, city, region, postalCode, inside } = business.address;
  const address = `${street}, ${city}, ${region} ${postalCode}`;
  const route = loadFindUs();
  return (
    <section
      className="wrap home-split directions"
      aria-labelledby="directions-heading"
    >
      <div>
        <h2 id="directions-heading">Find us</h2>
        <address>
          <strong>Inside {inside}</strong>
          <br />
          {address}
        </address>
        {route.confirm && <Eyebrow>Placeholder directions</Eyebrow>}
        <ol>
          {route.steps.map((step) => (
            <li key={step.n}>
              <span className="display">{step.n}</span>
              {step.label}
            </li>
          ))}
        </ol>
        <PillLink href="/find-us">Show me the way</PillLink>
      </div>
      <div className="location">
        <iframe
          title={`Map of ${business.name} at ${address}`}
          loading="lazy"
          src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
        />
        <div className="location-hours">
          <Today />
          <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>
        </div>
      </div>
    </section>
  );
}
