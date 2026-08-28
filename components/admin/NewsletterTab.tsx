"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Subscriber {
  id: string;
  email: string;
  source: string;
  created_at: string;
}

export default function NewsletterTab() {
  const { authedFetch } = useAdminAuth();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  function load() {
    setLoading(true);
    setLoadError(false);
    authedFetch("/api/admin/newsletter")
      .then((res) => {
        if (!res.ok) throw new Error("request failed");
        return res.json();
      })
      .then((data) => setSubscribers(data.subscribers ?? []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function exportCsv() {
    const header = "email,source,subscribed_at\n";
    const rows = subscribers
      .map((s) => `${s.email},${s.source},${new Date(s.created_at).toISOString()}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karigari-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;
  if (loadError) {
    return (
      <EmptyState icon="⚠️" title="Couldn't load subscribers" description="Check your connection and try again.">
        <button type="button" onClick={load} className="btn btn-outline mt-4">Retry</button>
      </EmptyState>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-ink-secondary">{subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}</p>
        <button onClick={exportCsv} disabled={subscribers.length === 0} className="btn btn-outline">
          Export CSV
        </button>
      </div>
      {subscribers.length === 0 ? (
        <EmptyState icon="📧" title="No subscribers yet" />
      ) : (
        <div className="overflow-x-auto rounded-[2px] border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left dark:bg-surface-dark">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Source</th>
                <th className="p-3">Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="p-3">{s.email}</td>
                  <td className="p-3 text-ink-secondary">{s.source}</td>
                  <td className="p-3 text-ink-secondary">
                    {new Date(s.created_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
