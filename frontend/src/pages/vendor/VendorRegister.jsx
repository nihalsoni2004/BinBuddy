import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
// Shared client rather than raw axios: the base URL is configurable and lives
// in one place. See src/api/axios.js.
import api from '../../api/axios'

export default function VendorRegister() {
  const [form, setForm] = useState({
    businessName: '',
    email: '',
    password: '',
    contactNumber: '',
    serviceArea: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleRegister = async () => {
    setError('')
    setSuccess('')
    if (!form.businessName || !form.email || !form.password) {
      setError('Business name, email and password are required')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      await api.post('/vendors/register', form)
      setSuccess('Registration successful! Wait for admin approval, then login.')
      setTimeout(() => navigate('/signin'), 3000)
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <div className="flex w-full max-w-[900px] flex-col overflow-hidden rounded-card
                      bg-white shadow-card md:flex-row">

        {/* Left Panel
            The content is centred as one block. This panel stretches to match
            the form's height, so pinning the stats to the bottom edge (with an
            auto top margin) opened a large dead gap in the middle whenever the
            form was tall. Centring keeps it deliberate at any form length. */}
        <div className="flex flex-col justify-center gap-4 bg-mesh-brand p-10 text-white
                        md:basis-[340px] md:shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              className="rounded-lg bg-white/20 px-2.5 py-1.5 text-lg"
              aria-hidden="true"
            >
              ♻
            </span>
            <span className="text-sm font-bold tracking-widest">BINBUDDY</span>
          </div>

          <div className="w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] tracking-widest">
            🚛 VENDOR PORTAL
          </div>

          <h2 className="mt-2 text-[22px] font-bold leading-snug">
            Join our network<br />of waste collectors.
          </h2>

          <p className="text-[13px] leading-relaxed text-white/75">
            Register as a vendor to start receiving waste pickup assignments
            in your service area.
          </p>

          <div className="mt-2 flex flex-col gap-3">
            <Step n="1" text="Fill in your business details" />
            <Step n="2" text="Wait for admin approval" />
            <Step n="3" text="Login and start accepting jobs" />
          </div>

          <div className="mt-4 flex gap-8 border-t border-white/20 pt-5">
            <div>
              <div className="text-[22px] font-bold"></div>
              <div className="text-[11px] text-white/65">Active vendors</div>
            </div>
            <div>
              <div className="text-[22px] font-bold"></div>
              <div className="text-[11px] text-white/65">Waste categories</div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-1 flex-col justify-center gap-4 p-8 sm:p-10">
          <h2 className="text-[26px] font-bold text-ink-900">Create account</h2>
          <p className="-mt-2 text-sm text-ink-400">
            Register your waste collection business
          </p>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[13px] text-brand-800">
              {success}
            </div>
          )}

          <Field
            id="businessName"
            label="Business Name *"
            icon="🏢"
            type="text"
            name="businessName"
            placeholder="Your business name"
            value={form.businessName}
            onChange={handleChange}
          />

          <Field
            id="email"
            label="Email Address *"
            icon="✉"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
          />

          <Field
            id="password"
            label="Password *"
            icon="🔒"
            type="password"
            name="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange}
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <Field
              id="contactNumber"
              label="Contact Number"
              icon="📞"
              type="text"
              name="contactNumber"
              placeholder="9999999999"
              value={form.contactNumber}
              onChange={handleChange}
            />
            <Field
              id="serviceArea"
              label="Service Area"
              icon="📍"
              type="text"
              name="serviceArea"
              placeholder="e.g. Bangalore South"
              value={form.serviceArea}
              onChange={handleChange}
            />
          </div>

          <button
            type="button"
            onClick={handleRegister}
            disabled={loading}
            className="btn-mesh mt-1 py-3.5 text-[15px]
                       disabled:cursor-not-allowed disabled:bg-none disabled:bg-ink-300
                       disabled:shadow-none disabled:hover:translate-y-0"
          >
            {loading ? 'Registering...' : 'Create Account →'}
          </button>

          <p className="text-center text-[13px] text-ink-400">
            Already have an account?{' '}
            <Link to="/signin" className="font-semibold text-brand-700 no-underline hover:text-brand-800">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}

function Step({ n, text }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-white/90">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full
                       bg-white/25 text-xs font-bold">
        {n}
      </span>
      <span>{text}</span>
    </div>
  )
}

function Field({ id, label, icon, ...inputProps }) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink-700">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-surface-border
                      bg-surface-soft px-3 transition-colors focus-within:border-brand-600
                      focus-within:ring-2 focus-within:ring-brand-500/25">
        <span className="text-sm text-ink-300" aria-hidden="true">{icon}</span>
        <input
          id={id}
          className="w-full flex-1 border-none bg-transparent py-2.5 text-sm
                     text-ink-900 outline-none placeholder:text-ink-300"
          {...inputProps}
        />
      </div>
    </div>
  )
}
