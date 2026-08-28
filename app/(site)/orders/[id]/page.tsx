import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderById } from "@/lib/api/orders";
import { verifyOrderToken } from "@/lib/utils/orderToken";
import { formatPrice } from "@/lib/utils/formatPrice";
import { buildWhatsAppLink } from "@/lib/constants/site";

export const metadata: Metadata = { title: "Order Confirmation", robots: { index: false } };

export default async function OrderConfirmationPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { token?: string };
}) {
  // The order id alone isn't a secret an attacker couldn't stumble onto —
  // shared screenshots, browser history sync, a forwarded link. This page
  // shows a customer's name, phone, and address, so it also requires the
  // token issued at checkout, not just the id.
  if (!verifyOrderToken(params.id, searchParams.token)) notFound();

  const order = await getOrderById(params.id);
  if (!order) notFound();

  const whatsappUrl = order.whatsapp_message ? buildWhatsAppLink(order.whatsapp_message) : null;

  return (
    <div className="container-page py-16 text-center md:py-24">
      <span className="text-4xl">🌸</span>
      <h1 className="mt-4">Thank you, {order.customer_name}!</h1>
      <p className="mt-2 text-ink-secondary">
        Order <strong>#{order.id.slice(0, 8).toUpperCase()}</strong> has been received.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-[2px] border border-border bg-surface p-6 text-left dark:bg-surface-dark">
        <ul className="space-y-2 text-sm">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span>{item.price ? formatPrice(item.price * item.quantity) : "Custom Quote"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-num font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      {whatsappUrl && (
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">
          Confirm on WhatsApp
        </a>
      )}
      <p className="mt-4 text-sm text-ink-secondary">
        We&apos;ll confirm your order and delivery timeline with you over WhatsApp.
      </p>
    </div>
  );
}
