"use client";

import { useState, type FormEvent } from "react";

export default function CustomOrdersPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/custom-orders", {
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
        <span className="eyebrow">Custom Orders</span>
        <h1 className="mt-2">Have a design in mind?</h1>
        <p className="mt-4 text-ink-secondary">
          Tell us the occasion, the colours, the name you want stitched in — we&apos;ll turn it into a
          quote within 48 hours. Custom pieces take 7–10 days to make once confirmed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-[2px] border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
          <input id="name" name="name" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
          <input id="phone" name="phone" type="tel" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="productType">Product type</label>
          <select id="productType" name="productType" className="input">
            <option>Woolen Toy</option>
            <option>God Idol Dress</option>
            <option>Pooja Thali</option>
            <option>Festival Décor</option>
            <option>Crochet Accessory</option>
            <option>Something else</option>
          </select>
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="description">Describe your idea</label>
          <textarea id="description" name="description" rows={4} required className="input" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Inquiry"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-[2px] border border-success p-4 text-success" role="status">
            ✓ Thank you — we&apos;ll reply with a quote within 48 hours.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-[2px] border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
