import { expect, it } from "vitest";
import {
  businessSchema,
  hoursSchema,
  loadBusiness,
  loadHours,
  loadMenu,
  menuSchema,
} from "./index";

it("rejects blank text and insecure links", () => {
  const business = loadBusiness();
  expect(businessSchema.safeParse({ ...business, name: "   " }).success).toBe(
    false,
  );
  business.links.orderDirect = "http://example.com";
  expect(businessSchema.safeParse(business).success).toBe(false);
});

it("requires a boolean game-day switch and nonblank banner copy", () => {
  const banner = businessSchema.shape.gameDay;
  expect(banner.safeParse({ enabled: true, message: " " }).success).toBe(false);
  expect(banner.safeParse({ enabled: "false", message: "Game day" }).success).toBe(false);
  expect(banner.safeParse({ ...loadBusiness().gameDay, enabled: true }).success).toBe(true);
});

it("accepts both Square modes and rejects unknown values", () => {
  const { ordering } = loadBusiness();
  const mode = businessSchema.shape.ordering.shape.mode;
  expect(mode.parse(ordering.mode)).toBe(ordering.mode);
  expect(mode.parse("square-production")).toBe("square-production");
  expect(mode.safeParse("test").success).toBe(false);
});

it("rejects repeated item IDs across categories and duplicate category IDs", () => {
  const menu = loadMenu();
  const [first, second] = menu.categories;
  second.items.push(first.items[0]);
  expect(() => menuSchema.parse(menu)).toThrow(/Duplicate item ID/);
  second.items.pop();
  second.id = first.id;
  expect(() => menuSchema.parse(menu)).toThrow(/Duplicate category ID/);
});

it("allows a missing price only when sold out", () => {
  const menu = loadMenu();
  const item = menu.categories[0].items[0];
  item.price = null;
  item.soldOut = false;
  expect(() => menuSchema.parse(menu)).toThrow(/direct price/);
  item.soldOut = true;
  expect(menuSchema.safeParse(menu).success).toBe(true);
});

it("allows adjoining shifts in any order but rejects overlaps including overnight shifts", () => {
  const hours = loadHours();
  const late = { start: "17:00", end: "02:00" };
  const early = { start: "11:00", end: "17:00" };
  hours.weekly.thursday = [late, early];
  expect(hoursSchema.safeParse(hours).success).toBe(true);
  early.end = "17:01";
  expect(() => hoursSchema.parse(hours)).toThrow(/Overlapping/);
  hours.weekly.thursday = [];
  hours.exceptions.push({
    date: "2026-12-31",
    shifts: [late, { start: "23:00", end: "23:30" }],
  });
  expect(() => hoursSchema.parse(hours)).toThrow(/Overlapping/);
});
