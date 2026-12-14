import { z } from "zod";
import { database } from "@/lib/forms/database";
import { endpoint, reply } from "@/lib/forms/endpoint";
import { verifyToken } from "@/lib/forms/tokens";

export const POST = endpoint(
  "unsubscribe",
  () => z.strictObject({ token: z.string().max(128) }),
  async ({ token }) => {
    const id = verifyToken(token);
    if (!id) return reply(400);
    await database(
      `honey_club?id=eq.${id}&unsubscribed_at=is.null`,
      "PATCH",
      { unsubscribed_at: new Date().toISOString() },
      "return=minimal",
    );
    return reply();
  },
);
