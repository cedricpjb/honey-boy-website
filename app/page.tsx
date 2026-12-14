import { pageMetadata, restaurant } from "@/lib/seo";
import { loadBusiness } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import { walkthrough } from "@/lib/video";
import { FindDoorHero } from "@/components/FindDoorHero";
import {
  Directions,
  Signatures,
  Squad,
  Story,
} from "@/components/home/sections";
import "./home.css";

const shop = loadBusiness();
export const metadata = pageMetadata(
  "/",
  `Pizza in ${shop.address.city}`,
  `${shop.tagline}. Find the counter, order pickup or plan a group order.`,
);

export default function Home() {
  const { gameDay, address, phone } = shop;
  return (
    <main id="main" tabIndex={-1} className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(restaurant).replace(/</g, "\\u003c"),
        }}
      />
      <FindDoorHero
        {...walkthrough()}
        venue={address.inside.split(" (")[0]}
        phone={phone}
        ordering={orderingEnabled}
        gameDay={gameDay.enabled ? gameDay.message : null}
      />
      <Signatures />
      <Squad />
      <Story />
      <Directions />
    </main>
  );
}
