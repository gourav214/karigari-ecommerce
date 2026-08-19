"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  product_type: string | null;
  description: string;
  status: string;
  created_at: string;
}

export default function InquiriesTab() {
  const { authedFetch } = useAdminAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authedFetch("/api/admin/inquiries")
      .then((res) => res.json())
      .then((data) => setInquiries(data.inquiries ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <TableSkeleton rows={4} cols={3} />;
  if (inquiries.length === 0) return <EmptyState icon="💌" title="No custom-order inquiries yet" />;

  return (
    <ul className="space-y-4">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id} className="rounded-[2px] border border-border bg-surface p-5 dark:bg-surface-dark">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {inquiry.name} — <span className="text-ink-secondary">{inquiry.product_type ?? "General"}</span>
            </p>
            <span className="text-xs text-ink-secondary">
              {new Date(inquiry.created_at).toLocaleDateString("en-IN")}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-secondary">{inquiry.description}</p>
          <p className="mt-2 text-xs">
            {inquiry.email} · {inquiry.phone}
          </p>
        </li>
      ))}
    </ul>
  );
}
