import { useEffect, useRef, useState } from 'react';

/**
 * Animates a number from 0 up to `target`.
 *
 * Two things worth knowing about this implementation:
 *
 * 1. It uses requestAnimationFrame, not setInterval. rAF is synchronised to the
 *    browser's paint cycle, so frames don't get dropped or doubled the way a
 *    fixed-interval timer does, and it pauses automatically in a background tab.
 *
 * 2. It respects `prefers-reduced-motion`. Users who set that OS preference
 *    often do so because motion triggers nausea or migraine, so we snap
 *    straight to the final value rather than animating. Decorative animation
 *    should never be mandatory.
 */
export function useCountUp(target = 0, durationMs = 1200) {
  const [value, setValue] = useState(0);
  const frameRef = useRef(null);

  useEffect(() => {
    const safeTarget = Number.isFinite(target) ? target : 0;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || safeTarget === 0 || durationMs <= 0) {
      setValue(safeTarget);
      return undefined;
    }

    const start = performance.now();

    // easeOutCubic — fast at first, gently settling. Feels like the number is
    // "landing" rather than stopping dead.
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      setValue(safeTarget * ease(t));

      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        // land exactly on the target — easing maths can leave float dust
        setValue(safeTarget);
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    // Cancel on unmount or when target changes, otherwise a stale animation
    // keeps calling setState on an unmounted component.
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, durationMs]);

  return value;
}

export default useCountUp;
