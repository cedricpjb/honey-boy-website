"use client";

import { useState, type FocusEvent } from "react";
import {
  groupRequestSchema,
  shopToday,
  type GroupField,
} from "@/lib/group-request";
import { Honeypot, useFormPost } from "./form-post";
import { isLive } from "@/lib/site-mode";
import { Input, Pill, Textarea } from "../ui";

export function GroupRequestForm({ timeZone }: { timeZone: string }) {
  const [errors, setErrors] = useState<Partial<Record<GroupField, string>>>({});

  const { post, busy, message, clear } = useFormPost();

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
      method="post"
      onChange={clear}
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { website, ...fields } = Object.fromEntries(new FormData(form));
        const result = groupRequestSchema(shopToday(timeZone)).safeParse(
          fields,
        );
        if (!result.success) {
          const issues: Partial<Record<GroupField, string>> = {};
          for (const issue of result.error.issues)
            issues[issue.path[0] as GroupField] ??= issue.message;
          setErrors(issues);
          const first = form.elements.namedItem(Object.keys(issues)[0]);
          if (first instanceof HTMLElement) first.focus();
          return;
        }
        setErrors({});
        if (
          await post(
            "/api/groups",
            { ...result.data, website },
            isLive
              ? "Thanks! We have your request. Pickup isn’t confirmed yet."
              : "Demo request saved. No order was placed or sent to the shop.",
            "Check the pickup date and your contact details, then try again.",
          )
        )
          form.reset();
      }}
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
      <Honeypot id="request-website" />
      <Pill type="submit" disabled={busy}>
        {busy ? "Saving…" : "Send request"}
      </Pill>
      <div className="request-message" role="status">
        {message}
      </div>
    </form>
  );
}
