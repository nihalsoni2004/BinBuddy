import { useEffect, useRef } from 'react';

/**
 * Read-only detail view for a single vendor, opened from the admin Vendors table.
 *
 * Every field shown here already arrives in the existing
 * GET /api/admin/vendors response — the table simply didn't display it. No new
 * endpoint was needed, which is worth knowing if anyone asks why there's no
 * corresponding backend change in the commit.
 *
 * The activate/suspend action is repeated here so the admin doesn't have to
 * close the dialog, find the row again, and click a second button.
 */
export default function VendorDetailDialog({ vendor, busy, onToggle, onClose }) {
  const closeRef = useRef(null);

  // Escape to close, and move focus into the dialog on open. Without this the
  // keyboard user's focus stays on the table row behind the overlay.
  useEffect(() => {
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!vendor) return null;

  const initial = (vendor.businessName || 'V').charAt(0).toUpperCase();

  const memberSince = vendor.createdAt
    ? new Date(vendor.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '—';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="vendor-detail-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-white shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-4 rounded-t-card bg-mesh-brand p-6">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl
                       bg-white/25 text-2xl font-extrabold text-white"
            aria-hidden="true"
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h2
              id="vendor-detail-title"
              className="m-0 break-words text-xl font-extrabold text-white"
            >
              {vendor.businessName}
            </h2>
            <p className="mb-0 mt-1 break-all text-[13px] text-white/85">{vendor.email}</p>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-[11px] font-bold ${
                vendor.active
                  ? 'bg-white/25 text-white'
                  : 'bg-amber-400/30 text-amber-50'
              }`}
            >
              {vendor.active ? '✅ Active' : '⏳ Pending approval'}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close vendor details"
            className="shrink-0 rounded-lg p-1.5 text-xl leading-none text-white/80
                       transition-colors hover:bg-white/15 hover:text-white
                       focus:outline-none focus:ring-2 focus:ring-white/70"
          >
            ×
          </button>
        </div>

        {/* Details */}
        <div className="p-6">
          <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-0 sm:grid-cols-2">
            <Field label="Vendor ID" value={`#${vendor.id}`} />
            <Field label="Contact Number" value={vendor.contactNumber || '—'} mono />
            <Field label="Service Area" value={vendor.serviceArea || '—'} />
            <Field label="Member Since" value={memberSince} />
            <Field
              label="Account Status"
              value={vendor.active ? 'Active — can log in' : 'Pending admin approval'}
            />
            <Field label="Role" value="Vendor" />
          </dl>

          <div className="mt-5 rounded-xl border border-surface-border bg-surface-soft px-4 py-3
                          text-[13px] leading-relaxed text-ink-500">
            {vendor.active
              ? 'This vendor can sign in and receive pickup assignments. Suspending them blocks login immediately; existing bookings are not reassigned automatically.'
              : 'This vendor cannot sign in until approved. Activating them allows login and makes them available for booking assignment.'}
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              Close
            </button>
            <button
              type="button"
              onClick={() => onToggle(vendor)}
              disabled={busy}
              className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-soft
                          transition-all hover:shadow-card focus:outline-none focus:ring-2
                          disabled:cursor-not-allowed disabled:opacity-50 ${
                            vendor.active
                              ? 'bg-mesh-rose focus:ring-rose-500/40'
                              : 'bg-mesh-brand focus:ring-brand-500/40'
                          }`}
            >
              {busy ? 'Working…' : vendor.active ? 'Suspend vendor' : 'Activate vendor'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, mono = false }) {
  return (
    <div className="border-b border-surface-border py-3 last:border-b-0">
      <dt className="text-[11px] uppercase tracking-wide text-ink-400">{label}</dt>
      <dd
        className={`m-0 mt-1 break-words text-sm font-medium text-ink-900 ${
          mono ? 'tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
