// Only these routes may appear in the sitemap or analytics.
export const publicPages = [
  "/",
  "/order",
  "/find-us",
  "/groups",
  "/story",
  "/privacy",
] as const;

export function isPublicPage(path: string) {
  return publicPages.some((page) => page === path);
}
