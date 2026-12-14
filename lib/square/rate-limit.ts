// Per-process fixed windows. Bound memory even when traffic comes from many IPs.
export function rateLimit(limit: number) {
  const buckets = new Map<string, { count: number; until: number }>();
  return (request: Request) => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.until > now) break;
      buckets.delete(key);
    }
    // Vercel supplies this header. Local development shares one bucket.
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
      "local";
    const bucket = buckets.get(ip);
    if (bucket) return ++bucket.count <= limit;
    if (buckets.size >= 10000) return false;
    buckets.set(ip, { count: 1, until: now + 60000 });
    return true;
  };
}
