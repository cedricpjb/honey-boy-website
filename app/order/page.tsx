import { pageMetadata } from "@/lib/seo";
import { AddToCart } from "@/components/cart";
import { OrderTabs } from "@/components/order-tabs";
import { ShopStatus } from "@/components/shop-status";
import { SlicesNote } from "@/components/slices-note";
import { MenuRow } from "@/components/ui";
import { available } from "@/lib/cart";
import { loadBusiness, loadMenu } from "@/lib/content";
import { orderingEnabled } from "@/lib/ordering";
import { orderTabs } from "@/lib/order-tabs";
import "../order.css";

const business = loadBusiness();
const menu = loadMenu();
const { categories } = menu;
const tabs = orderTabs(menu);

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
        <ShopStatus ordering={orderingEnabled} />
      </div>
      <OrderTabs tabs={tabs.map(({ id, label }) => ({ id, label }))} />
      <div className="wrap order-menu">
        {categories.some((c) => c.items.some((item) => item.priceFrom)) && (
          <p className="price-note">+ means toppings add to this price</p>
        )}
        {tabs.map(({ id, label, from }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{label}</h2>
            {id === "slices" && <SlicesNote menu={menu} />}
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
