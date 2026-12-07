/**
 * Environmental impact calculations.
 *
 * ---------------------------------------------------------------------------
 * READ THIS BEFORE DEFENDING THESE NUMBERS AT VIVA
 * ---------------------------------------------------------------------------
 * Every figure below is a SIMPLIFYING ESTIMATE, not a measured value. Real
 * emissions factors vary enormously by material — recycling one kg of aluminium
 * avoids far more CO2 than one kg of garden waste — and by the energy mix of
 * the recycling facility. A production system would store a per-category
 * emissions factor on the WasteCategory entity and multiply per line item.
 *
 * We use a single flat factor because:
 *   1. The WasteCategory table has no emissions column, and adding one is out
 *      of scope for a 3-person student project at this stage.
 *   2. A single documented assumption is honest and defensible. An invented
 *      per-material table would look more precise while being no more accurate.
 *
 * So: if an examiner asks "where did 2.5 come from?", the correct answer is
 * "it's a documented flat-rate assumption, chosen so the feature could be built
 * without a schema change; here is exactly where it lives and how I would
 * replace it with per-category factors." That is a much stronger answer than
 * pretending it is authoritative.
 *
 * The UI labels these values as "estimated" for the same reason.
 * ---------------------------------------------------------------------------
 */

/** Estimated kg of CO2-equivalent avoided per kg of waste diverted to recycling. */
export const CO2_KG_PER_KG_WASTE = 2.5;

/**
 * Estimated kg of CO2 absorbed by one mature tree in one year.
 * Commonly quoted in the 20–22 kg range; we use 21 as a midpoint.
 * Used only to make the CO2 number intuitive — "3 trees" reads better than
 * "63 kg CO2" to a non-technical user.
 */
export const CO2_KG_PER_TREE_YEAR = 21;

/** Milestones (kg recycled) used to give the user something to aim at. */
export const MILESTONES = [10, 25, 50, 100, 250, 500, 1000, 2500];

/**
 * Total kilograms across a list of COMPLETED bookings.
 * Anything not completed hasn't actually been collected, so it must not count
 * towards impact — showing credit for waste still sitting in someone's kitchen
 * would be misleading.
 */
export function totalKgRecycled(bookings = []) {
  return bookings
    .filter((b) => b.status === 'COMPLETED')
    .reduce((sum, b) => sum + Number(b.quantityKg || 0), 0);
}

/** Estimated CO2-equivalent avoided, in kg. */
export function co2SavedKg(kgRecycled) {
  return kgRecycled * CO2_KG_PER_KG_WASTE;
}

/** Rough tree-year equivalent of the CO2 avoided. */
export function treeEquivalent(kgRecycled) {
  return co2SavedKg(kgRecycled) / CO2_KG_PER_TREE_YEAR;
}

/**
 * Next milestone above the current total, plus progress towards it.
 * Returns null once every milestone is passed, so the UI can show a
 * "you're off the chart" state instead of an impossible progress bar.
 */
export function nextMilestone(kgRecycled) {
  const target = MILESTONES.find((m) => m > kgRecycled);
  if (!target) return null;

  const previous = [...MILESTONES].reverse().find((m) => m <= kgRecycled) || 0;
  const span = target - previous;
  const progress = span > 0 ? ((kgRecycled - previous) / span) * 100 : 0;

  return {
    target,
    previous,
    remaining: target - kgRecycled,
    // clamped so a rounding wobble can never render a bar past 100%
    percent: Math.max(0, Math.min(100, progress)),
  };
}

/**
 * Everything the impact UI needs, derived in one place.
 * Both the citizen dashboard and (later) the admin report should call this,
 * so the two can never quietly disagree about the same numbers.
 */
export function calculateImpact(bookings = []) {
  const kgRecycled = totalKgRecycled(bookings);
  return {
    kgRecycled,
    co2Saved: co2SavedKg(kgRecycled),
    trees: treeEquivalent(kgRecycled),
    pickupsCompleted: bookings.filter((b) => b.status === 'COMPLETED').length,
    milestone: nextMilestone(kgRecycled),
  };
}
