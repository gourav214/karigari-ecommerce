import { createAdminSupabase } from "@/lib/supabase/admin";
import type { CreateOrderInput, Order, OrderLineItem } from "@/types";
import { getCart, clearCart } from "./cart";
import { SITE_NAME, buildWhatsAppLink } from "@/lib/constants/site";

export function buildWhatsAppMessage(order: {
  id: string;
  items: OrderLineItem[];
  total: number;
  customer_name: string;
  customer_phone: string;
  address?: { line1: string; city: string; state: string; pincode: string } | null;
  delivery_date?: string | null;
  special_instructions?: string | null;
}) {
  const itemLines = order.items
    .map((i) => `- ${i.name} x${i.quantity}${i.price ? ` (₹${i.price * i.quantity})` : " (custom quote)"}`)
    .join("\n");

  const lines = [
    `Hello ${SITE_NAME} 🌸,`,
    "I'd like to place an order.",
    `Order #: ${order.id.slice(0, 8).toUpperCase()}`,
    "Items:",
    itemLines,
    `Total: ₹${order.total}`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`
  ];
  if (order.address) {
    lines.push(`Address: ${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`);
  }
  if (order.delivery_date) lines.push(`Delivery by: ${order.delivery_date}`);
  if (order.special_instructions) lines.push(`Custom requests: ${order.special_instructions}`);

  const message = lines.join("\n");
  return { message, whatsappUrl: buildWhatsAppLink(message) };
}

export async function createOrderFromCart(input: CreateOrderInput) {
  const supabase = createAdminSupabase();
  const cart = await getCart(input.sessionId);

  if (!cart || cart.cart_items.length === 0) {
    throw new Error("Cart is empty");
  }

  const items: OrderLineItem[] = cart.cart_items.map((ci) => ({
    product_id: ci.product_id,
    name: ci.products?.name ?? "Item",
    quantity: ci.quantity,
    price: ci.products?.price ?? null,
    variant: ci.variant ?? undefined
  }));

  const subtotal = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
  const total = subtotal; // shipping/discounts can be layered in here later

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      cart_id: cart.id,
      items,
      subtotal,
      total,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      customer_email: input.customerEmail ?? null,
      address: input.address ?? null,
      delivery_date: input.deliveryDate ?? null,
      gift_wrap: input.giftWrap ?? false,
      special_instructions: input.specialInstructions ?? null
    })
    .select("*")
    .single();

  if (error || !order) throw new Error("Could not create order");

  const { message, whatsappUrl } = buildWhatsAppMessage(order as Order);

  await supabase.from("orders").update({ whatsapp_message: message }).eq("id", order.id);
  await clearCart(input.sessionId);

  return { order: { ...order, whatsapp_message: message } as Order, whatsappUrl };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = createAdminSupabase();
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  return data as Order | null;
}
