import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import VendorHeader from '../../components/VendorHeader'

export default function VendorProfile() {
  const [vendor, setVendor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const vendorId = localStorage.getItem('vendorId')

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const res = await api.get(
        `/vendors/${vendorId}/profile`
      )
      setVendor(res.data)
    } catch {
      setError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!vendorId) { navigate('/signin'); return }
    fetchProfile()
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    navigate('/signin')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-400">
        Loading profile...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-3 text-rose-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="portal-vendor min-h-screen">

      <VendorHeader links={[{ label: '← Dashboard', to: '/vendor/dashboard' }]} />

      <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6">

        {/* Profile Header */}
        <div className="mb-6 flex flex-col items-start gap-6 rounded-card bg-mesh-brand
                        p-8 text-white shadow-card sm:flex-row sm:items-center">
          <div
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full
                       bg-white/25 text-[32px] font-bold text-white"
            aria-hidden="true"
          >
            {vendor?.businessName?.charAt(0).toUpperCase() || 'V'}
          </div>
          <div className="min-w-0">
            <h1 className="mb-1 truncate text-2xl font-bold">{vendor?.businessName}</h1>
            <p className="mb-2 truncate text-sm text-white/75">{vendor?.email}</p>
            <span
              className={
                vendor?.active
                  ? 'rounded-full bg-white/20 px-3 py-1 text-xs text-white'
                  : 'rounded-full bg-amber-400/30 px-3 py-1 text-xs text-amber-100'
              }
            >
              {vendor?.active ? '✅ Active' : '⏳ Pending Approval'}
            </span>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">

          {/* Business Details */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card">
            <h3 className="text-base font-bold text-ink-900">🏢 Business Details</h3>
            <div className="flex flex-col">
              <DetailItem label="Business Name" value={vendor?.businessName || '—'} />
              <DetailItem label="Email Address" value={vendor?.email || '—'} />
              <DetailItem label="Contact Number" value={vendor?.contactNumber || '—'} />
              <DetailItem label="Service Area" value={vendor?.serviceArea || '—'} />
              <DetailItem
                label="Account Status"
                value={vendor?.active ? 'Active' : 'Pending Admin Approval'}
              />
              <DetailItem
                label="Member Since"
                value={
                  vendor?.createdAt
                    ? new Date(vendor.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })
                    : '—'
                }
                last
              />
            </div>
          </div>

          {/* Account Info */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card">
            <h3 className="text-base font-bold text-ink-900">🔐 Account Information</h3>
            <div className="flex flex-col">
              <InfoRow icon="🆔" label="Vendor ID" value={`#${vendor?.id}`} />
              <InfoRow icon="🔑" label="Role" value="Vendor" />
              <InfoRow icon="🛡" label="Authentication" value="BCrypt Secured" />
              <InfoRow icon="🌐" label="API Access" value="REST API — Port 8080" last />
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3
                            text-[13px] leading-relaxed text-amber-800">
              <strong>Note:</strong> To update your profile details or change your
              password, please contact the system administrator.
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card lg:col-span-2">
            <h3 className="text-base font-bold text-ink-900">⚡ Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/vendor/dashboard')}
                className="btn-primary"
              >
                📋 View Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('/vendor/dashboard')}
                className="rounded-lg bg-accent-700 px-5 py-2.5 text-sm font-semibold text-white
                           shadow-soft transition-all hover:bg-accent-800 hover:shadow-card
                           focus:outline-none focus:ring-2 focus:ring-accent-500/40"
              >
                🔄 My Assigned Requests
              </button>
              <button type="button" onClick={handleLogout} className="btn-danger">
                🚪 Logout
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function DetailItem({ label, value, last }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 py-3 ${
        last ? '' : 'border-b border-surface-border'
      }`}
    >
      <span className="text-[13px] text-ink-400">{label}</span>
      <span className="text-right text-sm font-medium text-ink-900">{value}</span>
    </div>
  )
}

function InfoRow({ icon, label, value, last }) {
  return (
    <div
      className={`flex items-center gap-3.5 py-3 ${
        last ? '' : 'border-b border-surface-border'
      }`}
    >
      <span className="w-8 text-center text-xl" aria-hidden="true">{icon}</span>
      <div className="min-w-0">
        <div className="text-[11px] text-ink-400">{label}</div>
        <div className="mt-0.5 text-sm font-medium text-ink-900">{value}</div>
      </div>
    </div>
  )
}
