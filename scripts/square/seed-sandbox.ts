import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { SquareClient, SquareEnvironment, type Square } from "square";
import { loadMenu } from "../../lib/content";
import { available } from "../../lib/cart";

async function seed() {
  loadEnvConfig(process.cwd());
  const token = process.env.SQUARE_ACCESS_TOKEN;
  if (!token || process.env.SQUARE_ENVIRONMENT !== "sandbox") {
    throw new Error("Sandbox configuration required");
  }
  const square = new SquareClient({
    token,
    environment: SquareEnvironment.Sandbox,
  });
  const existing = new Map<string, Square.CatalogObject.Item>();
  const menu = loadMenu()
    .categories.flatMap((c) => c.items)
    .filter(available);
  for await (const item of await square.catalog.list({ types: "ITEM" })) {
    if (item.type !== "ITEM") continue;
    const variations = item.itemData?.variations ?? [];
    for (const v of variations) {
      if (v.type !== "ITEM_VARIATION") continue;
      const sku = v.itemVariationData?.sku;
      if (!sku || !menu.some((i) => i.id === sku)) continue;
      // Never replace a multi-variation or ambiguous item with a single size.
      if (variations.length !== 1 || existing.has(sku))
        throw new Error("Ambiguous SKU");
      existing.set(sku, item);
    }
  }

  const ids: Record<string, string> = {};
  let writes = 0;
  for (const { id, name, price } of menu) {
    const item = existing.get(id);
    const child = item?.itemData?.variations?.[0];
    const variation = child?.type === "ITEM_VARIATION" ? child : undefined;
    const data = variation?.itemVariationData;
    const cents = Math.round(price! * 100);
    if (
      variation &&
      item?.itemData?.name === name &&
      data?.pricingType === "FIXED_PRICING" &&
      data.priceMoney?.currency === "USD" &&
      data.priceMoney.amount === BigInt(cents)
    ) {
      ids[id] = variation.id;
      continue;
    }

    const itemId = item?.id ?? "#" + id;
    const version = item?.version?.toString();
    const result = await square.catalog.object.upsert({
      idempotencyKey: createHash("sha256")
        .update(JSON.stringify([itemId, version, name, cents]))
        .digest("base64url"),
      object: {
        ...item,
        type: "ITEM",
        id: itemId,
        itemData: {
          ...item?.itemData,
          name,
          variations: [
            {
              ...variation,
              type: "ITEM_VARIATION",
              id: variation?.id ?? "#regular-" + id,
              itemVariationData: {
                ...data,
                itemId,
                name: data?.name ?? "Regular",
                sku: id,
                pricingType: "FIXED_PRICING",
                priceMoney: { amount: BigInt(cents), currency: "USD" },
              },
            },
          ],
        },
      },
    });
    const saved = result.catalogObject;
    const savedId =
      saved?.type === "ITEM" && saved.itemData?.variations?.[0]?.id;
    if (!savedId) throw new Error("Missing variation");
    ids[id] = savedId;
    writes++;
  }
  await writeFile(
    "content/square-map.sandbox.json",
    JSON.stringify(ids, null, 2) + "\n",
  );
  console.log(`Sandbox catalog: ${menu.length} mapped, ${writes} written.`);
}

seed().catch(() => {
  console.error(
    "Sandbox seed failed. Check sandbox access, SKU uniqueness and catalog versions.",
  );
  process.exitCode = 1;
});
