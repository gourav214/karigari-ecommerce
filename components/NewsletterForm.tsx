"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const email = new FormData(e.currentTarget).get("email");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage" })
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="mx-auto max-w-md text-center text-success" role="status">
        ✓ Subscribed — watch your inbox for new pieces and festival collections.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        className="input"
      />
      <button type="submit" disabled={status === "sending"} className="btn btn-primary shrink-0">
        {status === "sending" ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && (
        <p className="text-sm text-error sm:absolute" role="status">Something went wrong — please try again.</p>
      )}
    </form>
  );
}
