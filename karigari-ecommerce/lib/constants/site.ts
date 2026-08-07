export const SITE_NAME = "Karigari by Radha Rani";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.karigaribyradharani.in";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
