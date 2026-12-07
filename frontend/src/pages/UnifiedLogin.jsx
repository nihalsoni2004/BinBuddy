import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconArrowRight,
} from '@tabler/icons-react';
// Shared client rather than raw axios: the base URL is configurable and lives
// in one place. See src/api/axios.js.
import api from '../api/axios';

/**
 * Single sign-in for all three roles.
 *
 * The server returns the role on a successful login and we route accordingly —
 * the user never picks a role, which removes a whole class of "I signed in on
 * the wrong page" confusion.
 *
 * Icons use @tabler/icons-react to match the citizen registration page. Note
 * they're outline icons rather than emoji: emoji render differently on every
 * OS (and some platforms colour them unpredictably), so for form chrome an
 * icon set gives a consistent, more professional result.
 */
function UnifiedLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post(
        '/auth/login',
        { email: form.email, password: form.password }
      );

      const data = res.data;
      const role = data.role;
      // End any existing session before starting a new one
      localStorage.clear();

      // Store exactly the keys each role's dashboard expects
      if (role === 'CITIZEN') {
        localStorage.setItem('token', data.token);
        localStorage.setItem('citizenName', data.name);
        navigate('/dashboard');
      } else if (role === 'VENDOR') {
        localStorage.setItem('token', data.token);
        localStorage.setItem('vendorId', data.vendorId);
        localStorage.setItem('businessName', data.name);
        localStorage.setItem('email', data.email);
        navigate('/vendor/dashboard');
      } else if (role === 'ADMIN') {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminName', data.name);
        navigate('/admin/bookings');
      } else {
        setError('Unknown role received from server.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Invalid email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <style>{pageStyles}</style>

      {/* background blobs, matching the landing page */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <div
        className="relative z-10 w-full max-w-[420px] rounded-card border border-white/90
                   bg-white/85 p-7 shadow-card backdrop-blur-md sm:p-9"
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mb-7 flex w-full items-center gap-3 rounded-lg text-left
                     focus:outline-none focus:ring-2 focus:ring-brand-500/40 sm:mb-8"
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl
                       bg-mesh-brand text-xl shadow-glow"
            aria-hidden="true"
          >
            ♻️
          </div>
          <div className="min-w-0">
            <div className="truncate text-[17px] font-extrabold tracking-tight text-ink-900">
              BinBuddy
            </div>
            <div className="text-[11px] text-ink-400">Smart Waste Pickup Platform</div>
          </div>
        </button>

        <h1 className="m-0 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[28px]">
          Welcome back
        </h1>
        <p className="mb-7 mt-1.5 text-sm text-ink-400">Sign in to continue</p>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-600"
          >
            Email
          </label>
          <div className="relative mb-5">
            <IconMail
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2
                         text-brand-600 transition-colors"
              aria-hidden="true"
            />
            <input
              id="email"
              className="w-full rounded-xl border border-surface-border bg-white py-3 pl-11 pr-4
                         text-sm text-ink-900 outline-none transition-all
                         placeholder:text-ink-300
                         focus:border-brand-600 focus:ring-2 focus:ring-brand-500/25"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-600"
          >
            Password
          </label>
          <div className="relative mb-5">
            <IconLock
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2
                         text-brand-600 transition-colors"
              aria-hidden="true"
            />
            <input
              id="password"
              className="w-full rounded-xl border border-surface-border bg-white py-3 pl-11 pr-12
                         text-sm text-ink-900 outline-none transition-all
                         placeholder:text-ink-300
                         focus:border-brand-600 focus:ring-2 focus:ring-brand-500/25"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            {/* Reveal toggle. aria-label rather than visible text, and
                aria-pressed so screen readers announce the current state. */}
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-300
                         transition-colors hover:text-ink-600
                         focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-mesh mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-3.5
                       text-[15px] disabled:cursor-not-allowed disabled:opacity-70
                       disabled:hover:translate-y-0"
          >
            {loading ? 'Signing in…' : (
              <>
                Sign In <IconArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-ink-300">
          Citizens, vendors, and admins all sign in here.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-surface-border pt-5 text-[13px]">
          <span className="text-ink-400">New here?</span>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="rounded font-semibold text-accent-700 transition-colors hover:text-accent-800
                       focus:outline-none focus:ring-2 focus:ring-accent-500/40"
          >
            Sign up as Citizen
          </button>
          <span className="text-ink-300" aria-hidden="true">•</span>
          <button
            type="button"
            onClick={() => navigate('/vendor/register')}
            className="rounded font-semibold text-accent-700 transition-colors hover:text-accent-800
                       focus:outline-none focus:ring-2 focus:ring-accent-500/40"
          >
            Register as Vendor
          </button>
        </div>
      </div>
    </div>
  );
}

/** Blob keyframes — same treatment as the landing page. */
const pageStyles = `
  .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(70px);
    opacity: 0.45;
  }
  .blob-1 {
    width: 380px; height: 380px;
    background: radial-gradient(circle, #34d399, transparent 70%);
    top: -80px; left: -60px;
    animation: ecoloop-float1 14s ease-in-out infinite;
  }
  .blob-2 {
    width: 420px; height: 420px;
    background: radial-gradient(circle, #22d3ee, transparent 70%);
    bottom: -100px; right: -80px;
    animation: ecoloop-float2 16s ease-in-out infinite;
  }
  .blob-3 {
    width: 300px; height: 300px;
    background: radial-gradient(circle, #818cf8, transparent 70%);
    top: 50%; left: 60%;
    animation: ecoloop-float3 18s ease-in-out infinite;
  }

  @media (max-width: 640px) {
    .blob { filter: blur(55px); opacity: 0.35; }
    .blob-1 { width: 220px; height: 220px; }
    .blob-2 { width: 240px; height: 240px; }
    .blob-3 { width: 180px; height: 180px; }
  }

  @keyframes ecoloop-float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,-30px) scale(1.1); } }
  @keyframes ecoloop-float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-30px,40px) scale(1.15); } }
  @keyframes ecoloop-float3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,30px) scale(1.05); } }

  @media (prefers-reduced-motion: reduce) {
    .blob { animation: none !important; }
  }
`;

export default UnifiedLogin;
