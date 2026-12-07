import { Link, useNavigate } from "react-router-dom";

/**
 * Top bar for the vendor portal.
 *
 * This navbar was duplicated across VendorDashboard, RequestDetail and
 * VendorProfile — three copies that had already drifted apart in which links
 * they showed. One component now, with the differences expressed as props.
 *
 * Props:
 *   links       — [{ label, to }] rendered left of the logout button.
 *   showLogout  — RequestDetail deliberately omits logout mid-task, so this
 *                 defaults to true but can be switched off.
 */
export default function VendorHeader({ links = [], showLogout = true }) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.clear();
    navigate("/signin");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-mesh-brand px-4 py-3.5 shadow-card sm:px-8">
      <div className="flex items-center gap-3">
        <span
          className="rounded-xl bg-white/20 px-2 py-1 text-[22px] leading-none"
          aria-hidden="true"
        >
          ♻
        </span>
        <span className="text-base font-bold text-white">BinBuddy</span>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
          Vendor Portal
        </span>
      </div>

      <div className="flex items-center gap-4">
        {links.map((l) => (
          <Link
            key={l.to + l.label}
            to={l.to}
            className="rounded text-sm text-white/85 no-underline transition-colors
                       hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            {l.label}
          </Link>
        ))}
        {showLogout && (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-white/30 bg-white/15 px-4 py-1.5 text-[13px]
                       text-white transition-colors hover:bg-white/25
                       focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
}
