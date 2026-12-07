import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import CitizenHeader from "../../components/CitizenHeader";
import { StatusBadge } from "../../components/AdminUI";

function CitizenProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", mobile: "", address: "" });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    await Promise.all([loadProfile(), loadBookings(), loadCategories(), loadPayments()]);
    setLoading(false);
  }

  async function loadPayments() {
    try {
      const res = await api.get("/payments/my");
      setPayments(res.data);
    } catch (err) {
      console.error("Failed to load payments", err);
    }
  }

  async function loadProfile() {
    try {
      const res = await api.get("/citizens/profile");
      setProfile(res.data);
      setForm({
        name: res.data.name || "",
        mobile: res.data.mobile || "",
        address: res.data.address || "",
      });
    } catch (err) {
      setError("Failed to load profile");
      console.error(err);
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

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSave(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      await api.put("/citizens/profile", form);
      setMessage("Profile updated successfully");
      setEditing(false);
      if (form.name) localStorage.setItem("citizenName", form.name);
      await loadProfile();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm({
      name: profile?.name || "",
      mobile: profile?.mobile || "",
      address: profile?.address || "",
    });
    setEditing(false);
    setError("");
  }

  function handleLogout() {
    localStorage.clear();
    navigate("/signin");
  }

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "numeric", month: "long", year: "numeric",
        })
      : "—";

  const priceOf = (categoryId) => {
    const c = categories.find((x) => String(x.id) === String(categoryId));
    return c ? Number(c.pricePerKg) : null;
  };
  const nameOf = (categoryId) => {
    const c = categories.find((x) => String(x.id) === String(categoryId));
    return c ? c.name : "Waste pickup";
  };

  const pastBookings = bookings.filter(
    (b) => b.status === "COMPLETED" || b.status === "CANCELLED"
  );
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const kgRecycled = completed.reduce((s, b) => s + Number(b.quantityKg || 0), 0);
  const earned = completed.reduce((s, b) => {
    const p = priceOf(b.categoryId);
    return s + (p ? p * Number(b.quantityKg || 0) : 0);
  }, 0);

  if (loading) {
    return (
      <div className="portal-citizen min-h-screen">
        <CitizenHeader backTo={{ label: "← Dashboard", path: "/dashboard" }} />
        <div className="mx-auto max-w-[1000px] px-4 pb-12 pt-7 sm:px-8">
          <p className="text-sm text-ink-400">Loading profile…</p>
        </div>
      </div>
    );
  }

  const initial = (profile?.name || "C").charAt(0).toUpperCase();

  return (
    <div className="portal-citizen min-h-screen">
      <CitizenHeader backTo={{ label: "← Dashboard", path: "/dashboard" }} />

      <div className="mx-auto max-w-[1000px] px-4 pb-12 pt-7 sm:px-8">
        {/* Banner */}
        <div className="mb-6 flex flex-col items-start gap-5 rounded-card bg-mesh-brand
                        px-6 py-6 shadow-card sm:flex-row sm:items-center sm:px-8">
          <div
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full
                       bg-white/25 text-3xl font-extrabold text-white"
            aria-hidden="true"
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="m-0 truncate text-2xl font-extrabold text-white">
              {profile?.name}
            </h1>
            <div className="mt-0.5 truncate text-[13.5px] text-white/85">
              {profile?.email}
            </div>
            <span className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90">
              ✅ Citizen
            </span>
          </div>
          <div className="flex gap-3.5">
            <div className="min-w-[92px] rounded-xl bg-white/15 px-4 py-3 text-center">
              <div className="text-[19px] font-extrabold text-white">{completed.length}</div>
              <div className="mt-0.5 text-[10.5px] text-white/85">Pickups done</div>
            </div>
            <div className="min-w-[92px] rounded-xl bg-white/15 px-4 py-3 text-center">
              <div className="text-[19px] font-extrabold text-white">{kgRecycled} kg</div>
              <div className="mt-0.5 text-[10.5px] text-white/85">Recycled</div>
            </div>
          </div>
        </div>

        {message && (
          <div className="mb-4 rounded-xl bg-brand-100 px-4 py-3 text-sm text-brand-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl bg-rose-100 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Personal details */}
          <div className="rounded-card bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="m-0 text-base font-bold text-ink-900">👤 Personal Details</h2>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="btn-secondary px-3.5 py-1.5 text-[13px] font-semibold"
                >
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave}>
                <label htmlFor="name" className="mb-1.5 mt-3 block text-[12.5px] font-semibold text-ink-700">
                  Full Name
                </label>
                <input
                  id="name"
                  className="input-base"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="mobile" className="mb-1.5 mt-3 block text-[12.5px] font-semibold text-ink-700">
                  Mobile Number
                </label>
                <input
                  id="mobile"
                  className="input-base"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                />

                <label htmlFor="address" className="mb-1.5 mt-3 block text-[12.5px] font-semibold text-ink-700">
                  Pickup Address
                </label>
                <textarea
                  id="address"
                  className="input-base min-h-[72px] resize-y"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House / street / area, city"
                />

                <div className="mt-5 flex gap-2.5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-mesh flex-1 disabled:cursor-not-allowed disabled:opacity-60
                               disabled:hover:translate-y-0"
                  >
                    {saving ? "Saving…" : "Save Changes"}
                  </button>
                  <button type="button" onClick={handleCancel} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <Row label="Full Name" value={profile?.name} />
                <Row label="Email Address" value={profile?.email} />
                <Row label="Mobile Number" value={profile?.mobile || "—"} />
                <Row label="Pickup Address" value={profile?.address || "—"} />
                <Row label="Member Since" value={formatDate(profile?.createdAt)} last />
              </>
            )}
          </div>

          {/* Account information */}
          <div className="rounded-card bg-white p-6 shadow-card">
            <h2 className="mb-4 mt-0 text-base font-bold text-ink-900">
              🔒 Account Information
            </h2>

            <InfoItem icon="🆔" label="Citizen ID" value={`#${profile?.citizenId}`} />
            <InfoItem icon="🔑" label="Role" value="Citizen" />
            <InfoItem icon="🛡️" label="Authentication" value="BCrypt Secured" />
            <InfoItem
              icon="💰"
              label="Total Value Recovered"
              value={`₹${earned.toFixed(0)}`}
              last
            />

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3
                            text-[12.5px] leading-relaxed text-amber-800">
              <strong>Tip:</strong> Keep your mobile number and pickup address
              up to date so vendors can reach you for collections.
            </div>
          </div>
        </div>

        {/* ---- Pickup history ---- */}
        <div className="mt-6 rounded-card bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="m-0 text-base font-bold text-ink-900">📜 Pickup History</h2>
            <span className="text-xs font-semibold text-ink-300">
              {pastBookings.length} {pastBookings.length === 1 ? "record" : "records"}
            </span>
          </div>

          {pastBookings.length === 0 ? (
            <p className="text-sm text-ink-400">
              Completed pickups will appear here once your bookings are finished.
            </p>
          ) : (
            <div className="min-w-0 overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Slot</th>
                    <th className="!text-right">Quantity</th>
                    <th className="!text-right">Value</th>
                    <th className="!text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastBookings.map((b) => {
                    const price = priceOf(b.categoryId);
                    const value = price ? price * Number(b.quantityKg || 0) : null;
                    return (
                      <tr key={b.bookingId}>
                        <td className="font-bold !text-ink-900">#{b.bookingId}</td>
                        <td>{b.categoryName || nameOf(b.categoryId)}</td>
                        <td>{b.pickupDate}</td>
                        <td>{b.timeSlot}</td>
                        <td className="text-right">{b.quantityKg} kg</td>
                        <td className="text-right font-bold !text-brand-700">
                          {value !== null && b.status === "COMPLETED"
                            ? `₹${value.toFixed(0)}`
                            : "—"}
                        </td>
                        <td className="text-right">
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---- Payment history ---- */}
        <div className="mt-6 rounded-card bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="m-0 text-base font-bold text-ink-900">💳 Payment History</h2>
            <span className="text-xs font-semibold text-ink-300">
              {payments.length} {payments.length === 1 ? "payment" : "payments"}
            </span>
          </div>

          {payments.length === 0 ? (
            <p className="text-sm text-ink-400">
              No payments yet. Pay for a completed pickup from your dashboard and
              it will appear here.
            </p>
          ) : (
            <div className="min-w-0 overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Booking</th>
                    <th>Category</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th className="!text-right">Amount</th>
                    <th className="!text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.paymentId}>
                      <td className="font-mono !text-[12px] !text-ink-500">{p.transactionId}</td>
                      <td className="font-bold !text-ink-900">#{p.bookingId}</td>
                      <td>{p.categoryName || "—"}</td>
                      <td>
                        <span className="inline-block whitespace-nowrap rounded-full bg-accent-100 px-2.5 py-1 text-[11px] font-bold text-accent-700">
                          {p.method || "—"}
                        </span>
                      </td>
                      <td>{formatDate(p.paidAt)}</td>
                      <td className="text-right font-bold !text-brand-700">
                        ₹{Number(p.amount).toFixed(2)}
                      </td>
                      <td className="text-right">
                        <span className="inline-block whitespace-nowrap rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="mt-6 rounded-card bg-white p-6 shadow-card">
          <h2 className="mb-4 mt-0 text-base font-bold text-ink-900">⚡ Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="btn-primary"
            >
              📋 Book a Pickup
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-lg bg-accent-700 px-5 py-2.5 text-sm font-semibold text-white
                         shadow-soft transition-all hover:bg-accent-800 hover:shadow-card
                         focus:outline-none focus:ring-2 focus:ring-accent-500/40"
            >
              🚚 Current Pickups
            </button>
            <button type="button" onClick={handleLogout} className="btn-danger">
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, last }) {
  return (
    <div
      className={`flex items-start justify-between gap-4 py-3 ${
        last ? "" : "border-b border-surface-border"
      }`}
    >
      <span className="text-[13.5px] text-ink-400">{label}</span>
      <span className="text-right text-[13.5px] font-semibold text-ink-900">{value}</span>
    </div>
  );
}

function InfoItem({ icon, label, value, last }) {
  return (
    <div
      className={`flex items-start gap-3 py-3 ${
        last ? "" : "border-b border-surface-border"
      }`}
    >
      <span className="text-base" aria-hidden="true">{icon}</span>
      <div className="min-w-0">
        <div className="text-[11.5px] text-ink-400">{label}</div>
        <div className="mt-px text-sm font-semibold text-ink-900">{value}</div>
      </div>
    </div>
  );
}

export default CitizenProfile;
