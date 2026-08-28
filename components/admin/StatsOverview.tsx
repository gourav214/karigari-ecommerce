"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import { formatPrice } from "@/lib/utils/formatPrice";

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalInquiries: number;
  newsletterSubscribers: number;
}

export default function StatsOverview() {
  const { authedFetch } = useAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadError, setLoadError] = useState(false);

  function load() {
    setLoadError(false);
    setStats(null);
    authedFetch("/api/admin/stats")
      .then((res) => {
        if (!res.ok) throw new Error("request failed");
        return res.json();
      })
      .then(setStats)
      .catch(() => setLoadError(true));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loadError) {
    return (
      <p className="text-sm text-error">
        Couldn&apos;t load stats.{" "}
        <button type="button" onClick={load} className="link-gold">Retry</button>
      </p>
    );
  }
  if (!stats) return <p className="text-ink-secondary">Loading…</p>;

  const cards = [
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Pending Orders", value: stats.pendingOrders },
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue) },
    { label: "Custom Inquiries", value: stats.totalInquiries },
    { label: "Newsletter Subscribers", value: stats.newsletterSubscribers }
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-[2px] border border-border bg-surface p-5 dark:bg-surface-dark">
          <p className="text-xs uppercase tracking-wide text-ink-secondary">{card.label}</p>
          <p className="mt-1 font-num text-2xl font-semibold">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
