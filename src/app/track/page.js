"use client";

import { useState } from "react";
import { Search, Clock, CheckCircle2, XCircle } from "lucide-react";

const STATUS_STYLES = {
  pending: {
    label: "Pending Manual Verification",
    classes: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    Icon: Clock,
  },
  verified: {
    label: "Payment Verified — Preparing Dispatch",
    classes: "bg-green-500/15 text-green-300 border-green-500/40",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Payment Rejected — Contact Support",
    classes: "bg-red-500/15 text-red-300 border-red-500/40",
    Icon: XCircle,
  },
};

export default function TrackOrderPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/orders/track?q=${encodeURIComponent(query.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Order not found.");
      }
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const statusMeta = order
    ? STATUS_STYLES[order.payment_status] || STATUS_STYLES.pending
    : null;

  return (
    <div className="dock-container py-16 max-w-2xl">
      <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
        // Order Status
      </p>
      <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase">
        Track Your Order
      </h1>
      <p className="mt-2 text-sm text-muted">
        Enter your Order Code (e.g.{" "}
        <code className="font-mono-code text-foreground">MD-4821</code>) or UTR
        number to check if your UPI payment has been verified.
      </p>

      <form onSubmit={handleSearch} className="mt-6 flex gap-3">
        <input
          type="text"
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Order Code or UTR Number"
          className="flex-1 px-4 py-3 bg-surface border border-border font-mono-code text-sm uppercase focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary text-xs shrink-0"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? "Checking..." : "Track"}</span>
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 border border-red-500/40 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      {order && statusMeta && (
        <div className="mt-8 dock-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono-code text-xs text-muted">ORDER CODE</p>
              <p className="font-display text-2xl font-extrabold uppercase">
                {order.order_code}
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs font-mono-code uppercase ${statusMeta.classes}`}
            >
              <statusMeta.Icon className="w-4 h-4" />
              <span>{statusMeta.label}</span>
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-2 text-sm">
            <p className="font-mono-code text-xs text-muted uppercase">Items</p>
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.name} ({item.size}) × {item.quantity}
                </span>
                <span className="font-mono-code">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4 flex items-center justify-between font-mono-code text-sm">
            <span className="text-muted">UTR: {order.utr_number}</span>
            <span className="font-bold text-accent">
              Total: ₹{Number(order.total_amount).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
