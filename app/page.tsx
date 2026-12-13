import { loadBusiness } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import { walkthrough } from "@/lib/video";
import { FindDoorHero } from "@/components/FindDoorHero";

export default function Home() {
  const business = loadBusiness();
  return (
    <main
      id="main"
      tabIndex={-1}
      data-hero
      className="home flex flex-1 flex-col"
    >
      <FindDoorHero
        {...walkthrough()}
        venue={business.address.inside.split(" (")[0]}
        phone={business.phone}
        ordering={orderingEnabled}
        gameDay={business.gameDay.enabled ? business.gameDay.message : null}
      />
    </main>
  );
}
