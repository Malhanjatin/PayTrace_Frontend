/** Tells whether the user has turned motion off in their system settings. Only for code in the browser. */
export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
