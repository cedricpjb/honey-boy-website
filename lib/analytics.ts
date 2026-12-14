import { isPublicPage } from "./public-pages";

export const actions = [
  "hero_replay",
  "squad_builder_used",
  "checkout_started",
  "doordash_clicked",
] as const;
export type Action = (typeof actions)[number];

// Rebuild page views from the allowlist. URLs can contain checkout IDs or tokens.
export function publicView(
  event: { type: string; url: string },
  origin: string,
) {
  if (event.type !== "pageview" || !URL.canParse(event.url)) return null;
  const url = new URL(event.url);
  if (url.origin !== origin || !isPublicPage(url.pathname)) return null;
  return { type: "pageview" as const, url: origin + url.pathname };
}

export function count(action: Action) {
  if (!isPublicPage(window.location.pathname)) return;
  void fetch("/api/count", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    body: JSON.stringify({ action }),
  }).catch(() => {
    // Reporting is optional. Never delay playback, navigation or payment.
  });
}
