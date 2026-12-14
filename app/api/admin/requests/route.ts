import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { database } from "@/lib/forms/database";
import { endpoint, reply } from "@/lib/forms/endpoint";
import { isLive } from "@/lib/site-mode";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export const POST = endpoint(
  "admin",
  () => z.strictObject({ password: z.string().min(1).max(512) }),
  async ({ password }) => {
    const expected = process.env.GROUP_REQUESTS_PASSWORD;
    if (isLive || !expected?.trim()) return reply(404);
    if (!timingSafeEqual(digest(expected), digest(password))) return reply(401);
    const result = await database(
      "group_requests?select=id,name,email,phone,organization,headcount,pickup_date,pickup_time,notes&order=created_at.desc&limit=100",
    );
    return reply(200, { requests: await result.json() });
  },
);
