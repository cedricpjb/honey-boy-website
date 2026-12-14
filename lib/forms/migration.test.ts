import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";

let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(
    readFileSync("supabase/migrations/20261213235000_sandbox_orders.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/20261214001000_forms.sql", "utf8"),
  );
}, 30000);
afterAll(async () => {
  await db.close();
});

it.each(["orders", "group_requests", "honey_club", "form_limits"])(
  "enforces RLS and no public access on %s",
  async (table) => {
    const result = await db.query(
      `
    select relrowsecurity as protected,
      exists (select 1 from pg_policy where polrelid = c.oid) as policies,
      has_table_privilege('anon', c.oid, 'select,insert,update,delete') as anon_access,
      has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') as member_access
    from pg_class c where c.oid = $1::regclass
  `,
      [`public.${table}`],
    );
    expect(result.rows).toEqual([
      {
        protected: true,
        policies: false,
        anon_access: false,
        member_access: false,
      },
    ]);
  },
);

it("limits attempts per bucket and resets after expiry", async () => {
  await db.exec("set role service_role");
  const attempt = async (key: string) =>
    (
      await db.query<{ ok: boolean }>(
        "select public.allow_form_attempt($1) as ok",
        [key],
      )
    ).rows[0].ok;
  for (let i = 0; i < 5; i++) expect(await attempt("a")).toBe(true);
  expect(await attempt("a")).toBe(false);
  expect(await attempt("b")).toBe(true);
  await db.exec(
    "update public.form_limits set expires_at = now() - interval '1 second'",
  );
  expect(await attempt("a")).toBe(true);
  await db.exec("reset role");
});

it("rejects incomplete consent and preserves an opt-out on duplicate insert", async () => {
  await db.exec("set role service_role");
  await expect(
    db.exec(
      "insert into public.honey_club (email,sms_consent) values ('a@example.org',true)",
    ),
  ).rejects.toThrow(/explicit_consent/);
  await db.exec(`
    insert into public.honey_club(email) values ('a@example.org');
    update public.honey_club set unsubscribed_at = now() where unsubscribed_at is null;
    insert into public.honey_club(email) values ('a@example.org') on conflict(email) do nothing;
  `);
  expect(
    (
      await db.query(
        "select unsubscribed_at is not null as opted_out from public.honey_club",
      )
    ).rows,
  ).toEqual([{ opted_out: true }]);
  await db.exec("reset role");
});
