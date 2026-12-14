import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as groups } from "@/app/api/groups/route";
import { POST as club } from "@/app/api/honey-club/route";
import { POST as admin } from "@/app/api/admin/requests/route";
import { POST as leave } from "@/app/api/honey-club/unsubscribe/route";
import { consentText, consentVersion } from "../honey-club";
import { unsubscribeToken, verifyToken } from "./tokens";
import { clubCsv } from "./export";

const fetchMock = vi.fn<typeof fetch>();
const email = "sam@example.org";
const phone = "(614) 555-0123";
const group = {
  name: "Sam",
  email,
  phone,
  date: "2099-12-30",
  pickupTime: "20:15",
  headcount: "20",
};
const password = randomUUID();
const id = randomUUID();
function post(body: unknown) {
  return new Request("https://example.org", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://demo.supabase.co/path/extra");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", randomUUID());
  vi.stubEnv("HONEY_CLUB_UNSUBSCRIBE_SECRET", randomUUID());
  vi.stubEnv("GROUP_REQUESTS_PASSWORD", password);
  vi.stubGlobal(
    "fetch",
    fetchMock.mockReset().mockImplementation(async (url) => {
      if (String(url).endsWith("/rpc/allow_form_attempt"))
        return Response.json(true);
      return new Response(null, { status: 204 });
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("saves normalized requests once with no contact data in the URL", async () => {
  const result = await groups(
    post({ ...group, email: email.toUpperCase(), website: "" }),
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ ok: true });
  expect((await groups(post(group))).status).toBe(200);
  const [url, init] = fetchMock.mock.calls[1];
  expect(url).toBe(
    "https://demo.supabase.co/rest/v1/group_requests?on_conflict=request_hash",
  );
  expect(new Headers(init?.headers).get("Prefer")).toContain(
    "ignore-duplicates",
  );
  expect(JSON.parse(String(init?.body))).toMatchObject({
    headcount: 20,
    email,
    notes: null,
  });
  expect(init?.body).toBe(fetchMock.mock.calls[3][1]?.body);
});

it("rejects impossible times, extra fields, large bodies and bad consent", async () => {
  expect((await groups(post({ ...group, pickupTime: "25:00" }))).status).toBe(
    400,
  );
  for (const data of [
    { email, phone },
    { email, smsConsent: true },
    { email, phone, smsConsent: true, consentVersion: "outdated" },
    { email, consent_at: "today" },
    { email: "x".repeat(17000) },
  ]) {
    expect((await club(post(data))).status).toBe(400);
  }
  expect(
    fetchMock.mock.calls.every(([url]) => String(url).includes("/rpc/")),
  ).toBe(true);
});

it("records actual consent wording and server time only on explicit opt-in", async () => {
  expect((await club(post({ email }))).status).toBe(200);
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
    sms_consent: false,
    phone: null,
    consent_at: null,
    consent_text: null,
  });
  expect(
    (await club(post({ email, phone, smsConsent: true, consentVersion })))
      .status,
  ).toBe(200);
  const [url, init] = fetchMock.mock.calls[3];
  expect(url).toContain("honey_club?on_conflict=email");
  expect(new Headers(init?.headers).get("Prefer")).toContain(
    "ignore-duplicates",
  );
  expect(JSON.parse(String(init?.body))).toEqual({
    email,
    phone,
    sms_consent: true,
    consent_version: consentVersion,
    consent_text: consentText,
    consent_at: expect.stringMatching(/^\d{4}-/),
  });
});

it("quietly discards honeypots", async () => {
  for (const route of [club, groups, leave])
    expect((await route(post({ website: "spam" }))).status).toBe(200);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("limits every endpoint before processing data and fails closed", async () => {
  for (const route of [club, groups, leave, admin]) {
    fetchMock.mockResolvedValueOnce(Response.json(false));
    expect((await route(post({}))).status).toBe(429);
  }
  fetchMock.mockRejectedValueOnce(new Error(email));
  const response = await club(post({ email }));
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain(email);
});

it("only fetches requests with the configured password and never caches them", async () => {
  expect((await admin(post({ password: randomUUID() }))).status).toBe(401);
  vi.stubEnv("GROUP_REQUESTS_PASSWORD", "");
  expect((await admin(post({ password }))).status).toBe(404);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  vi.stubEnv("GROUP_REQUESTS_PASSWORD", password);
  fetchMock
    .mockResolvedValueOnce(Response.json(true))
    .mockResolvedValueOnce(Response.json([group]));
  const result = await admin(post({ password }));
  expect(result.headers.get("Cache-Control")).toContain("no-store");
  expect(await result.json()).toEqual({ requests: [group] });
});

it("binds unsubscribe to a signed member id and preserves the first opt-out time", async () => {
  const token = unsubscribeToken(id);
  expect(
    (await leave(post({ token: token.replace(id, randomUUID()) }))).status,
  ).toBe(400);
  expect((await leave(post({ token }))).status).toBe(200);
  const [url, init] = fetchMock.mock.calls[2];
  expect(url).toContain(`honey_club?id=eq.${id}&unsubscribed_at=is.null`);
  expect(init?.method).toBe("PATCH");
  expect(Object.keys(JSON.parse(String(init?.body)))).toEqual([
    "unsubscribed_at",
  ]);
  vi.stubEnv("HONEY_CLUB_UNSUBSCRIBE_SECRET", "");
  expect((await leave(post({ token }))).status).toBe(503);
});

it("paginates CSV, suppresses unsubscribed rows, escapes formulas and signs links", async () => {
  const member = {
    id,
    email,
    phone: null,
    sms_consent: false,
    consent_at: null,
    consent_version: null,
    unsubscribed_at: null,
  };
  fetchMock
    .mockResolvedValueOnce(
      Response.json([
        {
          ...member,
          email: "former@example.org",
          unsubscribed_at: "2026-01-01",
        },
      ]),
    )
    .mockResolvedValueOnce(
      Response.json([
        { ...member, id: randomUUID(), email: '=bad"@example.org' },
      ]),
    )
    .mockResolvedValueOnce(Response.json([]));
  const csv = await clubCsv(new URL("https://example.org"));
  expect(fetchMock.mock.calls[1][0]).toContain(`id=gt.${id}`);
  expect(
    fetchMock.mock.calls.every(([url]) =>
      String(url).includes("unsubscribed_at=is.null"),
    ),
  ).toBe(true);
  expect(csv).not.toContain("former");
  expect(csv).toContain(`"'=bad""@example.org"`);
  expect(verifyToken(csv.split("/unsubscribe#")[1].split('"')[0])).toBeTruthy();
});
