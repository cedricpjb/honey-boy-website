"use client";

import { useState, type FocusEvent } from "react";
import {
  groupRequestSchema,
  shopToday,
  type GroupField,
} from "@/lib/group-request";
import { Input, Pill, Textarea } from "../ui";

/** The form posts from queue entry 7.9; until then nothing leaves the page. */
export function GroupRequestForm({ timeZone }: { timeZone: string }) {
  const [errors, setErrors] = useState<Partial<Record<GroupField, string>>>({});

  function field(name: GroupField) {
    function check(value: string) {
      const rule = groupRequestSchema(shopToday(timeZone)).shape[name];
      const error = rule.safeParse(value).error?.issues[0].message;
      setErrors((all) => ({ ...all, [name]: error }));
    }
    return {
      name,
      error: errors[name],
      onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        check(event.target.value),
      // Once a field shows an error, clear it as soon as it is fixed.
      onChange: (event: { target: { value: string } }) => {
        if (errors[name]) check(event.target.value);
      },
    };
  }

  return (
    <form
      className="request sticker"
      aria-labelledby="request-heading"
      noValidate
      onSubmit={(event) => event.preventDefault()}
    >
      <Input label="Name" autoComplete="name" required {...field("name")} />
      <Input
        label="Organization (optional)"
        autoComplete="organization"
        {...field("organization")}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        spellCheck={false}
        required
        {...field("email")}
      />
      <Input
        label="Phone"
        type="tel"
        autoComplete="tel"
        required
        {...field("phone")}
      />
      <Input
        label="Date"
        type="date"
        autoComplete="off"
        required
        {...field("date")}
      />
      <Input
        label="Headcount"
        type="number"
        inputMode="numeric"
        min={1}
        autoComplete="off"
        required
        {...field("headcount")}
      />
      <Input
        label="Pickup time"
        type="time"
        autoComplete="off"
        required
        {...field("pickupTime")}
      />
      <Textarea
        label="Notes (optional)"
        autoComplete="off"
        rows={4}
        {...field("notes")}
      />
      {/* Honeypot: people never see it, form-filling bots do. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="request-website">Website</label>
        <input
          id="request-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <Pill type="submit" disabled>
        Opens with the full site
      </Pill>
    </form>
  );
}
