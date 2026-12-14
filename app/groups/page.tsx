import { pageMetadata } from "@/lib/seo";
import { Bee, HighSt, HoneyDipper, Pie, Slice } from "@/components/doodles";
import { Builder } from "@/components/home/builder";
import { GroupRequestForm } from "@/components/pages/group-request-form";
import { Todo } from "@/components/pages/todo";
import { PillLink, StickerCard } from "@/components/ui";
import { loadBusiness, loadHours } from "@/lib/content";
import Link from "next/link";
import { isLive } from "@/lib/site-mode";
import { orderingEnabled } from "@/lib/ordering";
import "../home.css";
import "../pages.css";

const business = loadBusiness();

export const metadata = pageMetadata(
  "/groups",
  "Squad orders & catering",
  `Pick a headcount, build a pizza order and send a group or catering request to ${business.name}.`,
);

const groups = [
  ["Greek life", Pie],
  ["Clubs", Bee],
  ["Watch parties", Slice],
  ["Office lunches", HoneyDipper],
  ["Eupouria events", HighSt],
] as const;

export default function Groups() {
  return (
    <main id="main" tabIndex={-1} className="page home">
      <header data-hero className="page-head wrap">
        <h1>Squad orders &amp; catering</h1>
        <p>
          Count your people, check the math, then add the pies to your cart.
        </p>
        <PillLink variant="secondary" href="#request">
          Group request form
        </PillLink>
      </header>

      <section id="squad" aria-labelledby="builder-heading">
        <div className="wrap home-split">
          <h2 id="builder-heading">Squad Builder</h2>
          <Builder enabled={orderingEnabled} full />
        </div>
      </section>

      <section className="wrap audience" aria-labelledby="audience-heading">
        <h2 id="audience-heading">Who it’s for</h2>
        <ul className="cards">
          {groups.map(([name, Doodle]) => (
            <li key={name}>
              <StickerCard>
                <Doodle />
                <h3>{name}</h3>
              </StickerCard>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="request"
        className="wrap home-split group-request"
        aria-labelledby="request-heading"
      >
        <div>
          <h2 id="request-heading">Group &amp; catering requests</h2>
          <p>
            {isLive
              ? "Tell us what you’re planning. Pickup needs confirmation."
              : "Try the form with sample details only. This demo saves your request without sending it to the shop. Call for a real order."}{" "}
            <Link
              className="inline-flex min-h-11 items-center underline hover:decoration-2"
              href="/privacy"
            >
              How we use your details
            </Link>
          </p>
          <p>
            <a className="pill pill-secondary" href={`tel:${business.phone}`}>
              Call {business.phoneDisplay}
            </a>
          </p>
          <Todo text="TODO: how far ahead groups need to ask (owners to confirm)" />
        </div>
        <GroupRequestForm timeZone={loadHours().timeZone} />
      </section>
    </main>
  );
}
