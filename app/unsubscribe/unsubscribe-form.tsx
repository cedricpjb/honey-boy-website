"use client";

import { useState } from "react";
import { Honeypot, useFormPost } from "@/components/pages/form-post";
import { Pill } from "@/components/ui";

export function UnsubscribeForm() {
  const { post, busy, message } = useFormPost();
  const [done, setDone] = useState(false);
  return (
    <form
      method="post"
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const website = new FormData(event.currentTarget).get("website");
        const result = await post(
          "/api/honey-club/unsubscribe",
          { token: window.location.hash.slice(1), website },
          "You’re unsubscribed from Honey Club.",
          "Use the full unsubscribe link from your Honey Club email.",
        );
        if (result) {
          window.history.replaceState(null, "", window.location.pathname);
          setDone(true);
        }
      }}
    >
      <Honeypot id="unsubscribe-website" />
      {!done && (
        <Pill type="submit" disabled={busy}>
          {busy ? "Saving…" : "Unsubscribe"}
        </Pill>
      )}
      <p role="status">{message}</p>
    </form>
  );
}
