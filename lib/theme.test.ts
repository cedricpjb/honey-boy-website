import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { colors, textPairs, theme } from "./theme";

const css = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);

it.each(Object.entries(theme))(
  "keeps --%s in sync with the theme",
  (name, value) => {
    const declarations = [
      ...css.matchAll(new RegExp(`--${name}\\s*:\\s*([^;]+);`, "g")),
    ];
    expect(declarations.map((match) => match[1].trim().toLowerCase())).toEqual([
      value.toLowerCase(),
    ]);
  },
);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

for (const [surface, foregrounds] of Object.entries(textPairs)) {
  it.each([...foregrounds])(
    `%s on ${surface} meets WCAG AA for normal text`,
    (text) => {
      const a = luminance(colors[surface as keyof typeof colors]);
      const b = luminance(colors[text]);
      expect(
        (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );
}
