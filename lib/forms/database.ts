import { createHmac } from "node:crypto";

function serviceKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) throw new Error("Missing service credentials");
  return key;
}

// Only use our configured project origin. Some dashboard URLs include a path.
export async function database(
  path: string,
  method = "GET",
  body?: unknown,
  preference?: string,
) {
  const url = new URL(process.env.SUPABASE_URL ?? "");
  const local = ["127.0.0.1", "localhost"].includes(url.hostname);
  if (
    !(local && url.protocol === "http:") &&
    !(
      url.protocol === "https:" &&
      /^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) &&
      !url.port
    )
  )
    throw new Error("Invalid project origin");
  const key = serviceKey();
  const response = await fetch(`${url.origin}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      ...(preference ? { Prefer: preference } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Database unavailable");
  return response;
}

export async function allowed(request: Request, scope: string) {
  // Trust the platform header only on Vercel. Local demos share one bucket.
  const ip =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")
      : null;
  const bucket_key = createHmac("sha256", serviceKey())
    .update(`forms:${scope}:${ip ?? "local"}`)
    .digest("hex");
  const result = await database("rpc/allow_form_attempt", "POST", {
    bucket_key,
  });
  return (await result.json()) === true;
}

export async function insertOnce(
  table: "group_requests" | "honey_club",
  record: object,
) {
  const column = table === "group_requests" ? "request_hash" : "email";
  // No update on conflict: duplicates must never change consent or opt someone back in.
  await database(
    `${table}?on_conflict=${column}`,
    "POST",
    record,
    "resolution=ignore-duplicates,return=minimal",
  );
}
