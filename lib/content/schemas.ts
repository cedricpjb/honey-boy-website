import { z } from "zod";

const text = z.string().regex(/\S/, "Expected nonblank text");
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const link = z.url({ protocol: /^https$/ });
const provenance = { source: text, verifiedOn: z.iso.date() };
const pending = { ...provenance, verifiedOn: z.iso.date().nullable() };
const unique = (values: string[]) => new Set(values).size === values.length;

export const businessSchema = z.strictObject({
  ...provenance,
  name: text,
  tagline: text,
  address: z.strictObject({
    street: text,
    inside: text,
    city: text,
    region: text,
    postalCode: text,
    country: text,
  }),
  phone: z.e164(),
  phoneDisplay: text,
  owners: z.array(text).nonempty(),
  opened: z.iso.date(),
  gameDay: z.strictObject({ enabled: z.boolean(), message: text }),
  links: z.strictObject({
    orderDirect: link,
    doordash: link,
    grubhub: link.nullable(),
    instagram: link.nullable(),
    tiktok: link.nullable(),
    ubereats: link.nullable(),
  }),
  ordering: z.strictObject({
    enabled: z.boolean(),
    mode: z.enum(["square-sandbox", "square-production"]),
    pickupOnly: z.literal(true),
    scheduledPickup: z.boolean(),
    pickupEstimateMinutes: z.int().positive(),
    addOns: z.array(id).refine(unique, "Duplicate add-on"),
    confirm: text.optional(),
  }),
  confirm: z.array(text).optional(),
});

export const weekdays = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;
const time = z.iso.time({ precision: -1 });
const shifts = z
  .array(
    z
      .strictObject({ start: time, end: time })
      .refine(({ start, end }) => start !== end, "Ambiguous zero-length shift"),
  )
  .refine((entries) => {
    const ordered = [...entries].sort((a, b) => a.start.localeCompare(b.start));
    return ordered.every((shift, i) => {
      const previous = ordered[i - 1];
      // An overnight shift occupies the rest of its starting day.
      return (
        !previous ||
        (previous.start < previous.end && previous.end <= shift.start)
      );
    });
  }, "Overlapping shifts");

export const hoursSchema = z.strictObject({
  ...provenance,
  timeZone: z.literal("America/New_York"),
  note: text,
  weekly: z.record(z.enum(weekdays), shifts),
  exceptions: z
    .array(z.strictObject({ date: z.iso.date(), shifts }))
    .refine(
      (entries) => unique(entries.map(({ date }) => date)),
      "Duplicate exception date",
    ),
  confirm: text.optional(),
});

const price = z.number().nonnegative().multipleOf(0.01);
const itemSchema = z
  .strictObject({
    id,
    name: text,
    description: text.nullable(),
    price: price.nullable(),
    priceFrom: z.boolean().optional(),
    doordashPrice: price.optional(),
    soldOut: z.boolean().optional(),
    signature: z.boolean().optional(),
    photo: z
      .strictObject({
        path: z.string().regex(/^\/photos\/menu\/[a-z0-9-]+\.(jpg|avif)$/),
        alt: text,
      })
      .optional(),
    confirm: text.optional(),
  })
  .refine(
    (item) => item.price !== null || item.soldOut,
    "Available items need a direct price",
  );

export const menuSchema = z.strictObject({
  ...provenance,
  currency: z.literal("USD"),
  priceSource: z.literal("direct"),
  categories: z
    .array(
      z.strictObject({
        id,
        name: text,
        items: z.array(itemSchema).nonempty(),
      }),
    )
    .nonempty()
    .refine(
      (categories) => unique(categories.map((c) => c.id)),
      "Duplicate category ID",
    )
    .refine(
      (categories) =>
        unique(categories.flatMap((c) => c.items.map((i) => i.id))),
      "Duplicate item ID",
    ),
  doNotUseUntilConfirmed: z.array(text),
});

const seconds = z.number().nonnegative().nullable();
export const findUsSchema = z.strictObject({
  ...pending,
  summary: text,
  steps: z
    .array(
      z.strictObject({
        n: z.int().positive(),
        label: text,
        detail: text,
        videoStart: seconds,
        videoEnd: seconds,
        photo: text.nullable(),
      }),
    )
    .nonempty(),
  parking: text,
  transit: text,
  accessibility: text,
  heroClip: z.strictObject({ start: seconds, end: seconds }),
  confirm: text.optional(),
});

// The current file expresses the ranch ratio in prose. Fail validation if
// that rule changes shape instead of silently using an obsolete ratio.
export const ranchRule = /\bAdd 1 ranch per ([1-9]\d*) people\b/i;

export const squadSchema = z.strictObject({
  ...pending,
  slicesPerWholePie: z.int().positive(),
  slicesPerPersonDefault: z.int().positive(),
  rules: text.regex(ranchRule, "Expected a ranch rule with a group size"),
  confirm: text.optional(),
});

export const schemas = {
  business: businessSchema,
  hours: hoursSchema,
  menu: menuSchema,
  "find-us": findUsSchema,
  squad: squadSchema,
};

export type Business = z.infer<typeof businessSchema>;
export type Hours = z.infer<typeof hoursSchema>;
export type Menu = z.infer<typeof menuSchema>;
export type MenuItem = z.infer<typeof itemSchema>;
export type FindUs = z.infer<typeof findUsSchema>;
export type Squad = z.infer<typeof squadSchema>;
