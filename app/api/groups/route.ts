import { createHash } from "node:crypto";
import { loadHours } from "@/lib/content";
import { groupRequestSchema, shopToday } from "@/lib/group-request";
import { insertOnce } from "@/lib/forms/database";
import { endpoint, reply } from "@/lib/forms/endpoint";

export const POST = endpoint(
  "groups",
  () => groupRequestSchema(shopToday(loadHours().timeZone)),
  async (data) => {
    const record = {
      name: data.name,
      organization: data.organization || null,
      email: data.email,
      phone: data.phone,
      pickup_date: data.date,
      pickup_time: data.pickupTime,
      headcount: Number(data.headcount),
      notes: data.notes || null,
    };
    await insertOnce("group_requests", {
      ...record,
      request_hash: createHash("sha256")
        .update(JSON.stringify(record))
        .digest("hex"),
    });
    return reply();
  },
);
