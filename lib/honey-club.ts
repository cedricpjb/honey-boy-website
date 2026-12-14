import { z } from "zod";
import { emailAddress, phoneNumber } from "./group-request";

export const consentVersion = "1";
export const consentText =
  "I agree to get Honey Club marketing texts at this number. Message and data rates may apply. Reply STOP to opt out.";

export const honeyClubSchema = z
  .strictObject({
    email: emailAddress,
    smsConsent: z.boolean().default(false),
    phone: phoneNumber.optional(),
    consentVersion: z.literal(consentVersion).optional(),
  })
  .refine(
    (value) => !value.smsConsent || value.consentVersion === consentVersion,
    {
      path: ["consentVersion"],
      message: "Refresh the page to see the current text agreement.",
    },
  )
  .refine((value) => value.smsConsent === Boolean(value.phone), {
    path: ["phone"],
    message: "For texts, enter your phone number and check the consent box.",
  });
