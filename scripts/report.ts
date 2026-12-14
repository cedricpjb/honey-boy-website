import { loadEnvConfig } from "@next/env";
import { monthlyReport, monthSchema } from "../lib/report";

loadEnvConfig(process.cwd());
const month = monthSchema.safeParse(process.argv[2]);
if (!month.success || process.argv.length !== 3) {
  console.error("Usage: npx tsx scripts/report.ts YYYY-MM");
  process.exitCode = 1;
} else {
  monthlyReport(month.data)
    .then(console.log)
    .catch(() => {
      console.error(
        "Report unavailable. Check Supabase settings and the action counts migration.",
      );
      process.exitCode = 1;
    });
}
