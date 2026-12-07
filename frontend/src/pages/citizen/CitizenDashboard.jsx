import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import CitizenHeader from "../../components/CitizenHeader";
import ImpactPanel from "../../components/ImpactPanel";
import PaymentModal from "../../components/PaymentModal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { StatusBadge } from "../../components/AdminUI";
import EcoScanner from "../../components/EcoScanner";

const STAGES = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED"];

function CitizenDashboard() {
  const navigate = useNavigate();
  const citizenName = (localStorage.getItem("citizenName") || "Citizen").replace(/\s+Demo$/i, "");

  const [categories, setCategories] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    categoryId: "",
    pickupDate: "",
    timeSlot: "MORNING",
    quantityKg: "",
  });
  const [payments, setPayments] = useState([]);
  const [payingBooking, setPayingBooking] = useState(null); // booking being paid
  const [cancelTarget, setCancelTarget] = useState(null);   // booking being cancelled
  const [cancelBusy, setCancelBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
    loadBookings();
    loadPayments();

    // Status can change in the vendor/admin portal while this page stays open.
    // Refresh on return to the tab and periodically while it is visible so the
    // citizen sees the same current booking state without a manual reload.
    const refreshVisibleBookings = () => {
      if (document.visibilityState === "visible") loadBookings();
    };
    const refreshTimer = window.setInterval(refreshVisibleBookings, 15000);
    window.addEventListener("focus", refreshVisibleBookings);
    document.addEventListener("visibilitychange", refreshVisibleBookings);

    return () => {
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", refreshVisibleBookings);
      document.removeEventListener("visibilitychange", refreshVisibleBookings);
    };
  }, []);

  async function loadCategories() {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
      const suggestedCategory = sessionStorage.getItem("ecoscannerCategory");
      if (suggestedCategory) {
        const match = res.data.find((category) => category.name === suggestedCategory);
        if (match) setForm((current) => ({ ...current, categoryId: String(match.id) }));
        sessionStorage.removeItem("ecoscannerCategory");
      }
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  }

  async function loadBookings() {
    try {
      const res = await api.get("/bookings/my");
      setBookings(res.data);
    } catch (err) {
      console.error("Failed to load bookings", err);
    }
  }

  async function loadPayments() {
    try {
      const res = await api.get("/payments/my");
      setPayments(res.data);
    } catch (err) {
      console.error("Failed to load payments", err);
    }
  }

  // Map bookingId -> its payment, so a completed booking knows if it's paid.
  const paymentByBooking = {};
  payments.forEach((p) => { paymentByBooking[p.bookingId] = p; });

  function handlePaid() {
    setPayingBooking(null);
    loadPayments(); // refresh so the badge flips to Paid
  }

  // Cancel a booking. Backend allows it only while PENDING or CONFIRMED —
  // once a vendor starts collecting (IN_PROGRESS) it can no longer be cancelled.
  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelBusy(true);
    setError("");
    setMessage("");
    try {
      await api.put(`/bookings/${cancelTarget.bookingId}/cancel`);
      setMessage(`Booking #${cancelTarget.bookingId} cancelled.`);
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.error || "Could not cancel the booking.");
      setCancelTarget(null);
    } finally {
      setCancelBusy(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleBooking(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await api.post("/bookings", {
        categoryId: Number(form.categoryId),
        pickupDate: form.pickupDate,
        timeSlot: form.timeSlot,
        quantityKg: Number(form.quantityKg),
      });
      setMessage("Booking created successfully!");
      setForm({ categoryId: "", pickupDate: "", timeSlot: "MORNING", quantityKg: "" });
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  }

  // ---- derived ----
  const selectedCategory = categories.find(
    (c) => String(c.id) === String(form.categoryId)
  );
  const qty = parseFloat(form.quantityKg);
  const estimate =
    selectedCategory && !isNaN(qty) && qty > 0
      ? Number(selectedCategory.pricePerKg) * qty
      : null;

  const priceOf = (categoryId) => {
    const c = categories.find((x) => String(x.id) === String(categoryId));
    return c ? Number(c.pricePerKg) : null;
  };
  const nameOf = (categoryId) => {
    const c = categories.find((x) => String(x.id) === String(categoryId));
    return c ? c.name : "Waste pickup";
  };

  const activeBookings = bookings.filter(
    (b) => b.status !== "COMPLETED" && b.status !== "CANCELLED"
  );

  // Completed pickups are the ones a citizen can pay for.
  const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
  const amountOf = (b) => {
    const price = priceOf(b.categoryId);
    return price ? price * Number(b.quantityKg || 0) : 0;
  };

  // Recycled / CO2 totals now live in src/lib/impact.js and are rendered by
  // <ImpactPanel>, so the citizen and admin views can never drift apart.

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="portal-citizen min-h-screen">
      <CitizenHeader backTo={{ label: "👤 Profile", path: "/profile" }} />
      <EcoScanner role="CITIZEN" />

      <div className="mx-auto max-w-[1140px] px-4 pb-12 pt-7 sm:px-8">
        {/* ---- Greeting banner ---- */}
        <div className="mb-6 rounded-card bg-white px-6 py-6 shadow-card">
          <h1 className="m-0 text-2xl font-extrabold text-ink-900">
            Good day, {citizenName} 👋
          </h1>
          <p className="mb-0 mt-1.5 text-sm text-ink-400">
            Book a pickup and track its progress
          </p>
        </div>

        {/* ---- Environmental impact ---- */}
        <ImpactPanel bookings={bookings} />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* ---- LEFT: Book a pickup ----
              card-accented adds a gradient hairline along the top edge. Used
              only on the primary action card so the eye lands here first. */}
          <div className="card-accented p-6">
            <h2 className="mb-5 mt-0 text-[17px] font-bold text-ink-900">
              📋 Book a Pickup
            </h2>

            {message && (
              <div className="mb-3 rounded-lg bg-brand-100 px-3.5 py-2.5 text-sm text-brand-800">
                {message}
              </div>
            )}
            {error && (
              <div className="mb-3 rounded-lg bg-rose-100 px-3.5 py-2.5 text-sm text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={handleBooking}>
              <label htmlFor="categoryId" className="mb-1.5 mt-3.5 block text-[13px] font-semibold text-ink-700">
                Waste Category
              </label>
              <select
                id="categoryId"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
                className="input-base"
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (₹{c.pricePerKg}/kg)
                  </option>
                ))}
              </select>

              <label htmlFor="pickupDate" className="mb-1.5 mt-3.5 block text-[13px] font-semibold text-ink-700">
                Pickup Date
              </label>
              <input
                id="pickupDate"
                type="date"
                name="pickupDate"
                value={form.pickupDate}
                onChange={handleChange}
                min={today}
                required
                className="input-base"
              />

              <label htmlFor="timeSlot" className="mb-1.5 mt-3.5 block text-[13px] font-semibold text-ink-700">
                Time Slot
              </label>
              <select
                id="timeSlot"
                name="timeSlot"
                value={form.timeSlot}
                onChange={handleChange}
                className="input-base"
              >
                <option value="MORNING">Morning (8am – 12pm)</option>
                <option value="AFTERNOON">Afternoon (12pm – 4pm)</option>
                <option value="EVENING">Evening (4pm – 8pm)</option>
              </select>

              <label htmlFor="quantityKg" className="mb-1.5 mt-3.5 block text-[13px] font-semibold text-ink-700">
                Quantity (kg)
              </label>
              <input
                id="quantityKg"
                type="number"
                name="quantityKg"
                value={form.quantityKg}
                onChange={handleChange}
                min="0.1"
                step="0.1"
                placeholder="e.g. 5"
                required
                className="input-base"
              />

              <div className="mt-5 rounded-xl border border-dashed border-brand-300 bg-brand-50 px-4 py-3.5">
                {estimate !== null ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-ink-400">
                        {selectedCategory.name} · ₹{selectedCategory.pricePerKg}/kg × {qty} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="mt-1.5 text-sm font-semibold text-ink-700">
                        Estimated value
                      </span>
                      <span className="mt-1.5 text-xl font-extrabold text-brand-700">
                        ₹{estimate.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] text-ink-400">
                      Final amount confirmed after the vendor weighs your waste.
                    </div>
                  </>
                ) : (
                  <div className="text-center text-[12.5px] text-ink-400">
                    Select a category and quantity to see the estimated value
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-mesh mt-5 w-full py-3 text-[15px] font-bold
                           disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? "Booking…" : "Book Pickup →"}
              </button>
            </form>
          </div>

          {/* ---- RIGHT: Current pickups ---- */}
          <div className="rounded-card bg-white p-6 shadow-card">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="m-0 text-[17px] font-bold text-ink-900">🚚 Current Pickups</h2>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="rounded text-[12.5px] font-semibold text-accent-700 transition-colors
                           hover:text-accent-800 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
              >
                View history →
              </button>
            </div>

            {activeBookings.length === 0 ? (
              <p className="text-sm text-ink-400">
                No active pickups. Book one to get started!
              </p>
            ) : (
              <div className="flex flex-col gap-3.5">
                {activeBookings.map((b) => {
                  const price = priceOf(b.categoryId);
                  const value = price ? price * Number(b.quantityKg || 0) : null;
                  return (
                    <div
                      key={b.bookingId}
                      className="rounded-xl border border-surface-border bg-surface-soft p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-ink-900">
                            {b.categoryName || nameOf(b.categoryId)}
                          </div>
                          <div className="mt-0.5 text-xs text-ink-400">
                            {b.pickupDate} · {b.timeSlot} · {b.quantityKg} kg
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <StatusBadge status={b.status} />
                          {value !== null && (
                            <div className="mt-1.5 text-[13px] font-bold text-brand-700">
                              ₹{value.toFixed(0)}
                            </div>
                          )}
                        </div>
                      </div>

                      <ProgressTrack status={b.status} />

                      <div className="mt-2.5 flex items-center justify-between border-t border-surface-border pt-2.5">
                        <span className="text-[11px] font-semibold text-ink-300">
                          Booking #{b.bookingId}
                        </span>
                        <span className="text-[11px] text-ink-400">
                          {b.vendorId ? "✅ Vendor assigned" : "⏳ Awaiting vendor"}
                        </span>
                      </div>

                      {/* Cancel is offered only while the vendor hasn't started
                          collecting — matches the server rule (PENDING/CONFIRMED
                          only). Once IN_PROGRESS the button is gone. */}
                      {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="mt-2.5 w-full rounded-lg border border-rose-200 bg-white px-3 py-1.5
                                     text-[12px] font-semibold text-rose-600 transition-colors
                                     hover:border-rose-300 hover:bg-rose-50 focus:outline-none
                                     focus:ring-2 focus:ring-rose-500/40"
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ---- Payments: completed pickups ---- */}
        {completedBookings.length > 0 && (
          <div className="mt-6 rounded-card bg-white p-6 shadow-card">
            <h2 className="mb-1 mt-0 text-[17px] font-bold text-ink-900">
              💳 Payments
            </h2>
            <p className="mb-5 text-sm text-ink-400">
              Pay for your completed pickups. Amount is set from the weight the
              vendor recorded.
            </p>

            <div className="flex flex-col gap-3">
              {completedBookings.map((b) => {
                const paid = paymentByBooking[b.bookingId];
                const amount = amountOf(b);
                return (
                  <div
                    key={b.bookingId}
                    className="flex flex-wrap items-center justify-between gap-3
                               rounded-xl border border-surface-border bg-surface-soft p-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-ink-900">
                        {b.categoryName || nameOf(b.categoryId)} · {b.quantityKg} kg
                      </div>
                      <div className="mt-0.5 text-xs text-ink-400">
                        Booking #{b.bookingId} · {b.pickupDate}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg font-extrabold text-brand-700">
                          ₹{amount.toFixed(0)}
                        </div>
                        {paid && (
                          <div className="text-[11px] text-ink-400">
                            {paid.transactionId}
                          </div>
                        )}
                      </div>

                      {paid ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-100 px-3 py-1.5 text-[12px] font-bold text-brand-800">
                          ✓ Paid · {paid.method}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPayingBooking(b)}
                          className="btn-mesh whitespace-nowrap px-5 py-2 text-[13px]"
                        >
                          Pay ₹{amount.toFixed(0)}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Payment dialog */}
      {payingBooking && (
        <PaymentModal
          booking={payingBooking}
          amount={amountOf(payingBooking)}
          onClose={() => setPayingBooking(null)}
          onPaid={handlePaid}
        />
      )}

      {/* Cancel confirmation */}
      {cancelTarget && (
        <ConfirmDialog
          danger
          title="Cancel this booking?"
          message={`Booking #${cancelTarget.bookingId} (${
            cancelTarget.categoryName || nameOf(cancelTarget.categoryId)
          }) will be cancelled. This cannot be undone.`}
          confirmLabel={cancelBusy ? "Cancelling…" : "Yes, cancel it"}
          onConfirm={confirmCancel}
          onCancel={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}

/**
 * Four-stage progress rail.
 * Class strings are written out in full per branch rather than interpolated —
 * Tailwind only keeps classes it can literally see in the source.
 */
function ProgressTrack({ status }) {
  const currentIdx = STAGES.indexOf(status);

  return (
    <div className="mb-1 mt-4 flex">
      {STAGES.map((stage, i) => {
        const done = i <= currentIdx;
        return (
          <div key={stage} className="flex-1 text-center">
            <div className="relative h-3.5">
              {i > 0 && (
                <div
                  className={`absolute right-1/2 top-1.5 h-0.5 w-full ${
                    done ? "bg-brand-600" : "bg-slate-200"
                  }`}
                />
              )}
              <div
                className={`absolute left-1/2 top-[3px] h-[9px] w-[9px] -translate-x-1/2
                            rounded-full border-2 ${
                              done
                                ? "border-brand-600 bg-brand-600"
                                : "border-slate-300 bg-white"
                            }`}
              />
            </div>
            <div
              className={`mt-1.5 text-[9px] tracking-wide ${
                done ? "text-brand-700" : "text-ink-300"
              } ${i === currentIdx ? "font-bold" : "font-medium"}`}
            >
              {stage.replace("_", " ")}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CitizenDashboard;
