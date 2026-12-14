import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { loadBusiness } from "./content";
import { publicPages } from "./public-pages";

const business = loadBusiness();
const { address } = business;
const filmed = existsSync("public/video/find-us-poster-desktop.jpg");
const poster = filmed
  ? "/video/find-us-poster-desktop.jpg"
  : "/video/door-sketch.png";
const deploy = process.env.VERCEL_URL;
export const origin = new URL(
  new URL(
    process.env.SITE_URL ||
      (deploy ? `https://${deploy}` : "http://localhost:3000"),
  ).origin,
);

export function pageMetadata(
  path: (typeof publicPages)[number],
  title: string,
  description: string,
): Metadata {
  const name = `${title} · ${business.name}`;
  return {
    title: name,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: business.name,
      title: name,
      description,
      url: path,
      images: [
        {
          url: poster,
          alt: filmed
            ? `Entrance to ${address.inside}`
            : `Illustrated walk to ${business.name} inside ${address.inside}`,
        },
      ],
    },
  };
}

// No inferred hours, reviews, price ranges or third-party ratings.
export const restaurant = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: business.name,
  description: business.tagline,
  telephone: business.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: address.street,
    addressLocality: address.city,
    addressRegion: address.region,
    postalCode: address.postalCode,
    addressCountry: address.country,
  },
};
