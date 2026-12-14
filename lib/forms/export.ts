import { z } from "zod";
import { database } from "./database";
import { unsubscribeToken } from "./tokens";

const rowSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  phone: z.string().nullable(),
  sms_consent: z.boolean(),
  consent_version: z.string().nullable(),
  consent_at: z.string().nullable(),
  unsubscribed_at: z.string().nullable(),
});

function cell(value: string | boolean | null) {
  const text = String(value ?? "");
  // Quoting alone does not prevent spreadsheet formula interpretation.
  const prefix = /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" : "";
  return '"' + prefix + text.replaceAll('"', '""') + '"';
}

export async function clubCsv(site: URL) {
  if (site.protocol !== "https:" || site.username || site.password)
    throw new Error("Use HTTPS");
  const fields = Object.keys(rowSchema.shape).join(",");
  const rows = [
    "email,phone,sms_consent,consent_version,consent_at,unsubscribe_url",
  ];
  let cursor = "";
  for (;;) {
    const result = await database(
      `honey_club?select=${fields}&unsubscribed_at=is.null&order=id.asc&limit=500${cursor}`,
    );
    const page = z.array(rowSchema).parse(await result.json());
    if (!page.length) break;
    for (const member of page) {
      if (member.unsubscribed_at !== null) continue;
      const link = `${site.origin}/unsubscribe#${unsubscribeToken(member.id)}`;
      rows.push(
        [
          member.email,
          member.sms_consent ? member.phone : null,
          member.sms_consent,
          member.consent_version,
          member.consent_at,
          link,
        ]
          .map(cell)
          .join(","),
      );
    }
    cursor = `&id=gt.${page[page.length - 1].id}`;
  }
  return rows.join("\r\n") + "\r\n";
}
