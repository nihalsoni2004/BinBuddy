import { useNavigate } from "react-router-dom";

/**
 * Top bar for the citizen portal.
 *
 * This markup was previously duplicated character-for-character in both
 * CitizenDashboard and CitizenProfile. Duplicated UI is how two pages slowly
 * drift apart — someone tweaks the padding on one and forgets the other. One
 * component, two call sites.
 *
 * Props:
 *   backTo    — optional { label, path } for the left-hand nav link.
 *               Dashboard shows "Profile"; Profile shows "← Dashboard".
 */
export default function CitizenHeader({ backTo }) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.clear();
    navigate("/signin");
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 bg-mesh-brand px-4 py-3.5 sm:px-8">
      <div className="flex items-center gap-3">
        <div
          className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-white/20 text-[17px]"
          aria-hidden="true"
        >
          ♻️
        </div>
        <span className="text-base font-bold text-white">BinBuddy</span>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
          Citizen Portal
        </span>
      </div>

      <div className="flex items-center gap-4">
        {backTo && (
          <button
            type="button"
            onClick={() => navigate(backTo.path)}
            className="rounded text-sm text-white/90 transition-colors hover:text-white
                       focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            {backTo.label}
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-white/25 bg-white/10 px-4 py-1.5 text-[13px]
                     text-white transition-colors hover:bg-white/20
                     focus:outline-none focus:ring-2 focus:ring-white/60"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
