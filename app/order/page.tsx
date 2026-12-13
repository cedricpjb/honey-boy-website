import { Preview } from "@/components/preview";
import { CartPreview } from "@/components/cart";
import { orderingEnabled } from "@/lib/ordering";

export default function Order() {
  return (
    <Preview title="Order pickup">
      <CartPreview />
      <p>
        {orderingEnabled
          ? "This preview doesn’t accept orders. Call the shop for pickup information."
          : "Online ordering is paused. Please order at the counter."}
      </p>
    </Preview>
  );
}
