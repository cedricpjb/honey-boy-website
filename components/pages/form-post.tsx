"use client";

import { useState } from "react";

export function Honeypot({ id }: { id: string }) {
  return (
    <div className="honeypot" aria-hidden="true">
      <label htmlFor={id}>Website</label>
      <input id={id} name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function useFormPost() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function post(
    path: string,
    data: object,
    success: string,
    invalid: string,
  ) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        cache: "no-store",
      });
      if (response.ok) {
        const result: unknown = await response.json();
        setMessage(success);
        return result;
      }
      if (response.status === 429) {
        setMessage("Too many tries. Please wait 10 minutes and try again.");
        return;
      }
      if (response.status === 400 || response.status === 401) {
        setMessage(invalid);
        return;
      }
    } catch {
      // Keep the fields intact for a retry.
    } finally {
      setBusy(false);
    }
    setMessage("We couldn’t process that right now. Please try again later.");
  }
  return { busy, message, post, clear: () => setMessage("") };
}
