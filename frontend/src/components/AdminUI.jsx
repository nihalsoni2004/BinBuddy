/**
 * Shared admin UI pieces so every tab looks consistent.
 *
 * Import into any admin page:
 *   import { PageHeader, StatCard, StatGrid, StatusBadge, ActionButton, Card }
 *     from '../components/AdminUI';
 *
 * ---------------------------------------------------------------------------
 * WHY THIS FILE USES CLASS MAPS INSTEAD OF TEMPLATE STRINGS
 * ---------------------------------------------------------------------------
 * Tailwind does NOT run your JavaScript. At build time it scans your source as
 * plain text and keeps only the class names it can literally see. So this:
 *
 *     className={`bg-${tone}-500`}          // <-- BROKEN
 *
 * produces no CSS at all, because the string "bg-brand-500" never appears in
 * the file. Every dynamic class must therefore be written out in full inside a
 * lookup map, as below. This is the single most common Tailwind bug and a
 * genuinely good thing to be able to explain in an interview.
 * ---------------------------------------------------------------------------
 */

/**
 * Tone presets. Each entry holds COMPLETE class strings so Tailwind's scanner
 * can find them. `banner` gradients use darker stops than the decorative
 * landing-page mesh so white text on top clears WCAG AA contrast.
 */
const TONES = {
  brand: {
    banner:  'bg-mesh-brand',
    tile:    'bg-brand-100 text-brand-700',
    value:   'text-brand-700',
    button:  'text-brand-700 hover:bg-brand-50',
    // Tinted card wash + matching border, so a row of stat cards carries
    // colour instead of being five identical white rectangles.
    surface: 'bg-card-brand',
    rail:    'bg-mesh-brand',
  },
  accent: {
    banner:  'bg-mesh-accent',
    tile:    'bg-accent-100 text-accent-700',
    value:   'text-accent-700',
    button:  'text-accent-700 hover:bg-accent-50',
    surface: 'bg-card-accent',
    rail:    'bg-mesh-accent',
  },
  iris: {
    banner:  'bg-mesh-iris',
    tile:    'bg-iris-100 text-iris-600',
    value:   'text-iris-600',
    button:  'text-iris-600 hover:bg-iris-50',
    surface: 'bg-card-iris',
    rail:    'bg-mesh-iris',
  },
  amber: {
    banner:  'bg-mesh-amber',
    tile:    'bg-amber-100 text-amber-700',
    value:   'text-amber-700',
    button:  'text-amber-700 hover:bg-amber-50',
    surface: 'bg-card-amber',
    rail:    'bg-mesh-amber',
  },
  rose: {
    banner:  'bg-mesh-rose',
    tile:    'bg-rose-100 text-rose-700',
    value:   'text-rose-700',
    button:  'text-rose-700 hover:bg-rose-50',
    surface: 'bg-card-rose',
    rail:    'bg-mesh-rose',
  },
};

// Legacy tone names still used by some pages -> new tokens.
// Keeps older imports working instead of breaking five pages at once.
const TONE_ALIASES = {
  green:  'brand',
  teal:   'accent',
  blue:   'accent',
  violet: 'iris',
};

function tone(name) {
  const key = TONE_ALIASES[name] || name;
  return TONES[key] || TONES.brand;
}

/* -------------------------------------------------------------------------- */

/** Coloured page banner with icon, title and subtitle. */
export function PageHeader({ icon, title, subtitle, tone: toneName = 'brand', action }) {
  const t = tone(toneName);

  return (
    <div
      className={`${t.banner} mb-6 flex flex-col gap-4 rounded-card px-6 py-6
                  shadow-card sm:flex-row sm:items-center sm:justify-between sm:gap-5`}
    >
      <div className="flex items-center gap-4">
        <div
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center
                     rounded-2xl bg-white/20 text-2xl backdrop-blur-sm"
          aria-hidden="true"
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="m-0 truncate text-xl font-extrabold text-white sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 mb-0 text-sm text-white/90">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * Grid wrapper for stat cards.
 * Responsive by default: 1 column on phones, 2 on tablets, `columns` on desktop.
 * Full class strings again — see the note at the top of this file.
 */
const GRID_COLUMNS = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export function StatGrid({ children, columns = 3 }) {
  const cols = GRID_COLUMNS[columns] || GRID_COLUMNS[3];
  return <div className={`mb-6 grid gap-4 ${cols}`}>{children}</div>;
}

/* -------------------------------------------------------------------------- */

/** Coloured stat card with icon. */
export function StatCard({ icon, label, value, tone: toneName = 'brand' }) {
  const t = tone(toneName);

  return (
    <div
      className={`relative flex items-center gap-3.5 overflow-hidden rounded-2xl
                  px-5 py-4 shadow-card transition-all hover:-translate-y-0.5
                  hover:shadow-lift ${t.surface}`}
    >
      {/* Colour rail down the leading edge — carries the tone even when the
          card's own wash is deliberately faint. */}
      <span
        className={`absolute inset-y-0 left-0 w-1 ${t.rail}`}
        aria-hidden="true"
      />
      {icon && (
        <div
          className={`ml-1 flex h-11 w-11 shrink-0 items-center justify-center
                      rounded-xl text-xl shadow-inset ${t.tile}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <div className="truncate text-xs font-medium text-ink-400">{label}</div>
        <div className={`mt-0.5 text-2xl font-extrabold ${t.value}`}>{value}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** Action button. Sits on a coloured banner, so it is white with tinted text. */
export function ActionButton({ children, onClick, tone: toneName = 'brand', type = 'button' }) {
  const t = tone(toneName);

  return (
    <button
      type={type}
      onClick={onClick}
      className={`whitespace-nowrap rounded-xl bg-white px-5 py-2.5 text-sm
                  font-bold shadow-soft transition-all
                  hover:-translate-y-0.5 hover:shadow-card
                  focus:outline-none focus:ring-2 focus:ring-white/70
                  active:translate-y-0 ${t.button}`}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */

/** Booking / account status pill. */
const STATUS_STYLES = {
  PENDING:     'bg-amber-100 text-amber-800',
  CONFIRMED:   'bg-accent-100 text-accent-800',
  IN_PROGRESS: 'bg-iris-100 text-iris-700',
  COMPLETED:   'bg-brand-100 text-brand-800',
  CANCELLED:   'bg-rose-100 text-rose-800',
  ACTIVE:      'bg-brand-100 text-brand-800',
  INACTIVE:    'bg-slate-100 text-ink-600',
  SUSPENDED:   'bg-rose-100 text-rose-800',
  APPROVED:    'bg-brand-100 text-brand-800',
  REJECTED:    'bg-rose-100 text-rose-800',
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-ink-600';
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1
                  text-[11px] font-bold tracking-wide ${cls}`}
    >
      {String(status).replace(/_/g, ' ')}
    </span>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * White card wrapper for tables and content.
 * `min-w-0` matters: without it a flex child refuses to shrink below its
 * content width, and a wide table pushes the whole admin layout sideways.
 */
export function Card({ children, className = '' }) {
  return (
    <div
      className={`min-w-0 overflow-x-auto rounded-card bg-white shadow-card ${className}`}
    >
      {children}
    </div>
  );
}
