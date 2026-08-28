"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import type { Order, OrderStatus } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

export default function OrdersTab() {
  const { authedFetch } = useAdminAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await authedFetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      } else {
        setLoadError(true);
      }
    } catch {
      setLoadError(true);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);
    try {
      const res = await authedFetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      }
    } catch {
      // swallow — the select simply reverts to its previous value on next render
    }
    setUpdatingId(null);
  }

  if (loading) return <TableSkeleton rows={5} cols={6} />;
  if (loadError) {
    return (
      <EmptyState icon="⚠️" title="Couldn't load orders" description="Check your connection and try again.">
        <button type="button" onClick={loadOrders} className="btn btn-outline mt-4">Retry</button>
      </EmptyState>
    );
  }
  if (orders.length === 0) return <EmptyState icon="📦" title="No orders yet" />;

  return (
    <div className="overflow-x-auto rounded-[2px] border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-surface text-left dark:bg-surface-dark">
          <tr>
            <th className="p-3">Order #</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Items</th>
            <th className="p-3">Total</th>
            <th className="p-3">Placed</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-border">
              <td className="p-3 font-num">{order.id.slice(0, 8).toUpperCase()}</td>
              <td className="p-3">
                <div>{order.customer_name}</div>
                <div className="text-xs text-ink-secondary">{order.customer_phone}</div>
              </td>
              <td className="p-3">{order.items.length} item{order.items.length === 1 ? "" : "s"}</td>
              <td className="p-3 font-num">{formatPrice(order.total)}</td>
              <td className="p-3 text-ink-secondary">{new Date(order.created_at).toLocaleDateString("en-IN")}</td>
              <td className="p-3">
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  className="rounded-[2px] border border-border bg-bg px-2 py-1.5 dark:bg-bg-dark"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
