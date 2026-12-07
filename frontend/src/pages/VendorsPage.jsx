import { useState } from 'react';
import { useApiData } from '../hooks/useApiData';
import { vendorApi } from '../api/vendorApi';
import { PageHeader, StatGrid, StatCard, Card } from '../components/AdminUI';
import VendorDetailDialog from '../components/VendorDetailDialog';

function VendorsPage() {
  const { data: vendors, loading, error, refetch } = useApiData(vendorApi.getAll);
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);

  const handleToggle = async (vendor) => {
    setBusyId(vendor.id);
    try {
      if (vendor.active) {
        await vendorApi.suspend(vendor.id);
      } else {
        await vendorApi.activate(vendor.id);
      }
      await refetch();
      // Close the dialog after acting, so the admin sees the refreshed table
      // rather than a dialog still showing the old status.
      setSelected(null);
    } catch (err) {
      console.error('Toggle failed', err);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <div className="p-4 text-ink-500 sm:p-6 lg:p-8">Loading vendors...</div>;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-700 font-semibold">Something went wrong</h2>
          <p className="text-red-600 text-sm mt-1">{error.message || 'Failed to load vendors'}</p>
        </div>
      </div>
    );
  }

  const list = vendors || [];
  const activeCount = list.filter((v) => v.active).length;
  const pendingCount = list.length - activeCount;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <PageHeader
        icon="🚚"
        title="Vendors"
        subtitle="Approve or suspend waste collection vendors"
        tone="blue"
      />

      <StatGrid columns={3}>
        <StatCard icon="🚚" label="Total Vendors" value={list.length} tone="blue" />
        <StatCard icon="✅" label="Active" value={activeCount} tone="green" />
        <StatCard icon="⏳" label="Pending / Suspended" value={pendingCount} tone="amber" />
      </StatGrid>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-soft text-ink-500 text-left">
              <th className="px-4 py-3 font-medium">Business</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Email</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Service Area</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-400">
                  No vendors registered yet.
                </td>
              </tr>
            ) : (
              list.map((v) => (
                <tr
                  key={v.id}
                  className="border-t border-surface-border transition-colors hover:bg-surface-soft"
                >
                  {/* Business name is the affordance for opening details. A real
                      button rather than an onClick on the <tr>: rows aren't
                      focusable, so a clickable row is unreachable by keyboard. */}
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(v)}
                      className="rounded text-left font-medium text-ink-900 underline-offset-2
                                 transition-colors hover:text-brand-700 hover:underline
                                 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                      aria-label={`View details for ${v.businessName}`}
                    >
                      {v.businessName}
                    </button>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-ink-600">
                    {v.contactNumber || '—'}
                  </td>
                  <td className="hidden px-4 py-3 text-ink-600 md:table-cell">{v.email}</td>
                  <td className="hidden px-4 py-3 text-ink-600 lg:table-cell">
                    {v.serviceArea || '—'}
                  </td>
                  <td className="px-4 py-3"><ActiveBadge active={v.active} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(v)}
                        className="rounded-lg border border-surface-border px-3 py-1.5 text-[13px]
                                   font-semibold text-ink-600 transition-colors
                                   hover:border-brand-300 hover:text-brand-700
                                   focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(v)}
                        disabled={busyId === v.id}
                        className={`rounded-lg px-4 py-1.5 text-[13px] font-semibold text-white
                                    shadow-soft transition-all hover:shadow-card
                                    focus:outline-none focus:ring-2
                                    disabled:cursor-not-allowed disabled:opacity-50 ${
                                      v.active
                                        ? 'bg-mesh-rose focus:ring-rose-500/40'
                                        : 'bg-mesh-brand focus:ring-brand-500/40'
                                    }`}
                      >
                        {busyId === v.id ? '…' : v.active ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      {selected && (
        <VendorDetailDialog
          vendor={selected}
          busy={busyId === selected.id}
          onToggle={handleToggle}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function ActiveBadge({ active }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
        active ? 'bg-brand-100 text-brand-800' : 'bg-amber-100 text-amber-800'
      }`}
    >
      {active ? 'Active' : 'Pending'}
    </span>
  );
}

export default VendorsPage;
