"use client";

import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-20">
      <div>
        <h1>Questions before you order?</h1>
        <p className="mt-4 text-ink-secondary">
          Message us on WhatsApp for the fastest reply, or use the form and we&apos;ll email you back
          within one business day.
        </p>
        <p className="mt-6">✉️ hello@karigaribyradharani.in</p>
      </div>
      <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
          <input id="name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="subject">Subject</label>
          <input id="subject" name="subject" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={4} required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Message"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-md border border-success p-4 text-success" role="status">
            ✓ Thanks for reaching out — we&apos;ll reply within one business day.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-md border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
