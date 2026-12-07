import { useState } from 'react';
import { useApiData } from '../hooks/useApiData';
import { bookingApi } from '../api/bookingApi';
import { vendorApi } from '../api/vendorApi';
import { reportsApi } from '../api/reportsApi';
import { PageHeader, StatGrid, StatCard, StatusBadge, Card } from '../components/AdminUI';

function BookingsPage() {
  const { data: bookings, loading, error, refetch } = useApiData(bookingApi.getAll);
  const { data: vendors } = useApiData(vendorApi.getAll);
  const { data: transactions } = useApiData(reportsApi.getTransactions);
  const [selectedVendor, setSelectedVendor] = useState({});
  const [busyId, setBusyId] = useState(null);

  const activeVendors = (vendors || []).filter((v) => v.active);

  // Payment per booking, so the admin can see which completed jobs are paid.
  const paymentByBooking = {};
  (transactions || []).forEach((t) => { paymentByBooking[t.bookingId] = t; });

  const handleAssign = async (bookingId) => {
    const vendorId = selectedVendor[bookingId];
    if (!vendorId) return;
    setBusyId(bookingId);
    try {
      await bookingApi.assign(bookingId, vendorId);
      await refetch();
    } catch (err) {
      console.error('Assign failed', err);
    } finally {
      setBusyId(null);
    }
  };

  const vendorName = (id) => {
    const v = (vendors || []).find((x) => x.id === id);
    return v ? v.businessName : `Vendor #${id}`;
  };

  if (loading) {
    return <div className="p-4 text-ink-500 sm:p-6 lg:p-8">Loading bookings...</div>;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-700 font-semibold">Something went wrong</h2>
          <p className="text-red-600 text-sm mt-1">{error.message || 'Failed to load bookings'}</p>
        </div>
      </div>
    );
  }

  const list = bookings || [];
  const unassigned = list.filter((b) => !b.vendorId).length;
  const completed = list.filter((b) => b.status === 'COMPLETED').length;
  const revenue = (transactions || [])
    .filter((t) => t.status === 'SUCCESS')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageHeader
        icon="📋"
        title="Bookings"
        subtitle="View all pickup bookings, assign vendors and track payments"
        tone="teal"
      />

      <StatGrid columns={4}>
        <StatCard icon="📦" label="Total Bookings" value={list.length} tone="teal" />
        <StatCard icon="⏳" label="Unassigned" value={unassigned} tone="amber" />
        <StatCard icon="✅" label="Completed" value={completed} tone="green" />
        <StatCard icon="💰" label="Revenue Collected" value={`₹${revenue.toFixed(0)}`} tone="green" />
      </StatGrid>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-soft text-ink-500 text-left">
              <th className="px-4 py-3 font-medium">Citizen</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Category</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell">Pickup Date</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Qty (kg)</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Vendor</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-400">No bookings yet.</td>
              </tr>
            ) : (
              list.map((b) => (
                <tr key={b.bookingId} className="border-t border-surface-border hover:bg-surface-soft transition-colors">
                  <td className="px-4 py-3 font-medium text-ink-900">{b.citizenName}</td>
                  <td className="hidden px-4 py-3 text-ink-600 md:table-cell">{b.categoryName}</td>
                  <td className="hidden px-4 py-3 text-ink-600 sm:table-cell">{b.pickupDate}</td>
                  <td className="hidden px-4 py-3 text-ink-600 lg:table-cell">{b.quantityKg}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3"><PaymentCell booking={b} payment={paymentByBooking[b.bookingId]} /></td>
                  <td className="px-4 py-3">
                    {b.vendorId ? (
                      <span className="text-green-700 font-medium">{vendorName(b.vendorId)}</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedVendor[b.bookingId] || ''}
                          onChange={(e) =>
                            setSelectedVendor({ ...selectedVendor, [b.bookingId]: e.target.value })
                          }
                          className="border border-surface-border rounded-lg px-2 py-1 text-sm"
                        >
                          <option value="">Select vendor…</option>
                          {activeVendors.map((v) => (
                            <option key={v.id} value={v.id}>{v.businessName}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAssign(b.bookingId)}
                          disabled={!selectedVendor[b.bookingId] || busyId === b.bookingId}
                          className="rounded-lg bg-mesh-accent px-3.5 py-1.5 text-[13px]
                                     font-semibold text-white shadow-soft transition-all
                                     hover:shadow-card focus:outline-none
                                     focus:ring-2 focus:ring-accent-500/40
                                     disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {busyId === b.bookingId ? '…' : 'Assign'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/**
 * Payment status for one booking in the admin table.
 * Only completed bookings can be paid, so anything else shows a neutral dash.
 */
function PaymentCell({ booking, payment }) {
  if (booking.status !== 'COMPLETED') {
    return <span className="text-ink-300">—</span>;
  }
  if (payment) {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="inline-block w-fit whitespace-nowrap rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-800">
          ✓ Paid · {payment.method}
        </span>
        <span className="text-[11px] font-semibold text-ink-500">
          ₹{Number(payment.amount).toFixed(0)} · {payment.transactionId}
        </span>
      </div>
    );
  }
  return (
    <span className="inline-block whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
      ⏳ Unpaid
    </span>
  );
}

export default BookingsPage;
