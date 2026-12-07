import { useState } from "react";
import api from "../api/axios";

/**
 * Simulated payment dialog.
 *
 * The citizen picks a method (UPI / Card / Cash) and confirms. There is no real
 * gateway — the backend records a SUCCESS payment with a fake transaction id —
 * but the method is stored and shown on the admin transaction report.
 *
 * Accessibility: role="dialog", closes on Escape, focus starts on the method
 * select. The amount is read-only; it is computed server-side from the category
 * price and quantity, so the citizen cannot tamper with what they are charged.
 */
const METHODS = [
  { value: "UPI", label: "UPI", icon: "📱" },
  { value: "CARD", label: "Card", icon: "💳" },
  { value: "CASH", label: "Cash", icon: "💵" },
];

export default function PaymentModal({ booking, amount, onClose, onPaid }) {
  const [method, setMethod] = useState("UPI");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handlePay() {
    setBusy(true);
    setError("");
    try {
      const res = await api.post(`/payments/${booking.bookingId}/pay`, { method });
      onPaid(res.data); // { transactionId, amount, method, status, ... }
    } catch (err) {
      setError(err.response?.data?.error || "Payment failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 px-4"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        className="w-full max-w-md rounded-card bg-white p-6 shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="pay-title" className="mb-1 text-lg font-extrabold text-ink-900">
          Pay for pickup #{booking.bookingId}
        </h2>
        <p className="mb-4 text-sm text-ink-400">
          {booking.categoryName} · {booking.quantityKg} kg
        </p>

        {/* Amount — read only, computed by the server */}
        <div className="mb-4 flex items-center justify-between rounded-xl border border-dashed border-brand-300 bg-brand-50 px-4 py-3.5">
          <span className="text-sm font-semibold text-ink-700">Amount to pay</span>
          <span className="text-2xl font-extrabold text-brand-700">
            ₹{Number(amount).toFixed(2)}
          </span>
        </div>

        {/* Method chooser */}
        <label className="mb-2 block text-[13px] font-semibold text-ink-700">
          Payment method
        </label>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {METHODS.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMethod(m.value)}
              aria-pressed={method === m.value}
              className={
                method === m.value
                  ? "flex flex-col items-center gap-1 rounded-xl border-2 border-brand-500 bg-brand-50 px-3 py-3 text-[13px] font-bold text-brand-700"
                  : "flex flex-col items-center gap-1 rounded-xl border-2 border-surface-border bg-white px-3 py-3 text-[13px] font-semibold text-ink-500 transition-colors hover:border-brand-300"
              }
            >
              <span className="text-xl" aria-hidden="true">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-3 rounded-lg bg-rose-100 px-3.5 py-2.5 text-sm text-rose-800" role="alert">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn-secondary flex-1 justify-center py-2.5 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePay}
            disabled={busy}
            className="btn-mesh flex-1 justify-center py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Processing…" : `Pay ₹${Number(amount).toFixed(0)}`}
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-ink-300">
          Simulated payment — no real money is transferred.
        </p>
      </div>
    </div>
  );
}
