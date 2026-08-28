"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useToast } from "@/lib/context/ToastContext";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { formatPrice } from "@/lib/utils/formatPrice";

export default function CheckoutPage() {
  const { cart, subtotal } = useCart();
  const { showToast } = useToast();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [orderConfirmUrl, setOrderConfirmUrl] = useState<string | null>(null);
  const items = cart?.cart_items ?? [];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const payload = {
      sessionId: getClientSessionId(),
      customerName: String(form.get("name") ?? ""),
      customerPhone: String(form.get("phone") ?? ""),
      customerEmail: String(form.get("email") ?? "") || undefined,
      address: {
        line1: String(form.get("line1") ?? ""),
        line2: String(form.get("line2") ?? "") || undefined,
        city: String(form.get("city") ?? ""),
        state: String(form.get("state") ?? ""),
        pincode: String(form.get("pincode") ?? "")
      },
      deliveryDate: String(form.get("deliveryDate") ?? "") || undefined,
      giftWrap: form.get("giftWrap") === "on",
      specialInstructions: String(form.get("specialInstructions") ?? "") || undefined
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place order");

      setFallbackUrl(data.whatsappUrl);
      setOrderConfirmUrl(`/orders/${data.order.id}?token=${data.orderToken}`);
      showToast("Order placed! Opening WhatsApp…");
      // Deliberately no follow-up timed redirect here. `location.href` to a
      // wa.me link behaves differently by platform — on desktop it usually
      // navigates this tab away immediately (making any later `router.push`
      // moot), but on mobile it can hand off to the WhatsApp app while this
      // tab stays alive, in which case a timer-based redirect would jump
      // the person to a different page later with no warning, whenever
      // they happened to switch back. Showing a persistent link below
      // instead means the person decides when to move on, on any platform.
      window.location.href = data.whatsappUrl;
    } catch {
      setStatus("error");
    }
  }

  if (items.length === 0 && !fallbackUrl) {
    return (
      <div className="container-page py-20 text-center">
        <h1>Nothing to check out</h1>
        <p className="mt-3 text-ink-secondary">Your cart is empty.</p>
        <Link href="/products" className="btn btn-primary mt-6">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <span className="eyebrow">One Last Step</span>
      <h1 className="mt-2">Checkout</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
              <input id="name" name="name" required className="input" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" required className="input" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="email">Email (optional)</label>
            <input id="email" name="email" type="email" className="input" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="line1">Address</label>
            <input id="line1" name="line1" required placeholder="House / street" className="input" />
          </div>
          <input name="line2" placeholder="Landmark (optional)" className="input" />
          <div className="grid gap-5 sm:grid-cols-3">
            <input name="city" required placeholder="City" className="input" />
            <input name="state" required placeholder="State" className="input" />
            <input name="pincode" required placeholder="Pincode" className="input" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="deliveryDate">Needed by (optional)</label>
              <input
                id="deliveryDate"
                name="deliveryDate"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                className="input"
              />
            </div>
            <label className="mt-8 flex items-center gap-2 text-sm">
              <input type="checkbox" name="giftWrap" className="h-5 w-5" /> Gift wrap this order
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="specialInstructions">Special requests (optional)</label>
            <textarea id="specialInstructions" name="specialInstructions" rows={3} className="input" />
          </div>

          <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
            {status === "sending" ? "Placing order…" : "Place Order via WhatsApp"}
          </button>

          {status === "error" && (
            <p className="rounded-[2px] border border-error p-4 text-sm text-error" role="status">
              Something went wrong placing your order — please try again or message us directly on WhatsApp.
            </p>
          )}

          {fallbackUrl && (
            <p className="rounded-[2px] border border-success p-4 text-sm text-success" role="status">
              Order placed — if WhatsApp didn&apos;t open automatically,{" "}
              <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="link-gold">
                tap here to send it
              </a>.{" "}
              {orderConfirmUrl && (
                <>
                  You can also{" "}
                  <Link href={orderConfirmUrl} className="link-gold">
                    view your order confirmation
                  </Link>{" "}
                  any time.
                </>
              )}
            </p>
          )}
        </form>

        <aside className="h-fit rounded-[2px] border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="font-heading text-lg font-semibold text-primary-dark">Order Summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between text-ink-secondary">
                <span>{item.products?.name} × {item.quantity}</span>
                <span>{formatPrice((item.products?.price ?? 0) * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
