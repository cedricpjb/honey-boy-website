import { consentText, consentVersion, honeyClubSchema } from "@/lib/honey-club";
import { insertOnce } from "@/lib/forms/database";
import { endpoint, reply } from "@/lib/forms/endpoint";

export const POST = endpoint(
  "club",
  () => honeyClubSchema,
  async (data) => {
    await insertOnce("honey_club", {
      email: data.email,
      phone: data.phone ?? null,
      sms_consent: data.smsConsent,
      consent_at: data.smsConsent ? new Date().toISOString() : null,
      consent_text: data.smsConsent ? consentText : null,
      consent_version: data.smsConsent ? consentVersion : null,
    });
    return reply();
  },
);
