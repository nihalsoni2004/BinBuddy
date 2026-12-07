import { calculateImpact } from '../lib/impact';
import { useCountUp } from '../hooks/useCountUp';

/**
 * "Your environmental impact" panel.
 *
 * The point of BinBuddy is diverting waste from landfill, but until now
 * the app only ever showed the user a rupee value — which frames recycling as
 * a transaction rather than a contribution. This panel surfaces the numbers the
 * product is actually about.
 *
 * All figures are estimates derived in src/lib/impact.js; see the long comment
 * at the top of that file for why, and how to defend the constants.
 */
export default function ImpactPanel({ bookings = [] }) {
  const { kgRecycled, co2Saved, trees, pickupsCompleted, milestone } =
    calculateImpact(bookings);

  const animatedKg = useCountUp(kgRecycled);
  const animatedCo2 = useCountUp(co2Saved);
  const animatedTrees = useCountUp(trees);

  // Nothing collected yet — an encouraging prompt beats three zeros.
  if (pickupsCompleted === 0) {
    return (
      <div className="mb-6 overflow-hidden rounded-card bg-mesh-brand p-6 shadow-card sm:p-7">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl
                       bg-white/20 text-3xl"
            aria-hidden="true"
          >
            🌱
          </div>
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-extrabold text-white">
              Your impact starts with one pickup
            </h2>
            <p className="mb-0 mt-1 text-sm text-white/85">
              Once your first collection is completed, you'll see how much waste
              you've diverted from landfill and the CO₂ it saved.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Your environmental impact"
      className="mb-6 overflow-hidden rounded-card bg-mesh-brand p-6 shadow-card sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">🌍</span>
          <div>
            <h2 className="m-0 text-lg font-extrabold text-white">
              Your environmental impact
            </h2>
            <p className="mb-0 mt-0.5 text-xs text-white/75">
              Across {pickupsCompleted} completed{' '}
              {pickupsCompleted === 1 ? 'pickup' : 'pickups'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white/85">
          Estimated
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric
          icon="♻️"
          value={formatNumber(animatedKg)}
          unit="kg"
          label="Waste recycled"
        />
        <Metric
          icon="💨"
          value={formatNumber(animatedCo2)}
          unit="kg CO₂e"
          label="Emissions avoided"
        />
        <Metric
          icon="🌳"
          value={formatNumber(animatedTrees, 1)}
          unit={Math.round(trees) === 1 ? 'tree' : 'trees'}
          label="A year's absorption"
        />
      </div>

      {milestone && (
        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <span className="text-[13px] font-medium text-white/85">
              Next milestone: {milestone.target} kg
            </span>
            <span className="text-[13px] font-bold text-white">
              {formatNumber(milestone.remaining)} kg to go
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-valuenow={Math.round(milestone.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress towards ${milestone.target} kg recycled`}
          >
            <div
              className="h-full rounded-full bg-white/85 transition-[width] duration-1000 ease-out"
              style={{ width: `${milestone.percent}%` }}
            />
          </div>
        </div>
      )}

      {!milestone && (
        <p className="mb-0 mt-6 text-[13px] text-white/85">
          You've passed every milestone we track. Genuinely impressive.
        </p>
      )}
    </section>
  );
}

function Metric({ icon, value, unit, label }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <div className="mb-1 text-xl" aria-hidden="true">{icon}</div>
      <div className="flex items-baseline gap-1.5">
        {/* tabular-nums stops the digits jittering as the counter animates */}
        <span className="text-2xl font-extrabold tabular-nums text-white">{value}</span>
        <span className="text-xs font-medium text-white/75">{unit}</span>
      </div>
      <div className="mt-0.5 text-[11px] text-white/70">{label}</div>
    </div>
  );
}

/** Indian digit grouping, since the rest of the app formats dates as en-IN. */
function formatNumber(n, decimals = 0) {
  return Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
