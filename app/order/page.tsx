import { pageMetadata } from "@/lib/seo";
import { AddToCart } from "@/components/cart";
import { OrderTabs } from "@/components/order-tabs";
import { ShopStatus } from "@/components/shop-status";
import { MenuRow } from "@/components/ui";
import { available } from "@/lib/cart";
import { loadBusiness, loadMenu } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import "../order.css";

const business = loadBusiness();
const { categories } = loadMenu();

const tabs = [
  { id: "slices", label: "Slices", from: ["slices"] },
  { id: "whole-pies", label: "Whole pies", from: ["whole-pies"] },
  { id: "party-packs", label: "Party packs", from: ["party-packs"] },
  { id: "sides", label: "Sides & dips", from: ["sides", "extras"] },
];

export const metadata = pageMetadata(
  "/order",
  "Order pickup",
  `Browse the menu, choose pies and dips, and order pickup inside ${business.address.inside}.`,
);

export default function Order() {
  return (
    <main id="main" tabIndex={-1} className="order-page">
      <div className="wrap order-head">
        <h1>Order pickup</h1>
        <p>Pickup at the counter inside {business.address.inside}.</p>
        <a href={`tel:${business.phone}`}>Call {business.phoneDisplay}</a>
        <ShopStatus ordering={orderingEnabled} />
      </div>
      <OrderTabs tabs={tabs.map(({ id, label }) => ({ id, label }))} />
      <div className="wrap order-menu">
        {tabs.map(({ id, label, from }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{label}</h2>
            <ul>
              {from
                .flatMap(
                  (source) =>
                    categories.find((c) => c.id === source)?.items ?? [],
                )
                .map((item) => (
                  <li key={item.id}>
                    <MenuRow
                      item={{
                        ...item,
                        // Unconfirmed wording is not stated as fact.
                        description: item.confirm?.includes("description")
                          ? null
                          : item.description,
                      }}
                      action={
                        orderingEnabled &&
                        available(item) && (
                          <AddToCart
                            lines={[{ itemId: item.id, qty: 1 }]}
                            name={item.name}
                          />
                        )
                      }
                    />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
