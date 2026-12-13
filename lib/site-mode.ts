// Only an explicit live build can remove preview protections.
export const isLive = process.env.NEXT_PUBLIC_SITE_MODE === "live";
