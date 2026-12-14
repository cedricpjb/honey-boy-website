import { writeFile } from "node:fs/promises";
import { clubCsv } from "../lib/forms/export";

async function main() {
  const [, , site, destination] = process.argv;
  if (!site || !destination?.endsWith(".csv")) {
    console.error(
      "Usage: npx tsx scripts/export-honey-club.ts <https-site-origin> <new-file.csv>",
    );
    process.exitCode = 1;
    return;
  }
  await writeFile(destination, await clubCsv(new URL(site)), {
    flag: "wx",
    mode: 0o600,
  });
}

main().catch(() => {
  console.error(
    "Export failed. Check the project, signing key, site URL and destination.",
  );
  process.exitCode = 1;
});
