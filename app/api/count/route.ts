import { z } from "zod";
import { actions } from "@/lib/analytics";
import { database } from "@/lib/forms/database";
import { readInput, reply } from "@/lib/forms/endpoint";
import { rateLimit } from "@/lib/square/rate-limit";

const allowed = rateLimit(30);
const input = z.strictObject({ action: z.enum(actions) });

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (
    (site && site !== "same-origin") ||
    request.headers.get("content-type")?.split(";")[0].trim() !==
      "application/json"
  )
    return reply(400);
  if (!allowed(request)) return reply(429);
  try {
    const parsed = input.safeParse(await readInput(request));
    if (!parsed.success) return reply(400);
    await database("rpc/count_action", "POST", {
      action_name: parsed.data.action,
    });
    return reply();
  } catch {
    return reply(503);
  }
}
