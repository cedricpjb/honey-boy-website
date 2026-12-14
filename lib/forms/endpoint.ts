import { z } from "zod";
import { allowed } from "./database";

export function reply(status = 200, body: object = { ok: status === 200 }) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(status === 429 ? { "Retry-After": "600" } : {}),
    },
  });
}

export async function readInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16384) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}

const envelope = z.looseObject({ website: z.string().optional() });

export function endpoint<T>(
  scope: string,
  schema: () => z.ZodType<T>,
  handle: (data: T) => Promise<Response>,
) {
  return async (request: Request) => {
    if (
      request.headers.get("content-type")?.split(";")[0].trim() !==
        "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site"
    )
      return reply(400);
    try {
      const input = envelope.safeParse(await readInput(request));
      if (!input.success) return reply(400);
      const { website, ...data } = input.data;
      if (website) return reply();
      if (!(await allowed(request, scope))) return reply(429);
      const parsed = schema().safeParse(data);
      if (!parsed.success) return reply(400);
      return await handle(parsed.data);
    } catch {
      // Never log request bodies, passwords, tokens or upstream error details.
      return reply(503);
    }
  };
}
