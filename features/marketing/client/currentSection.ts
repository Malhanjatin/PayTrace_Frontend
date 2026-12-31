import { useSyncExternalStore } from "react";
import { findSection, PAGE_ADDRESS, SECTIONS, type SectionId } from "../content";

/** How long the page must stand still before the address is updated, in milliseconds. */
const SETTLE_TIME = 150;

/** How long a glide may take to begin after a click, on a slow computer, in milliseconds. */
const START_TIME = 1000;

/** Sent when a section link is clicked, because the page does not always scroll then. */
const ADDRESS_CHANGE = "paytrace:address";

/**
 * The section an address leads to: /about, or /login#about right after opening /about.
 * The part after "#" goes first, so /about#sign-in is the form and not a section.
 */
function sectionInAddress({ pathname, hash }: { pathname: string; hash: string }) {
  return findSection((hash || pathname).slice(1));
}

/**
 * Finds the section the visitor is reading: the last one whose top has passed a
 * line in the upper part of the window. Returns null on the first screen.
 *
 * The last sections can be too short to reach that line. At the very end of the
 * page the answer is therefore the section in the address if it is further down
 * (its link was just clicked), and otherwise the last one.
 */
export function findCurrentSection(): SectionId | null {
  const line = Math.min(window.innerHeight * 0.4, 256);
  const reached = SECTIONS.findLastIndex(({ id }) => {
    const section = document.getElementById(id);
    return section !== null && section.getBoundingClientRect().top <= line;
  });
  if (reached === -1) return null;

  const page = document.documentElement;
  if (window.scrollY + window.innerHeight < page.scrollHeight - 2) return SECTIONS[reached]?.id ?? null;
  const inAddress = SECTIONS.findIndex((section) => section === sectionInAddress(window.location));
  return SECTIONS[inAddress > reached ? inAddress : SECTIONS.length - 1]?.id ?? null;
}

/** Calls back on everything that can change which section is being read. Returns the clean-up. */
function subscribe(onChange: () => void) {
  const events = ["scroll", "resize", "popstate", ADDRESS_CHANGE] as const;
  for (const event of events) window.addEventListener(event, onChange, { passive: true });
  return () => {
    for (const event of events) window.removeEventListener(event, onChange);
  };
}

/** The section being read, kept up to date while scrolling. Null on the server and the first screen. */
export function useCurrentSection() {
  return useSyncExternalStore(subscribe, findCurrentSection, () => null);
}

/**
 * Shows a section when a link to it is clicked, without loading the page again.
 * It works for every section link on the page, so the footer needs no browser code.
 *
 * Clicks that open a new tab or window are left to the browser.
 */
function handleClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || link.origin !== window.location.origin) return;
  const id = sectionInAddress(link)?.id;
  const section = id && document.getElementById(id);
  if (!section) return;

  event.preventDefault();
  if (window.location.pathname !== `/${id}`) window.history.pushState(null, "", `/${id}`);
  // The next Tab continues from the section, as with a normal link to a part of a page.
  section.focus({ preventScroll: true });
  section.scrollIntoView();
  window.dispatchEvent(new Event(ADDRESS_CHANGE));
}

/**
 * Keeps the address the same as the section being read, such as /about, and
 * /login on the first screen. Returns the clean-up.
 *
 * While scrolling it waits until the page stands still, because browsers limit
 * how often the address may change. It then replaces the address instead of
 * adding to the history, so Back does not step through every section.
 */
export function keepAddressInStep() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;

  /** Writes the address, if it is not right already. */
  function update() {
    const id = findCurrentSection();
    const address = id ? `/${id}` : PAGE_ADDRESS;
    const { pathname, hash } = window.location;
    if (pathname + hash !== address) window.history.replaceState(null, "", address);
  }

  /** Starts the wait again. */
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(update, SETTLE_TIME);
  }

  /**
   * Goes to the section in the address when Back or Forward is pressed. It jumps there,
   * which also ends a glide that is still going on.
   */
  function handleHistory() {
    // Or the wait after an earlier scroll could end now, and write the old section into the address.
    schedule();
    const id = sectionInAddress(window.location)?.id;
    const section = id && document.getElementById(id);
    /** Goes straight to the section, or to the top. */
    const jump = () => {
      if (section) section.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    };
    jump();
    // A glide that was going on can still move the page for one more frame in Chrome.
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => (frame = requestAnimationFrame(jump)));
  }

  // The browser would go back to the point it remembers. That is wrong when Back is
  // pressed in the middle of a glide, so on this page the address decides instead.
  window.history.scrollRestoration = "manual";

  /** Leaves the address alone until the glide begins. Its first scroll event starts the normal wait. */
  function waitForGlide() {
    clearTimeout(timer);
    timer = setTimeout(update, START_TIME);
  }

  // Before the page has loaded, the browser may not have jumped to the section in the address yet.
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("popstate", handleHistory);
  window.addEventListener(ADDRESS_CHANGE, waitForGlide);
  document.addEventListener("click", handleClick);

  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    window.history.scrollRestoration = "auto";
    window.removeEventListener("load", schedule);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("popstate", handleHistory);
    window.removeEventListener(ADDRESS_CHANGE, waitForGlide);
    document.removeEventListener("click", handleClick);
  };
}
