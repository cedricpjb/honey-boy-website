import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

function signature(id: string) {
  const key = process.env.HONEY_CLUB_UNSUBSCRIBE_SECRET;
  if (!key || key.trim().length < 32) throw new Error("Signing unavailable");
  return createHmac("sha256", key)
    .update(`unsubscribe:v1:${id}`)
    .digest("base64url");
}

export function unsubscribeToken(id: string) {
  return `${id}.${signature(id)}`;
}

export function verifyToken(token: string) {
  const [id, mac, ...extra] = token.split(".");
  if (
    extra.length ||
    !z.uuid().safeParse(id).success ||
    !mac ||
    !/^[\w-]{43}$/.test(mac)
  )
    return null;
  return timingSafeEqual(Buffer.from(mac), Buffer.from(signature(id)))
    ? id
    : null;
}
