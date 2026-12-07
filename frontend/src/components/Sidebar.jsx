import { NavLink, useNavigate } from 'react-router-dom';

/**
 * Admin sidebar.
 *
 * Hover states are pure CSS (Tailwind `hover:` variants) rather than
 * onMouseEnter/onMouseLeave handlers writing to element.style. Besides being
 * far less code, it fixes a real bug: the old handlers disagreed about how to
 * detect the active link — enter checked `classList.contains('active')` (never
 * true, the className was a static string) while leave checked
 * `aria-current`. Hovering the ACTIVE item therefore replaced its highlight
 * with the hover background, and leave declined to reset it. CSS can't get
 * into that state.
 */
/**
 * @param {() => void} [onNavigate] Called after a nav item or logout is
 *   activated. AdminLayout passes a closer so tapping a link inside the mobile
 *   drawer dismisses it — without this the drawer stays open over the page the
 *   user just navigated to.
 */
function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const adminName = localStorage.getItem('adminName') || 'Admin';

  const handleLogout = () => {
    onNavigate?.();
    localStorage.clear();
    navigate('/signin');
  };

  const navItems = [
    { to: '/admin/categories', label: 'Categories', icon: PackageIcon },
    { to: '/admin/bookings',   label: 'Bookings',   icon: ClipboardIcon },
    { to: '/admin/vendors',    label: 'Vendors',    icon: TruckIcon },
    { to: '/admin/users',      label: 'Users',      icon: UsersIcon },
    { to: '/admin/reports',    label: 'Reports',    icon: ChartIcon },
  ];

  return (
    <aside className="flex min-h-screen w-64 flex-col bg-mesh-brand">
      {/* Brand */}
      <div className="border-b border-white/15 p-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-lg"
            aria-hidden="true"
          >
            ♻️
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight text-white">
              BinBuddy
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-white/70">
              Admin Portal
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      {/* Footer — signed in user + logout */}
      <div className="border-t border-white/15 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full
                          bg-white/25 text-sm font-bold text-white">
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{adminName}</p>
            <p className="text-[10px] uppercase tracking-widest text-white/70">
              Administrator
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border
                     border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90
                     transition-colors hover:border-rose-400/60 hover:bg-rose-600/80
                     hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60"
        >
          <LogoutIcon />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

function NavItem({ item, onNavigate }) {
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors
         focus:outline-none focus:ring-2 focus:ring-white/60 ${
           isActive
             ? 'bg-white/25 font-semibold text-white'
             : 'text-white/75 hover:bg-white/10 hover:text-white'
         }`
      }
    >
      <item.icon />
      {item.label}
    </NavLink>
  );
}

// ---- Icons ----
function PackageIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
function ClipboardIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}
function TruckIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}

export default Sidebar;
