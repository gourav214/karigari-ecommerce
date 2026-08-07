import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-primary-50 py-16 dark:bg-surface-dark">
      <div className="container-page grid gap-10 md:grid-cols-4">
        <div>
          <p className="font-heading text-xl font-bold text-primary-dark">Karigari by Radha Rani 🌸</p>
          <p className="mt-3 max-w-[36ch] text-sm text-ink-secondary">
            Handmade woolen toys, god idol dresses and pooja thalis, crafted with devotion in India.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/categories/woolen-toys">Woolen Toys</Link></li>
            <li><Link href="/categories/god-idol-dresses">God Idol Dresses</Link></li>
            <li><Link href="/categories/thali-designs">Thali Designs</Link></li>
            <li><Link href="/categories/accessories">Crochet Accessories</Link></li>
            <li><Link href="/gift-finder">Gift Finder</Link></li>
            <li><Link href="/lookbook">Lookbook</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/about">Our Story</Link></li>
            <li><Link href="/custom-orders">Custom Orders</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/faqs">FAQs</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Policies</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/returns">Returns</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-page mt-10 flex flex-wrap justify-between gap-2 border-t border-border pt-6 text-xs text-ink-secondary">
        <span>© {new Date().getFullYear()} Karigari by Radha Rani. All rights reserved.</span>
        <span>Made with 🧶 in India</span>
      </div>
    </footer>
  );
}
