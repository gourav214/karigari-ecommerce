"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import StatsOverview from "@/components/admin/StatsOverview";
import OrdersTab from "@/components/admin/OrdersTab";
import ProductsTab from "@/components/admin/ProductsTab";
import ReviewsTab from "@/components/admin/ReviewsTab";
import InquiriesTab from "@/components/admin/InquiriesTab";
import NewsletterTab from "@/components/admin/NewsletterTab";

const TABS = ["Overview", "Products", "Reviews", "Orders", "Inquiries", "Newsletter"] as const;
type Tab = (typeof TABS)[number];

function Dashboard() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="container-page py-10 md:py-16">
      <h1 className="text-3xl">Admin Dashboard</h1>

      <div className="mt-6 mb-8">
        <StatsOverview />
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
              tab === t ? "border-primary text-primary-dark" : "border-transparent text-ink-secondary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Overview" && (
          <p className="text-ink-secondary">
            Use the tabs above to manage product photos and stock, and to review orders, custom-order
            inquiries, and newsletter subscribers.
          </p>
        )}
        {tab === "Products" && <ProductsTab />}
        {tab === "Reviews" && <ReviewsTab />}
        {tab === "Orders" && <OrdersTab />}
        {tab === "Inquiries" && <InquiriesTab />}
        {tab === "Newsletter" && <NewsletterTab />}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { authenticated, checking } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!checking && !authenticated) router.replace("/admin/login?next=/admin");
  }, [checking, authenticated, router]);

  if (checking || !authenticated) {
    return <div className="container-page py-20 text-center text-ink-secondary">Checking session…</div>;
  }
  return <Dashboard />;
}
