import { afterEach, expect, it, vi } from "vitest";
import business from "../content/business.json";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it.each([undefined, "", "concept", "LIVE", "invalid"])(
  "blocks crawling and forces Square sandbox for site mode %s",
  async (mode) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_MODE", mode);
    vi.stubEnv("SQUARE_ENVIRONMENT", "production");
    const { default: robots } = await import("../app/robots");
    const { squareEnvironment } = await import("./ordering");

    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
    expect(squareEnvironment).toBe("sandbox");
  },
);

it.each([
  [undefined, "sandbox"],
  ["sandbox", "sandbox"],
  ["invalid", "sandbox"],
  ["production", "production"],
])(
  "allows crawling in live mode and resolves Square %s to %s",
  async (env, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_MODE", "live");
    vi.stubEnv("SQUARE_ENVIRONMENT", env);
    const { default: robots } = await import("../app/robots");
    const { squareEnvironment } = await import("./ordering");

    expect(robots().rules).toEqual({ userAgent: "*", allow: "/" });
    expect(squareEnvironment).toBe(expected);
  },
);

it("honors a pause even when content enables ordering", async () => {
  vi.stubEnv("ORDERING_ENABLED", "false");
  expect((await import("./ordering")).orderingEnabled).toBe(false);
});

it("uses the business ordering setting by default", async () => {
  vi.stubEnv("ORDERING_ENABLED", undefined);
  expect((await import("./ordering")).orderingEnabled).toBe(
    business.ordering.enabled,
  );
});
