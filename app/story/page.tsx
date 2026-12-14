import { pageMetadata } from "@/lib/seo";
import { Bee, HoneyDipper } from "@/components/doodles";
import { Eyebrow, PhotoTile } from "@/components/ui";
import { loadBusiness } from "@/lib/content";
import "../pages.css";

const business = loadBusiness();

export const metadata = pageMetadata(
  "/story",
  "Our story",
  `Meet the brothers behind ${business.name} and see where the shop opened in ${business.address.city}.`,
);

const opened = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(`${business.opened}T00:00:00Z`));

export default function Story() {
  return (
    <main id="main" tabIndex={-1} className="page">
      <header data-hero className="page-head wrap">
        <h1>Our story</h1>
        <p>
          <span translate="no">{business.name}</span> opened{" "}
          <time dateTime={business.opened}>{opened}</time>, inside{" "}
          {business.address.inside}.
        </p>
      </header>

      <section className="wrap story" aria-labelledby="words-heading">
        <div className="placeholder words">
          <Eyebrow>Placeholder</Eyebrow>
          <h2 id="words-heading">In the brothers’ words</h2>
          <p>
            The Adkins brothers’ story goes here, written with them. Nothing has
            been written yet.
          </p>
        </div>
        <div className="story-photos">
          <PhotoTile className="placeholder">
            <Bee />
            <Eyebrow>Family photo placeholder</Eyebrow>
          </PhotoTile>
          <PhotoTile className="placeholder" tilt="right">
            <HoneyDipper />
            <Eyebrow>Shop photo placeholder</Eyebrow>
          </PhotoTile>
        </div>
      </section>

      <section className="wrap timeline" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">Timeline</h2>
        <ol>
          <li className="sticker">
            <time className="display" dateTime={business.opened}>
              {opened}
            </time>
            <p>Opened inside {business.address.inside}.</p>
          </li>
          <li className="placeholder">
            <Eyebrow>Placeholder for more moments from the owners</Eyebrow>
          </li>
        </ol>
      </section>
    </main>
  );
}
