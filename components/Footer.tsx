import Link from "next/link";
import { Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import type { Category } from "@/types";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";
import NewsletterForm from "./NewsletterForm";

function formatPhone(waNumber: string) {
  // "919999999999" -> "+91 99999 99999"
  const digits = waNumber.replace(/\D/g, "");
  const cc = digits.slice(0, 2);
  const rest = digits.slice(2);
  return `+${cc} ${rest.slice(0, 5)} ${rest.slice(5)}`;
}

const helpLinks = [
  { label: "Shipping", href: "/shipping" },
  { label: "Returns", href: "/returns" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact", href: "/contact" },
  { label: "Gift Finder", href: "/gift-finder" }
];

const studioLinks = [
  { label: "Our Story", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "Lookbook", href: "/lookbook" },
  { label: "Custom Orders", href: "/custom-orders" }
];

export default function Footer({ categories = [] }: { categories?: Category[] }) {
  return (
    <footer className="mt-24 border-t border-border bg-surface dark:bg-surface-dark">
      <div className="container-page py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-heading text-2xl font-bold text-primary-dark">Karigari</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.3em] text-ink-secondary">
              by Radha Rani
            </p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-secondary">
              A small studio making crocheted toys, silk idol poshaks and brass pooja sets by
              hand. Everything is made in short runs, and much of it is made to order.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex size-11 items-center justify-center border border-primary/30 text-primary-dark transition-colors hover:border-primary hover:bg-primary-50"
              >
                <MessageCircle size={17} aria-hidden="true" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex size-11 items-center justify-center border border-primary/30 text-primary-dark transition-colors hover:border-primary hover:bg-primary-50"
              >
                <Instagram size={17} aria-hidden="true" />
              </a>
              <a
                href="mailto:studio@karigaribyradharani.in"
                aria-label="Email"
                className="flex size-11 items-center justify-center border border-primary/30 text-primary-dark transition-colors hover:border-primary hover:bg-primary-50"
              >
                <Mail size={17} aria-hidden="true" />
              </a>
            </div>
          </div>

          {categories.length > 0 && (
            <FooterColumn title="Collections">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex min-h-9 items-center text-sm text-ink-secondary transition-colors hover:text-primary-dark"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </FooterColumn>
          )}

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:gap-10">
            <FooterColumn title="Help">
              {helpLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center text-sm text-ink-secondary transition-colors hover:text-primary-dark"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="Studio">
              {studioLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center text-sm text-ink-secondary transition-colors hover:text-primary-dark"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
          </div>

          <div>
            <p className="eyebrow">The Studio Letter</p>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              New pieces, restocks and festival drops. One letter a month, nothing else.
            </p>
            <div className="mt-5">
              <NewsletterForm />
            </div>
            <div className="mt-8 space-y-2 text-sm text-ink-secondary">
              <p className="flex items-center gap-2">
                <Phone size={14} aria-hidden="true" /> {formatPhone(WHATSAPP_NUMBER)}
              </p>
              <p className="flex items-center gap-2">
                <Mail size={14} aria-hidden="true" /> studio@karigaribyradharani.in
              </p>
              <p>Studio hours: Mon–Sat, 10am–6pm IST</p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 text-xs text-ink-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Karigari by Radha Rani. Made by hand in India.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="hover:text-primary-dark">Privacy</Link>
            <Link href="/terms" className="hover:text-primary-dark">Terms</Link>
            <Link href="/shipping" className="hover:text-primary-dark">Shipping</Link>
            <Link href="/returns" className="hover:text-primary-dark">Returns</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-4 space-y-0.5">{children}</ul>
    </div>
  );
}
