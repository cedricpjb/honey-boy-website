"use client";

import { useState } from "react";
import { consentText, consentVersion, honeyClubSchema } from "@/lib/honey-club";
import { isLive } from "@/lib/site-mode";
import { Input, Pill } from "../ui";
import { Honeypot, useFormPost } from "./form-post";

export function HoneyClub() {
  const [texts, setTexts] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; phone?: string }>({});
  const { post, busy, message, clear } = useFormPost();

  const join = (
    <Pill type="submit" disabled={busy}>
      {busy ? "Joining…" : "Join"}
    </Pill>
  );

  return (
    <form
      method="post"
      noValidate
      aria-label="Honey Club"
      onChange={() => {
        clear();
        setErrors({});
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const data = honeyClubSchema.safeParse({
          email: fields.get("email"),
          smsConsent: texts,
          ...(texts ? { phone: fields.get("phone"), consentVersion } : {}),
        });
        if (!data.success) {
          const issues = data.error.flatten().fieldErrors;
          setErrors({ email: issues.email?.[0], phone: issues.phone?.[0] });
          const first = form.elements.namedItem(
            issues.email ? "email" : "phone",
          );
          if (first instanceof HTMLElement) first.focus();
          return;
        }
        if (
          await post(
            "/api/honey-club",
            { ...data.data, website: fields.get("website") },
            isLive
              ? "Thanks! Existing Honey Club preferences stay the same."
              : "Thanks for trying Honey Club! No messages will be sent. Existing preferences stay the same.",
            "Check your details and refresh the page to see the latest signup terms.",
          )
        ) {
          form.reset();
          setTexts(false);
        }
      }}
    >
      <p id="club-note">
        {isLive
          ? "Join for emails about specials and late-night drops."
          : "Try our email list with sample details only. This demo saves signups."}
      </p>
      <div className="club-field">
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com…"
          spellCheck={false}
          aria-describedby="club-note"
          error={errors.email}
        />
        {!texts && join}
      </div>
      <label>
        <input
          name="smsConsent"
          type="checkbox"
          checked={texts}
          onChange={(event) => setTexts(event.target.checked)}
        />
        <span>Optional · {consentText}</span>
      </label>
      {texts && (
        <div className="club-field">
          <Input
            label="Mobile number"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            error={errors.phone}
          />
          {join}
        </div>
      )}
      <Honeypot id="club-website" />
      <div role="status">{message}</div>
    </form>
  );
}
