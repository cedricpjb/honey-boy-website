import { loadBusiness, type Menu } from "@/lib/content";
import { slicesAvailable } from "@/lib/order-tabs";

const { phone, phoneDisplay } = loadBusiness();

/** Explains an unbuyable Slices tab. Renders nothing once a slice can be sold. */
export function SlicesNote({ menu }: { menu: Menu }) {
  if (slicesAvailable(menu)) return null;
  return (
    <p className="slices-note">
      Slices are cut fresh and they sell out. Call to hear what’s left tonight:{" "}
      <a href={`tel:${phone}`}>{phoneDisplay}</a>
    </p>
  );
}
