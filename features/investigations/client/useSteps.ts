import { useState } from "react";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";
import { useTimers } from "@/lib/useTimers";

/** Milliseconds after the start when each step ends. The AI step takes longest. */
const STEP_ENDS = [1300, 2500, 3700, 5700, 7000];

/**
 * Plays the five steps of an investigation, one after the other. It only plays
 * them: nothing is read and no AI is called.
 *
 * @param startDone Starts with all steps finished, as in a report.
 */
export function useSteps(startDone = false) {
  const [state, setState] = useState({ done: startDone ? 5 : 0, running: false, chosen: startDone ? 3 : 0 });
  const plan = useTimers();

  /** Starts from the first step. With reduced motion it shows the finished state at once. */
  function start() {
    if (state.running) return;
    if (prefersReducedMotion()) {
      setState({ done: 5, running: false, chosen: 4 });
      return;
    }
    setState({ done: 0, running: true, chosen: 0 });
    plan(
      STEP_ENDS.map((time, index) => [
        time,
        () => setState({ done: index + 1, running: index < 4, chosen: Math.min(index + 1, 4) }),
      ]),
    );
  }

  /** Shows what one step did. */
  const choose = (chosen: number) => setState((last) => ({ ...last, chosen }));

  return { ...state, start, choose };
}
