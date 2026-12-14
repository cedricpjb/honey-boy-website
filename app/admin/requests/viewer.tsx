"use client";

import { useState } from "react";
import { Input, Pill } from "@/components/ui";
import { useFormPost } from "@/components/pages/form-post";

// Database values are shop wall times. Format them without a viewer timezone shift.
const pickup = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  dateStyle: "medium",
  timeStyle: "short",
});

type Group = {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string | null;
  headcount: number;
  pickup_date: string;
  pickup_time: string;
  notes: string | null;
};

export function RequestViewer() {
  const { busy, message, post, clear } = useFormPost();
  const [groups, setGroups] = useState<Group[] | null>(null);

  return (
    <>
      {groups ? (
        <>
          <Pill
            onClick={() => {
              setGroups(null);
              clear();
            }}
          >
            Hide requests
          </Pill>
          <p role="status">
            {groups.length
              ? "Latest requests, up to 100. Pickup times are local to the shop."
              : "No requests yet."}
          </p>
          <ul className="grid w-full gap-6 md:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id} className="sticker grid gap-2">
                <h2 className="text-2xl">{g.name}</h2>
                {g.organization && <p>{g.organization}</p>}
                <p className="numeric font-bold">
                  {g.headcount} {g.headcount === 1 ? "person" : "people"} ·{" "}
                  {pickup.format(
                    new Date(`${g.pickup_date}T${g.pickup_time}Z`),
                  )}
                </p>
                <p>
                  {g.email}
                  <br />
                  {g.phone}
                </p>
                {g.notes && <p className="whitespace-pre-wrap">{g.notes}</p>}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <form
          method="post"
          className="sticker grid gap-5 w-full max-w-md"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const password = new FormData(form).get("password");
            form.reset();
            const result = await post(
              "/api/admin/requests",
              { password },
              "",
              "Check the password and try again.",
            );
            if (
              result &&
              typeof result === "object" &&
              "requests" in result &&
              Array.isArray(result.requests)
            )
              setGroups(result.requests);
            else form.querySelector("input")?.focus();
          }}
        >
          <Input
            name="password"
            label="Demo password"
            type="password"
            required
            autoComplete="current-password"
            error={message}
          />
          <Pill type="submit" disabled={busy}>
            {busy ? "Checking…" : "View requests"}
          </Pill>
        </form>
      )}
    </>
  );
}
