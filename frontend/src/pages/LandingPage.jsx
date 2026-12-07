import { useNavigate } from 'react-router-dom';

/**
 * Public landing page.
 *
 * Structure is deliberately problem-first: state the waste problem, show the
 * scale with real data, then present the platform as the response. A page that
 * opens with "choose your role" assumes the visitor already knows why the
 * product exists.
 *
 * ---------------------------------------------------------------------------
 * ON THE STATISTICS
 * ---------------------------------------------------------------------------
 * Every figure below comes from the Central Pollution Control Board's Annual
 * Report on Solid Waste Management (2021-22), India's official source for this
 * data. They are cited on the page itself, and the source is linked in the
 * footer.
 *
 * Do NOT replace these with rounder, more dramatic numbers. If an examiner
 * checks one and it doesn't hold up, it casts doubt on everything else in the
 * project. The real figures are alarming enough.
 *
 *   - 1,70,338 tonnes per day  : national MSW generation, CPCB 2021-22
 *   - 91,512 tonnes per day    : formally treated, CPCB 2021-22
 *                                -> ~54% treated, so ~46% is not
 *   - 3,084 dumpsites          : CPCB 2021, covering roughly 10,000 hectares
 * ---------------------------------------------------------------------------
 */

const CPCB_REPORT_URL = 'https://cpcb.nic.in/uploads/MSW/MSW_AnnualReport_2021-22.pdf';

const PROBLEM_STATS = [
  {
    value: '1,70,338',
    unit: 'tonnes / day',
    label: 'Municipal solid waste generated across India',
    detail: 'Enough to fill a line of trucks stretching city to city, every single day.',
    tone: 'rose',
  },
  {
    value: '~46%',
    unit: 'goes untreated',
    label: 'Of that waste is never formally processed',
    detail: 'Only about 91,512 tonnes a day is treated. The rest is burned, buried or dumped.',
    tone: 'amber',
  },
  {
    value: '3,084',
    unit: 'dumpsites',
    label: 'Covering roughly 10,000 hectares of land',
    detail: 'Open dumps leach into groundwater and release methane as they decompose.',
    tone: 'iris',
  },
];

const STAT_TONES = {
  rose:  'bg-rose-100 text-rose-700',
  amber: 'bg-amber-100 text-amber-800',
  iris:  'bg-iris-100 text-iris-600',
};

const STEPS = [
  {
    n: '01',
    icon: '📅',
    title: 'Citizens book a pickup',
    body: 'Pick a waste category, a date and a time slot. See the estimated value of your waste before you confirm — recycling should pay you back.',
  },
  {
    n: '02',
    icon: '🚚',
    title: 'Vendors collect and weigh',
    body: 'Approved collection vendors accept assigned jobs, move them through each stage, and record the actual weight collected on site.',
  },
  {
    n: '03',
    icon: '📊',
    title: 'Everything stays accountable',
    body: 'Admins approve vendors, assign bookings and monitor volumes. Every kilogram is traced from doorstep to processing.',
  },
];

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <style>{pageStyles}</style>

      {/* Decorative animated blobs. aria-hidden — purely atmospheric. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      {/* ---------- Nav ---------- */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mesh-brand
                       text-base shadow-glow sm:h-11 sm:w-11 sm:rounded-2xl sm:text-xl"
            aria-hidden="true"
          >
            ♻️
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-extrabold tracking-tight text-ink-900 sm:text-lg">
              BinBuddy
            </div>
            <div className="hidden text-[11px] text-ink-400 sm:block">
              Smart Waste Pickup Booking Platform
            </div>
          </div>
        </div>

        {/* Anchors stay visible on mobile too — with the sign-in button moved
            into the hero, hiding these would leave the nav empty on phones. */}
        <nav className="flex shrink-0 items-center gap-4 sm:gap-6">
          <a
            href="#problem"
            className="whitespace-nowrap text-[13px] font-medium text-ink-500 transition-colors hover:text-brand-700 sm:text-sm"
          >
            The problem
          </a>
          <a
            href="#how"
            className="whitespace-nowrap text-[13px] font-medium text-ink-500 transition-colors hover:text-brand-700 sm:text-sm"
          >
            How it works
          </a>
        </nav>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative z-10 mx-auto max-w-4xl px-4 pb-12 pt-10 text-center sm:px-8 sm:pb-16 sm:pt-16 lg:pt-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-800 sm:px-4 sm:text-xs">
          <span aria-hidden="true">🌏</span>
          Built for India's urban waste challenge
        </span>

        <h1 className="mx-auto mt-5 max-w-3xl text-[28px] font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:mt-6 sm:text-4xl sm:leading-[1.1] lg:text-5xl">
          Our cities are drowning in waste.{' '}
          <span className="bg-mesh-vivid bg-clip-text text-transparent">
            Collection shouldn't be the hard part.
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-500 sm:mt-5 sm:text-lg">
          In most Indian neighbourhoods, getting waste collected properly means
          chasing an informal collector, or giving up and leaving it at the
          corner. BinBuddy connects households directly to approved
          collection vendors — scheduled, tracked, and accountable at every step.
        </p>

        {/* Primary actions. Full-width stacked on phones so each is an easy
            tap target; inline from sm upward with sign-in in the middle. */}
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="btn-mesh w-full justify-center px-6 py-3.5 text-[15px] sm:w-auto sm:px-7 sm:text-base"
          >
            Book a pickup →
          </button>
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="w-full justify-center rounded-lg border-2 border-brand-700 bg-white px-6 py-3.5
                       text-[15px] font-semibold text-brand-700 shadow-soft transition-all
                       hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-card
                       focus:outline-none focus:ring-2 focus:ring-brand-500/40
                       sm:w-auto sm:px-7 sm:text-base"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => navigate('/vendor/register')}
            className="btn-secondary w-full justify-center px-6 py-3.5 text-[15px] sm:w-auto sm:px-7 sm:text-base"
          >
            Register as a vendor
          </button>
        </div>

        <p className="mt-4 text-[13px] text-ink-400">
          One login for citizens, vendors and admins.
        </p>
      </section>

      {/* ---------- The problem ---------- */}
      <section
        id="problem"
        className="relative z-10 border-y border-surface-border bg-white/70 backdrop-blur-sm scroll-mt-4"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              The scale of the problem
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-500 sm:text-base">
              This isn't an abstract environmental concern. These are India's
              official numbers, and they describe waste that is already on the
              ground in our cities.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {PROBLEM_STATS.map((s) => (
              <article
                key={s.value}
                className="rounded-card bg-white p-5 shadow-card
                           transition-shadow hover:shadow-card sm:p-6"
              >
                <div
                  className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                    STAT_TONES[s.tone]
                  }`}
                >
                  {s.unit}
                </div>
                <div className="mt-3 text-3xl font-extrabold tabular-nums tracking-tight text-ink-900 sm:text-4xl">
                  {s.value}
                </div>
                <p className="mt-2 text-sm font-semibold text-ink-700">{s.label}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-400">{s.detail}</p>
              </article>
            ))}
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-400 sm:text-xs">
            Source: Central Pollution Control Board,{' '}
            <a
              href={CPCB_REPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800"
            >
              Annual Report on Solid Waste Management 2021–22
            </a>
            . Dumpsite count as reported by CPCB, 2021.
          </p>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="relative z-10 scroll-mt-4">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              How BinBuddy works
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-500 sm:text-base">
              Three roles, one traceable chain — from the household that
              generates the waste to the vendor who collects it.
            </p>
          </div>

          <ol className="mt-8 grid list-none gap-4 p-0 sm:gap-5 lg:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.n}
                className="relative rounded-card bg-white p-5 shadow-card sm:p-6"
              >
                <span
                  className="absolute right-4 top-4 text-2xl font-extrabold text-brand-100 sm:right-5 sm:top-5 sm:text-3xl"
                  aria-hidden="true"
                >
                  {step.n}
                </span>
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-xl sm:h-12 sm:w-12 sm:text-2xl"
                  aria-hidden="true"
                >
                  {step.icon}
                </div>
                <h3 className="mt-4 pr-10 text-base font-bold text-ink-900 sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500 sm:text-sm">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Impact ---------- */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-12 sm:px-8 sm:pb-16">
        <div className="overflow-hidden rounded-card bg-mesh-brand p-6 shadow-card sm:p-10 lg:p-12">
          <div className="grid items-center gap-7 lg:grid-cols-2 lg:gap-10">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                Every pickup is measured
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-white/85 sm:text-base">
                Waste that gets collected properly doesn't end up in a drain or a
                dumpsite. Citizens see exactly how much they've diverted from
                landfill and the emissions it avoided — because a number you can
                watch grow is more motivating than a rule you're told to follow.
              </p>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="mt-6 w-full rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700
                           shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card
                           focus:outline-none focus:ring-2 focus:ring-white/70 sm:w-auto"
              >
                Start tracking your impact →
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <ImpactPreview icon="♻️" label="Waste recycled" unit="kg" />
              <ImpactPreview icon="💨" label="CO₂ avoided" unit="kg CO₂e" />
              <ImpactPreview icon="🌳" label="Tree equivalent" unit="trees" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="relative z-10 border-t border-surface-border bg-white/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 sm:py-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mesh-brand text-base"
              aria-hidden="true"
            >
              ♻️
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink-900">BinBuddy</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="rounded font-medium text-ink-500 transition-colors hover:text-brand-700
                         focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              Citizen sign-up
            </button>
            <button
              type="button"
              onClick={() => navigate('/vendor/register')}
              className="rounded font-medium text-ink-500 transition-colors hover:text-brand-700
                         focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              Vendor registration
            </button>
            <a
              href={CPCB_REPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink-500 transition-colors hover:text-brand-700"
            >
              Data source
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Static preview tile — the real animated version lives in ImpactPanel. */
function ImpactPreview({ icon, label, unit }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 text-center sm:p-4">
      <div className="text-lg sm:text-xl" aria-hidden="true">{icon}</div>
      <div className="mt-1 text-base font-extrabold text-white sm:text-lg">—</div>
      <div className="text-[10px] text-white/70">{unit}</div>
      <div className="mt-1 text-[10px] leading-tight text-white/60">{label}</div>
    </div>
  );
}

/**
 * Blob keyframes live here rather than in tailwind.config because they're used
 * only on this page. Blobs shrink on small screens so they stay atmospheric
 * rather than washing out the text, and stop entirely under reduced-motion.
 */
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
    top: 45%; right: -80px;
    animation: ecoloop-float2 16s ease-in-out infinite;
  }
  .blob-3 {
    width: 340px; height: 340px;
    background: radial-gradient(circle, #818cf8, transparent 70%);
    bottom: -60px; left: 30%;
    animation: ecoloop-float3 18s ease-in-out infinite;
  }

  @media (max-width: 640px) {
    .blob { filter: blur(55px); opacity: 0.35; }
    .blob-1 { width: 220px; height: 220px; }
    .blob-2 { width: 240px; height: 240px; }
    .blob-3 { width: 200px; height: 200px; }
  }

  @keyframes ecoloop-float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,-30px) scale(1.1); } }
  @keyframes ecoloop-float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-30px,40px) scale(1.15); } }
  @keyframes ecoloop-float3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,30px) scale(1.05); } }

  @media (prefers-reduced-motion: reduce) {
    .blob { animation: none !important; }
  }
`;

export default LandingPage;
