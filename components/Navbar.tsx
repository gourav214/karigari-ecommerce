"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Menu, X, Search } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/gift-finder", label: "Gift Finder" },
  { href: "/about", label: "Our Story" },
  { href: "/custom-orders", label: "Custom Orders" },
  { href: "/blog", label: "Blog" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { itemCount, openDrawer } = useCart();
  const { items: wishlistItems } = useWishlist();

  return (
    <header className="sticky top-0 z-[100] border-b border-border bg-primary-50/90 backdrop-blur dark:bg-bg-dark/90">
      <div className="container-page flex h-[72px] items-center justify-between gap-4 md:h-[84px]">
        <Link href="/" className="shrink-0 font-heading text-xl font-bold text-primary-dark">
          Karigari by Radha Rani 🌸
        </Link>

        {searchOpen ? (
          <form action="/products" className="flex min-w-0 flex-1 items-center gap-2 lg:max-w-md">
            <label className="sr-only" htmlFor="nav-search">Search products</label>
            <input
              id="nav-search"
              name="q"
              autoFocus
              placeholder="Search products…"
              className="w-full rounded-sm border border-border bg-bg px-3 py-2 text-sm dark:bg-bg-dark"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <nav className="hidden gap-8 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm hover:text-primary-dark">
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-3">
          {!searchOpen && (
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
            >
              <Search size={20} className="text-ink-secondary" aria-hidden="true" />
            </button>
          )}
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlistItems.length} item${wishlistItems.length === 1 ? "" : "s"}`}
            className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-border sm:flex"
          >
            <Heart size={20} className="text-ink-secondary" aria-hidden="true" />
            {wishlistItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>
          <button
            onClick={openDrawer}
            aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <ShoppingCart size={20} className="text-ink-secondary" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                {itemCount}
              </span>
            )}
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary hidden sm:inline-flex bg-[#25D366] text-ink hover:bg-[#20BD5A]"
          >
            WhatsApp Us
          </a>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`fixed inset-0 z-[200] flex flex-col bg-primary-50 p-6 transition-transform duration-200 dark:bg-bg-dark ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end">
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Search, always visible at the top of the mobile drawer — the "search first" rule
            from the UX review, since mobile has no room for a persistent header search bar */}
        <form action="/products" className="mt-6 flex gap-2">
          <label className="sr-only" htmlFor="mobile-search">Search products</label>
          <input
            id="mobile-search"
            name="q"
            placeholder="Search products…"
            className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
          />
          <button type="submit" aria-label="Search" className="btn btn-outline shrink-0 px-4">
            <Search size={18} aria-hidden="true" />
          </button>
        </form>

        <ul className="mt-6 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-4 font-heading text-2xl"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="border-b border-border">
            <Link href="/wishlist" onClick={() => setOpen(false)} className="block py-4 font-heading text-2xl">
              Wishlist ({wishlistItems.length})
            </Link>
          </li>
        </ul>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-8 bg-[#25D366] text-ink hover:bg-[#20BD5A]"
        >
          WhatsApp Us
        </a>
      </div>
    </header>
  );
}
