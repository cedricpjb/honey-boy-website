import { loadBusiness } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import { Slice } from "@/components/doodles";
import { PillLink } from "@/components/ui";

export default function Home() {
  const business = loadBusiness();
  return (
    <main
      id="main"
      tabIndex={-1}
      data-hero
      className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-12 text-center"
    >
      {business.gameDay.enabled && (
        <PillLink variant="ink" href="/groups">
          {business.gameDay.message}
        </PillLink>
      )}
      <Slice />
      <h1
        translate="no"
        className="max-w-[10ch] text-[clamp(3rem,11vw,9rem)] text-(--red)"
      >
        {business.name}
      </h1>
      <p>{business.tagline}</p>
      <PillLink href="/find-us" variant="secondary">
        Find us
      </PillLink>
      {!orderingEnabled && (
        <p>Online ordering is paused. Please order at the counter.</p>
      )}
    </main>
  );
}
