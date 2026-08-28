"use client";

import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

/**
 * Admin's own header — deliberately not the storefront Navbar. No
 * Collections/Shop/cart/wishlist links (meaningless here), visually
 * distinct (dark bar, not the site's cream/teal) so it's unmistakable
 * you're in a back-office tool, not on the customer-facing site.
 */
export default function AdminHeader() {
  const { authenticated, logout } = useAdminAuth();

  return (
    <header className="border-b border-primary-dark bg-primary-dark text-white">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/admin" className="font-heading text-lg font-semibold">
          Karigari <span className="font-normal text-white/60">Admin</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-white"
          >
            View site
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          {authenticated && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-white"
            >
              <LogOut size={14} aria-hidden="true" />
              Log Out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
