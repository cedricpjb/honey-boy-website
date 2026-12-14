import { z } from "zod";

const required = (message: string, max = 120) =>
  z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer.`);

/** Today's date at the shop, as yyyy-mm-dd. */
export function shopToday(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}

export const emailAddress = z
  .string()
  .trim()
  .max(254)
  .toLowerCase()
  .pipe(z.email("Enter an email address, like you@example.com."));
export const phoneNumber = z
  .string()
  .trim()
  .max(32)
  .regex(/^\+?[\d ().-]+$/, "Enter a phone number with the area code.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 15;
  }, "Enter a phone number with the area code.");

/** One rule per field of the group and catering request. */
export function groupRequestSchema(today: string) {
  return z.strictObject({
    name: required("Enter your name."),
    organization: z
      .string()
      .trim()
      .max(120, "Use 120 characters or fewer.")
      .default(""),
    email: emailAddress,
    phone: phoneNumber,
    date: z.iso
      .date("Choose a date.")
      .refine((value) => value >= today, "Choose today or a later date."),
    headcount: z
      .string()
      .trim()
      .regex(/^[1-9]\d{0,3}$/, "Enter a whole number from 1 to 9999."),
    pickupTime: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Choose a pickup time."),
    notes: z
      .string()
      .trim()
      .max(1000, "Use 1000 characters or fewer.")
      .default(""),
  });
}

export type GroupField = keyof ReturnType<typeof groupRequestSchema>["shape"];
