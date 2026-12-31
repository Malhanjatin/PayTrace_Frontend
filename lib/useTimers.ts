import { useCallback, useEffect, useRef } from "react";

/**
 * Runs functions after a delay, and forgets them when the component goes away.
 * Each call cancels what the last call had planned.
 *
 * @returns A function that takes pairs of milliseconds and what to do then.
 */
export function useTimers() {
  const timers = useRef<number[]>([]);
  const plan = useCallback((steps: [number, () => void][]) => {
    timers.current.forEach(window.clearTimeout);
    timers.current = steps.map(([delay, action]) => window.setTimeout(action, delay));
  }, []);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  return plan;
}
