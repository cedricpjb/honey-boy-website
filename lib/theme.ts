export const colors = {
  red: "#C8102E",
  honey: "#F5B82E",
  ink: "#151313",
  paper: "#FFF6E6",
  white: "#FFFFFF",
  muted: "#5E5650",
  "muted-dark": "#B9AFA4",
  open: "#1F7A3E",
  closed: "#C8102E",
} as const;

export const theme = {
  ...colors,
  "radius-pill": "9999px",
  "radius-card": "20px",
  "radius-control": "12px",
  "shadow-sticker": "4px 4px 0 var(--ink)",
  "paper-dot": "4%",
} as const;

// Approved foregrounds on each text-bearing surface.
export const textPairs = {
  paper: ["ink", "muted", "red"],
  white: ["ink", "muted", "red", "open", "closed"],
  honey: ["ink"],
  ink: ["paper", "white", "muted-dark"],
  red: ["white", "paper"],
} as const satisfies Partial<
  Record<keyof typeof colors, readonly (keyof typeof colors)[]>
>;
