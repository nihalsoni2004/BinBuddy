import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

/**
 * Admin shell.
 *
 * RESPONSIVE STRATEGY
 * The sidebar is 256px wide. On a 375px phone that leaves 119px for content,
 * which is unusable — so below `lg` it becomes a slide-over drawer opened from
 * a hamburger in a mobile top bar, and the content gets the full width.
 *
 * This replaces the previous approach, which squeezed the sidebar into a 68px
 * icon rail using !important overrides in responsive.css and hid every label.
 * Unlabelled icons are a poor navigation experience, and the overrides were
 * matching on Tailwind class names, so renaming a utility would have silently
 * broken them.
 */
function AdminLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  // Close the drawer whenever the route changes — otherwise tapping a nav item
  // navigates but leaves the drawer covering the page you just opened.
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  // Escape closes it, matching the dialogs elsewhere in the app.
  useEffect(() => {
    if (!navOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setNavOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  // Stop the page behind the drawer scrolling while it's open.
  useEffect(() => {
    document.body.style.overflow = navOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [navOpen]);

  return (
    <div className="portal-admin flex min-h-screen">
      {/* ---- Desktop: sidebar sits in the flow ---- */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* ---- Mobile: overlay + slide-over drawer ---- */}
      {navOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 ease-out lg:hidden ${
          navOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal={navOpen}
        aria-label="Admin navigation"
      >
        {/* Rendered even when closed (translated off-screen) so the slide
            animation has something to move. aria-hidden keeps it out of the
            accessibility tree and inert stops it catching focus. */}
        <div aria-hidden={!navOpen} {...(!navOpen && { inert: '' })}>
          <Sidebar onNavigate={() => setNavOpen(false)} />
        </div>
      </div>

      {/* min-w-0 lets this flex child shrink below its content width, so a wide
          table scrolls inside its own card instead of pushing the layout
          sideways. No background of its own — it stays transparent so the
          body's ambient gradient and the portal-admin light pool show through. */}
      <main className="min-w-0 flex-1 overflow-auto">
        {/* Mobile top bar — the only way to reach navigation below lg. */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-surface-border
                           bg-white/85 px-4 py-3 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={navOpen}
            className="rounded-lg p-2 text-ink-700 transition-colors hover:bg-surface-soft
                       focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mesh-brand text-sm"
              aria-hidden="true"
            >
              ♻️
            </div>
            <span className="truncate text-sm font-bold text-ink-900">
              BinBuddy
            </span>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700">
              Admin
            </span>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
