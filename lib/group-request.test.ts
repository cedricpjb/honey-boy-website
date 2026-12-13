import { expect, it } from "vitest";
import { groupRequestSchema, shopToday } from "./group-request";

const schema = groupRequestSchema("2026-12-13");
const request = {
  name: "Sam",
  organization: "",
  email: "sam@example.com",
  phone: "(614) 555-0123",
  date: "2026-12-13",
  headcount: "24",
  pickupTime: "18:30",
  notes: "",
};

it("accepts a complete request without the optional fields", () => {
  expect(schema.safeParse(request).success).toBe(true);
});

it.each([
  ["name", "  "],
  ["email", "sam@"],
  ["phone", "555-0123"],
  ["date", "2026-12-12"],
  ["headcount", "0"],
  ["headcount", "2.5"],
  ["pickupTime", ""],
  ["notes", "a".repeat(1001)],
])("rejects %s %j", (field, value) => {
  const result = schema.safeParse({ ...request, [field]: value });
  expect(result.error?.issues[0].path).toEqual([field]);
});

it("takes today from the shop's time zone", () => {
  const lateEvening = new Date("2026-12-14T03:00:00Z");
  expect(shopToday("America/New_York", lateEvening)).toBe("2026-12-13");
});
