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

export default function Home() {
  const { gameDay, address, phone } = loadBusiness();
  return (
    <main id="main" tabIndex={-1} className="home">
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
