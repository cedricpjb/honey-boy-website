import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import {
  loadBusiness,
  loadFindUs,
  loadHours,
  loadMenu,
  loadSquad,
  schemas,
} from "./index";

const loaders = {
  business: loadBusiness,
  "find-us": loadFindUs,
  hours: loadHours,
  menu: loadMenu,
  squad: loadSquad,
};

for (const name of Object.keys(loaders) as (keyof typeof loaders)[]) {
  it(`preserves ${name}.json and requires provenance`, () => {
    const input = JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
    expect(loaders[name]()).toStrictEqual(input);
    for (const source of [undefined, null, "", "  "]) {
      expect(schemas[name].safeParse({ ...input, source }).success).toBe(false);
    }
    expect(
      schemas[name].safeParse({ ...input, verifiedOn: undefined }).success,
    ).toBe(false);
  });
}

it("rejects invalid shifts and ambiguous dates", () => {
  const hours = loadHours();
  hours.weekly.sunday.push({ start: "24:00", end: "02:00" });
  expect(schemas.hours.safeParse(hours).success).toBe(false);
  hours.weekly.sunday = [];
  hours.exceptions = [{ date: "2026-02-29", shifts: [] }];
  expect(schemas.hours.safeParse(hours).success).toBe(false);
  hours.exceptions = Array(2).fill({ date: "2026-02-28", shifts: [] });
  expect(schemas.hours.safeParse(hours).success).toBe(false);
});

it("reports nested notes across files even when a source is missing", () => {
  const dir = mkdtempSync(join(tmpdir(), "hb-content-"));
  try {
    cpSync("content", join(dir, "content"), { recursive: true });
    const business = {
      ...loadBusiness(),
      source: undefined,
      confirm: ["First", "Second"],
    };
    business.ordering.confirm = "Nested";
    writeFileSync(join(dir, "content/business.json"), JSON.stringify(business));
    const findUs = loadFindUs();
    findUs.steps[0].detail = "TODO(Cedric): check a step";
    writeFileSync(join(dir, "content/find-us.json"), JSON.stringify(findUs));

    const result = spawnSync(
      process.execPath,
      [
        "--import",
        import.meta.resolve("tsx"),
        resolve("scripts/check-content.ts"),
      ],
      { cwd: dir, encoding: "utf8" },
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Error: content/business.json.source");
    expect(result.stderr).toContain(
      "Warning: content/business.json.confirm.0: First",
    );
    expect(result.stderr).toContain(
      "Warning: content/business.json.confirm.1: Second",
    );
    expect(result.stderr).toContain(
      "Warning: content/business.json.ordering.confirm: Nested",
    );
    expect(result.stderr).toContain(
      "Warning: content/find-us.json.steps.0.detail: TODO(Cedric): check a step",
    );
  } finally {
    rmSync(dir, { recursive: true });
  }
});
