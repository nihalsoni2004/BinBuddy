import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import VendorHeader from '../../components/VendorHeader'
import { StatusBadge } from '../../components/AdminUI'
import EcoScanner from '../../components/EcoScanner'

export default function VendorDashboard() {
  const [requests, setRequests] = useState([])
  const [earnings, setEarnings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const navigate = useNavigate()

  const vendorId = localStorage.getItem('vendorId')
  const businessName = (localStorage.getItem('businessName') || '').replace(/\s*\(Demo\)$/i, '')

  const fetchRequests = useCallback(async () => {
    try {
       const url = filter === 'ALL'
        ? `/vendors/${vendorId}/requests`
        : `/vendors/${vendorId}/requests?status=${filter}`
      const response = await api.get(url)
      setRequests(response.data)
    } catch {
      setError('Failed to load requests')
    } finally {
      setLoading(false)
    }
  }, [filter, vendorId])

  const fetchEarnings = useCallback(async () => {
    try {
      const res = await api.get(`/payments/vendor/${vendorId}/earnings`)
      setEarnings(res.data)
    } catch {
      // earnings are secondary — don't block the dashboard if they fail
      console.error('Failed to load earnings')
    }
  }, [vendorId])

  useEffect(() => {
    if (!vendorId) {
      navigate('/signin')
      return
    }
    const refreshTimer = window.setTimeout(() => {
      fetchRequests()
      fetchEarnings()
    }, 0)
    return () => window.clearTimeout(refreshTimer)
  }, [filter, vendorId, navigate, fetchRequests, fetchEarnings])

  // Payment detail per completed booking, keyed by bookingId — for the cards.
  const jobByBooking = {}
  ;(earnings?.jobs || []).forEach((j) => { jobByBooking[j.bookingId] = j })

  const filters = ['ALL', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED']

  return (
    <div className="portal-vendor min-h-screen">

      <VendorHeader links={[{ label: '👤 Profile', to: '/vendor/profile' }]} />
      <EcoScanner role="VENDOR" />

      <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">

        {/* Welcome */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4
                        rounded-card bg-white px-6 py-6 shadow-card">
          <div>
            <h1 className="text-[22px] font-bold text-ink-900">
              Good day, {businessName || 'Vendor'} 👋
            </h1>
            <p className="mt-1 text-sm text-ink-400">
              Here are your assigned pickup requests
            </p>
          </div>
          <div className="flex gap-4">
            <SummaryCard value={requests.length} label="Total Assigned" />
            <SummaryCard
              value={requests.filter(r => r.status === 'PENDING').length}
              label="Pending"
            />
            <SummaryCard
              value={requests.filter(r => r.status === 'COMPLETED').length}
              label="Completed"
            />
          </div>
        </div>

        {/* Earnings summary */}
        {earnings && (
          <div className="mb-6 rounded-card bg-mesh-brand px-6 py-5 text-white shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[13px] font-semibold uppercase tracking-wide text-white/75">
                  Total Earned
                </div>
                <div className="mt-1 text-3xl font-extrabold">
                  ₹{Number(earnings.totalEarned || 0).toFixed(2)}
                </div>
                <div className="mt-0.5 text-[12px] text-white/75">
                  From {earnings.paidCount} paid pickup{earnings.paidCount === 1 ? '' : 's'}
                </div>
              </div>
              <div className="flex gap-3">
                <EarnChip value={earnings.paidCount} label="Paid" />
                <EarnChip value={earnings.unpaidCount} label="Awaiting payment" />
              </div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map(f => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setLoading(true)
                setError('')
                setFilter(f)
              }}
              className={
                filter === f
                  ? 'rounded-full bg-mesh-brand px-4 py-1.5 text-xs font-semibold text-white shadow-soft'
                  : 'rounded-full border-[1.5px] border-surface-border bg-white px-4 py-1.5 text-xs text-ink-500 transition-colors hover:border-brand-300 hover:text-brand-700'
              }
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading && (
          <div className="py-10 text-center text-ink-400">Loading requests...</div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
            {error}
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="rounded-card bg-white p-12 text-center
                          text-ink-400 shadow-soft">
            <div className="mb-3 text-5xl" aria-hidden="true">📭</div>
            <p>No requests found for this filter.</p>
          </div>
        )}

        {/* Request Cards */}
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {requests.map(req => (
            <div
              key={req.bookingId}
              className="flex flex-col gap-3 rounded-card bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-[15px] font-bold text-ink-900">
                  Booking #{req.bookingId}
                </div>
                <StatusBadge status={req.status} />
              </div>

              {req.status === 'COMPLETED' && (
                <div className="rounded-lg border border-surface-border bg-surface-soft px-3 py-2">
                  {jobByBooking[req.bookingId]?.paid ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                        ✓ Paid · {jobByBooking[req.bookingId].method}
                      </span>
                      <span className="text-[13px] font-bold text-brand-700">
                        ₹{Number(jobByBooking[req.bookingId].amount).toFixed(0)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        ⏳ Awaiting payment
                      </span>
                      {jobByBooking[req.bookingId] && (
                        <span className="text-[13px] font-bold text-amber-800">
                          ₹{Number(jobByBooking[req.bookingId].amount).toFixed(0)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <CardRow icon="📍" text={req.citizenName || 'N/A'} />
                <CardRow icon="🗑" text={req.categoryName || 'N/A'} />
                <CardRow
                  icon="📅"
                  text={
                    req.pickupDate
                      ? new Date(req.pickupDate).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })
                      : 'N/A'
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => navigate(`/vendor/requests/${req.bookingId}`)}
                className="btn-mesh mt-auto w-full py-2.5 text-[13px]"
              >
                View &amp; Update →
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

function SummaryCard({ value, label }) {
  return (
    <div className="min-w-[90px] rounded-xl border border-brand-200 bg-brand-50 px-5 py-3.5 text-center">
      <div className="text-2xl font-bold text-brand-700">{value}</div>
      <div className="mt-0.5 text-[11px] text-brand-800">{label}</div>
    </div>
  )
}

function EarnChip({ value, label }) {
  return (
    <div className="min-w-[92px] rounded-xl bg-white/15 px-4 py-2.5 text-center">
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="mt-0.5 text-[10.5px] text-white/80">{label}</div>
    </div>
  )
}

function CardRow({ icon, text }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-px shrink-0 text-sm" aria-hidden="true">{icon}</span>
      <span className="text-[13px] leading-relaxed text-ink-600">{text}</span>
    </div>
  )
}
