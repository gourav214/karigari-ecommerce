"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";
import type { Category } from "@/types";

const NAV_LINKS = [
  { href: "/products", label: "Shop" },
  { href: "/custom-orders", label: "Custom Orders" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "Our Story" }
];

export default function Navbar({ categories = [] }: { categories?: Category[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const { itemCount, openDrawer } = useCart();
  const { items: wishlistItems } = useWishlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  return (
    <>
      <div className="bg-primary px-4 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-white">
        Handmade to order · Free shipping over ₹2,500
      </div>

      <header
        className={`sticky top-0 z-[100] border-b transition-all duration-300 ${
          scrolled
            ? "border-border bg-bg/95 shadow-sm backdrop-blur dark:bg-bg-dark/95"
            : "border-border/50 bg-bg/80 backdrop-blur dark:bg-bg-dark/80"
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div
          className={`container-page flex items-center justify-between gap-2 transition-all duration-300 sm:gap-4 ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          <button
            type="button"
            aria-label="Open menu"
            className="-ml-2 flex size-11 items-center justify-center text-primary-dark lg:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <Link href="/" className="flex flex-col leading-none">
            <span
              className={`font-heading transition-all duration-300 ${
                scrolled ? "text-xl" : "text-2xl"
              } font-bold text-primary-dark`}
            >
              Karigari
            </span>
            <span className="mt-0.5 hidden text-[9px] uppercase tracking-[0.3em] text-ink-secondary sm:block">
              by Radha Rani
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {categories.length > 0 && (
              <button
                type="button"
                className="text-[13px] tracking-wide text-ink/80 transition-colors hover:text-primary-dark"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
              >
                Collections
              </button>
            )}
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={() => setMegaOpen(false)}
                className="text-[13px] tracking-wide text-ink/80 transition-colors hover:text-primary-dark"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Search"
              className="flex size-11 items-center justify-center text-primary-dark transition-colors hover:text-secondary-dark"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={18} aria-hidden="true" />
            </button>
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistItems.length} item${wishlistItems.length === 1 ? "" : "s"}`}
              className="relative flex size-11 items-center justify-center text-primary-dark transition-colors hover:text-secondary-dark"
            >
              <Heart size={18} aria-hidden="true" />
              {wishlistItems.length > 0 && <Counter value={wishlistItems.length} />}
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
              className="relative flex size-11 items-center justify-center text-primary-dark transition-colors hover:text-secondary-dark"
            >
              <ShoppingBag size={18} aria-hidden="true" />
              {itemCount > 0 && <Counter value={itemCount} />}
            </button>
          </div>
        </div>

        {megaOpen && categories.length > 0 && (
          <div className="hidden border-t border-border bg-bg dark:bg-bg-dark lg:block">
            <div className="container-page grid grid-cols-3 gap-8 py-8">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  onClick={() => setMegaOpen(false)}
                  className="group flex flex-col"
                >
                  <span className="font-heading text-lg font-semibold text-primary-dark group-hover:text-secondary-dark">
                    {category.emoji ? `${category.emoji} ` : ""}
                    {category.name}
                  </span>
                  {category.description && (
                    <span className="mt-1 text-xs text-ink-secondary">{category.description}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu
            categories={categories}
            wishlistCount={wishlistItems.length}
            onClose={() => setMenuOpen(false)}
          />
        )}
        {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function Counter({ value }: { value: number }) {
  return (
    <span className="num absolute top-1.5 right-1 flex size-4 items-center justify-center rounded-full bg-secondary text-[9px] font-semibold text-primary-dark">
      {value}
    </span>
  );
}

function MobileMenu({
  categories,
  wishlistCount,
  onClose
}: {
  categories: Category[];
  wishlistCount: number;
  onClose: () => void;
}) {
  useEscapeKey(true, onClose);
  return (
    <motion.div
      key="mobile-menu"
      initial={{ x: "-100%" }}
      animate={{ x: 0 }}
      exit={{ x: "-100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 34 }}
      className="fixed inset-0 z-[200] flex flex-col bg-bg dark:bg-bg-dark lg:hidden"
    >
      <div className="flex h-20 items-center justify-between border-b border-border px-5">
        <span className="font-heading text-2xl font-bold text-primary-dark">Karigari</span>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="flex size-11 items-center justify-center text-primary-dark"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-5 py-6" aria-label="Mobile">
        {categories.length > 0 && (
          <>
            <p className="eyebrow">Collections</p>
            <ul className="mt-4 space-y-1">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    onClick={onClose}
                    className="flex min-h-12 items-center justify-between border-b border-border/60 font-heading text-xl font-semibold text-primary-dark"
                  >
                    {category.name}
                    <span className="text-xs tracking-wide text-ink-secondary">
                      {category.emoji}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="eyebrow mt-10">Explore</p>
        <ul className="mt-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={onClose}
                className="flex min-h-12 items-center border-b border-border/60 text-sm tracking-wide text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/faqs"
              onClick={onClose}
              className="flex min-h-12 items-center border-b border-border/60 text-sm tracking-wide text-ink"
            >
              FAQs
            </Link>
          </li>
          <li>
            <Link
              href="/contact"
              onClick={onClose}
              className="flex min-h-12 items-center border-b border-border/60 text-sm tracking-wide text-ink"
            >
              Contact
            </Link>
          </li>
          <li>
            <Link
              href="/wishlist"
              onClick={onClose}
              className="flex min-h-12 items-center border-b border-border/60 text-sm tracking-wide text-ink"
            >
              Wishlist ({wishlistCount})
            </Link>
          </li>
        </ul>
      </nav>
      <div className="border-t border-border p-5">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn w-full bg-[#25D366] text-white hover:bg-[#20BD5A]"
        >
          WhatsApp Us
        </a>
      </div>
    </motion.div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  useEscapeKey(true, onClose);

  function submit() {
    const q = query.trim();
    onClose();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  return (
    <motion.div
      key="search-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[200] bg-bg/98 backdrop-blur dark:bg-bg-dark/98"
    >
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.05, duration: 0.25 }}
        className="container-page max-w-[760px] pt-24"
      >
        <div className="flex items-center gap-3 border-b border-primary/30 pb-4">
          <Search size={20} className="text-primary-dark" aria-hidden="true" />
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
            placeholder="Search toys, poshaks, thalis…"
            aria-label="Search products"
            className="flex-1 bg-transparent font-heading text-2xl text-ink outline-none placeholder:text-ink-secondary/70"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="flex size-11 items-center justify-center text-primary-dark"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <button type="button" onClick={submit} className="btn btn-primary mt-6">
          Search
        </button>
      </motion.div>
    </motion.div>
  );
}
