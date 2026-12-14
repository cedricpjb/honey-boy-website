import { z } from "zod";
import { actions } from "./analytics";
import { database } from "./forms/database";
import { name } from "../content/business.json";

export const monthSchema = z.string().regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/);
const total = z.number().int().nonnegative();
const report = z.object({
  actions: z.partialRecord(z.enum(actions), total),
  requests: total,
  signups: total,
});
const traffic = z.object({
  data: z.array(
    z.object({
      timestamp: z.iso.datetime(),
      pageviews: total,
      visitors: total,
    }),
  ),
});

async function webAnalytics(month: string) {
  const { VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_TEAM_ID } = process.env;
  if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID) return null;
  const start = month + "-01";
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const url = new URL(
    "https://api.vercel.com/v1/query/web-analytics/visits/aggregate",
  );
  url.search = new URLSearchParams({
    projectId: VERCEL_PROJECT_ID,
    ...(VERCEL_TEAM_ID && { teamId: VERCEL_TEAM_ID }),
    since: start,
    until: end.toISOString().slice(0, 10),
    by: "day",
  }).toString();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Traffic unavailable");
  const { data } = traffic.parse(await response.json());
  return data
    .filter((day) => day.timestamp.startsWith(month + "-"))
    .reduce(
      (sum, day) => ({
        views: sum.views + day.pageviews,
        visitors: sum.visitors + day.visitors,
      }),
      { views: 0, visitors: 0 },
    );
}

export async function monthlyReport(input: string) {
  const month = monthSchema.parse(input);
  const response = await database("rpc/monthly_report", "POST", {
    first_day: month + "-01",
  });
  const {
    actions: counts,
    requests,
    signups,
  } = report.parse(await response.json());
  const visits = await webAnalytics(month).catch(() => null);
  return [
    `${name} | ${month} (UTC)`,
    visits
      ? `Page views: ${visits.views}   Daily visitors summed: ${visits.visitors}`
      : "Traffic unavailable. Check Vercel Web Analytics and report access.",
    `Walkthrough replays: ${counts.hero_replay ?? 0}`,
    `Squad Builder uses: ${counts.squad_builder_used ?? 0}`,
    `Direct checkout starts: ${counts.checkout_started ?? 0}`,
    `DoorDash clicks: ${counts.doordash_clicked ?? 0}`,
    `Group requests: ${requests}`,
    `Honey Club signups: ${signups}`,
    "A visitor can count again on another day. Checkout starts include attempts.",
  ].join("\n");
}
