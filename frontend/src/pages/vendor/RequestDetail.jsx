import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import VendorHeader from '../../components/VendorHeader'
import { StatusBadge } from '../../components/AdminUI'

const STAGES = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED']

export default function RequestDetail() {
  const { bookingId: id } = useParams()
  const navigate = useNavigate()
  const vendorId = localStorage.getItem('vendorId')

  const [booking, setBooking] = useState(null)
  const [collection, setCollection] = useState(null)
  const [payment, setPayment] = useState(null) // this booking's payment, if any
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [collectMsg, setCollectMsg] = useState('')
  const [collectForm, setCollectForm] = useState({
    wasteType: '', wasteWeightKg: '', notes: ''
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const bookRes = await api.get(
        `/vendors/${vendorId}/requests`
      )
      const found = bookRes.data.find(b => b.bookingId === parseInt(id))
      if (!found) {
        setError('Booking not found or not assigned to you')
        setLoading(false)
        return
      }
      setBooking(found)
      try {
        const colRes = await api.get(
          `/collections/booking/${id}`
        )
        setCollection(colRes.data)
      } catch { /* no collection yet */ }
      try {
        // The vendor's earnings feed carries the payment state of each of
        // their completed jobs. Pull it and pick out this booking's payment.
        const earnRes = await api.get(`/payments/vendor/${vendorId}/earnings`)
        const job = (earnRes.data?.jobs || []).find(
          j => j.bookingId === parseInt(id)
        )
        setPayment(job || null)
      } catch { /* earnings unavailable — payment panel just won't show */ }
    } catch {
      setError('Failed to load booking details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!vendorId) { navigate('/signin'); return }
    fetchData()
  }, [])

  const getNextStatus = (current) => {
    const map = {
      PENDING: 'CONFIRMED',
      CONFIRMED: 'IN_PROGRESS',
      IN_PROGRESS: 'COMPLETED'
    }
    return map[current] || null
  }

  const handleStatusUpdate = async () => {
    setStatusMsg('')
    setError('')
    const next = getNextStatus(booking.status)
    if (!next) return
    try {
      await api.put(
        `/vendors/${vendorId}/requests/${id}/status`,
        { status: next }
      )
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Status update failed')
      return
    }
    // PUT succeeded — show success, then refresh in the background
    setStatusMsg(`Status updated to ${next.replace('_', ' ')} ✓`)
    try {
      await fetchData()
    } catch {
      /* update already saved; ignore refetch hiccups */
    }
  }

  const handleRecordCollection = async () => {
    setCollectMsg('')
    if (!collectForm.wasteType || !collectForm.wasteWeightKg) {
      setCollectMsg('Waste type and weight are required')
      return
    }
    try {
      const res = await api.post(
        `/collections/${vendorId}`,
        {
          bookingId: parseInt(id),
          ...collectForm,
          wasteWeightKg: parseFloat(collectForm.wasteWeightKg)
        }
      )
      setCollection(res.data)
      setCollectMsg('Collection recorded successfully ✓')
    } catch (err) {
      setCollectMsg(err.response?.data?.message || 'Failed to record collection')
    }
  }

  const wasteCategories = [
    'Organic', 'Recyclable', 'Hazardous', 'E-Waste', 'Bulk Waste', 'General Waste'
  ]

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-400">
        Loading...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-3 text-rose-700">
          {error}
        </div>
        <button
          type="button"
          onClick={() => navigate('/vendor/dashboard')}
          className="btn-primary"
        >
          ← Back to Dashboard
        </button>
      </div>
    )
  }

  const nextStatus = getNextStatus(booking?.status)

  return (
    <div className="portal-vendor min-h-screen">

      <VendorHeader
        links={[
          { label: '← Dashboard', to: '/vendor/dashboard' },
          { label: '👤 Profile', to: '/vendor/profile' },
        ]}
        showLogout={false}
      />

      <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6">
        <h2 className="mb-6 text-[22px] font-bold text-ink-900">
          Booking #{id} — Details
        </h2>

        <div className="grid gap-5 lg:grid-cols-2">

          {/* Booking Info */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-ink-900">📋 Booking Information</h3>
              <StatusBadge status={booking.status} />
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <InfoItem label="Booking ID" value={`#${booking.bookingId}`} />
              <InfoItem label="Waste Category" value={booking.categoryName || 'N/A'} />
              <InfoItem label="Customer" value={booking.citizenName || 'N/A'} />
              <InfoItem
                label="Preferred Date"
                value={
                  booking.pickupDate
                    ? new Date(booking.pickupDate).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })
                    : 'N/A'
                }
              />
              <InfoItem label="Quantity" value={`${booking.quantityKg ?? '—'} kg`} />
              <InfoItem label="Time Slot" value={booking.timeSlot || 'N/A'} />
              <InfoItem
                label="Created At"
                value={
                  booking.createdAt
                    ? new Date(booking.createdAt).toLocaleDateString('en-IN')
                    : 'N/A'
                }
              />
              <InfoItem label="Citizen ID" value={booking.citizenId || 'N/A'} />
            </div>
          </div>

          {/* Customer contact — the vendor has to physically reach this person,
              so the address and a tappable phone number belong together in one
              block rather than scattered through the booking fields. */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card lg:col-span-2">
            <h3 className="text-base font-bold text-ink-900">📞 Customer Contact</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <InfoItem label="Name" value={booking.citizenName || 'N/A'} />

              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] uppercase tracking-wide text-ink-400">
                  Contact Number
                </span>
                {booking.citizenMobile ? (
                  // tel: link — on a phone this dials directly, which is the
                  // whole point: the vendor is standing outside the building.
                  <a
                    href={`tel:${booking.citizenMobile}`}
                    className="w-fit rounded text-sm font-semibold tabular-nums text-brand-700
                               underline-offset-2 hover:underline
                               focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  >
                    {booking.citizenMobile}
                  </a>
                ) : (
                  <span className="text-sm font-medium text-ink-400">
                    Not provided
                  </span>
                )}
              </div>

              <InfoItem
                label="Pickup Address"
                value={booking.citizenAddress || 'Not provided'}
              />
            </div>

            {!booking.citizenMobile && (
              <p className="m-0 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5
                            text-[13px] text-amber-800">
                This customer hasn't added a mobile number to their profile. You
                may need to contact the admin to reach them.
              </p>
            )}
          </div>

          {/* Status Update */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card">
            <h3 className="text-base font-bold text-ink-900">🔄 Update Status</h3>

            <div className="relative flex items-start justify-between">
              {STAGES.map((s, i) => {
                const currentIdx = STAGES.indexOf(booking.status)
                const isDone = i <= currentIdx
                return (
                  <div
                    key={s}
                    className="relative flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div
                      className={`z-10 flex h-7 w-7 items-center justify-center rounded-full
                                  text-xs font-bold ${
                                    isDone
                                      ? 'bg-brand-600 text-white'
                                      : 'bg-slate-200 text-ink-300'
                                  }`}
                    >
                      {isDone ? '✓' : i + 1}
                    </div>
                    <div
                      className={`text-center text-[10px] ${
                        isDone ? 'font-semibold text-brand-700' : 'font-normal text-ink-300'
                      }`}
                    >
                      {s.replace('_', ' ')}
                    </div>
                    {i < 3 && (
                      <div
                        className={`absolute left-1/2 top-3.5 z-0 h-0.5 w-full ${
                          i < currentIdx ? 'bg-brand-600' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            {statusMsg && <Banner text={statusMsg} />}

            {nextStatus ? (
              <div>
                <p className="mb-3 text-sm text-ink-600">
                  Next action: Move to <strong>{nextStatus.replace('_', ' ')}</strong>
                </p>
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  className="btn-mesh w-full py-3"
                >
                  Mark as {nextStatus.replace('_', ' ')} →
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3
                              text-center text-sm text-brand-800">
                {booking.status === 'COMPLETED'
                  ? '✅ This booking is completed.'
                  : '❌ This booking is cancelled.'}
              </div>
            )}
          </div>

          {/* Record Collection */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card lg:col-span-2">
            <h3 className="text-base font-bold text-ink-900">⚖ Record Collection Details</h3>

            {collection ? (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  <InfoItem label="Waste Type" value={collection.wasteType} />
                  <InfoItem label="Weight Collected" value={`${collection.wasteWeightKg} kg`} />
                  <InfoItem
                    label="Collected At"
                    value={new Date(collection.collectedAt).toLocaleDateString('en-IN')}
                  />
                  <InfoItem label="Notes" value={collection.notes || '—'} />
                </div>
                <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5
                                text-center text-[13px] text-brand-800">
                  ✅ Collection already recorded
                </div>
              </div>
            ) : (
              <div>
                <p className="text-[13px] text-ink-400">
                  Record the waste details after completing the pickup.
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
                    <label htmlFor="wasteType" className="text-[13px] font-semibold text-ink-700">
                      Waste Type *
                    </label>
                    <select
                      id="wasteType"
                      className="input-base"
                      value={collectForm.wasteType}
                      onChange={e => setCollectForm({ ...collectForm, wasteType: e.target.value })}
                    >
                      <option value="">Select waste type</option>
                      {wasteCategories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
                    <label htmlFor="wasteWeightKg" className="text-[13px] font-semibold text-ink-700">
                      Weight (kg) *
                    </label>
                    <input
                      id="wasteWeightKg"
                      className="input-base"
                      type="number"
                      min="0.1"
                      step="0.1"
                      placeholder="e.g. 5.5"
                      value={collectForm.wasteWeightKg}
                      onChange={e => setCollectForm({ ...collectForm, wasteWeightKg: e.target.value })}
                    />
                  </div>
                  <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
                    <label htmlFor="notes" className="text-[13px] font-semibold text-ink-700">
                      Notes
                    </label>
                    <input
                      id="notes"
                      className="input-base"
                      type="text"
                      placeholder="Optional notes"
                      value={collectForm.notes}
                      onChange={e => setCollectForm({ ...collectForm, notes: e.target.value })}
                    />
                  </div>
                </div>

                {collectMsg && <div className="mt-3"><Banner text={collectMsg} /></div>}

                <button
                  type="button"
                  onClick={handleRecordCollection}
                  className="btn-mesh mt-3 py-3"
                >
                  Save Collection Details →
                </button>
              </div>
            )}
          </div>

          {/* Payment — only relevant once the pickup is completed */}
          {booking.status === 'COMPLETED' && (
            <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card lg:col-span-2">
              <h3 className="text-base font-bold text-ink-900">💳 Payment</h3>

              {payment && payment.paid ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoItem label="Amount Paid" value={`₹${Number(payment.amount).toFixed(2)}`} />
                    <InfoItem label="Payment Method" value={payment.method || '—'} />
                    <InfoItem label="Transaction ID" value={payment.transactionId || '—'} />
                    <InfoItem
                      label="Paid On"
                      value={
                        payment.paidAt
                          ? new Date(payment.paidAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'long', year: 'numeric'
                            })
                          : '—'
                      }
                    />
                  </div>
                  <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5
                                  text-center text-[13px] text-brand-800">
                    ✅ Customer has paid for this pickup
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3
                                rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                  <span className="text-[13px] text-amber-800">
                    ⏳ Awaiting customer payment.
                  </span>
                  {payment && (
                    <span className="text-sm font-bold text-amber-900">
                      Amount due: ₹{Number(payment.amount).toFixed(2)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] uppercase tracking-wide text-ink-400">{label}</span>
      <span className="text-sm font-medium text-ink-900">{value}</span>
    </div>
  )
}

/**
 * Success / error banner.
 * The original decided success by checking whether the message contained "✓",
 * which is fragile but is the existing contract — both call sites build their
 * strings that way. Kept as-is deliberately; changing it is a behaviour change
 * and belongs in a separate commit.
 */
function Banner({ text }) {
  const ok = text.includes('✓')
  return (
    <div
      className={`rounded-lg border px-3.5 py-2.5 text-[13px] ${
        ok
          ? 'border-brand-200 bg-brand-50 text-brand-800'
          : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      {text}
    </div>
  )
}
