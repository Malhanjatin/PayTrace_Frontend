/** Name of the channel between PayTrace tabs in one browser. No data is sent on it. */
const CHANNEL = "paytrace-session-change";

/**
 * Moves to another page after signing in or out, and tells other open tabs.
 *
 * A full page load is used and not the Next.js router, because the router keeps
 * earlier pages in memory and could show them to the next user. replace() also
 * keeps the current page out of the Back button.
 *
 * @param path A fixed path inside PayTrace. Never pass a value from the address bar.
 */
export function leaveSession(path: "/dashboard" | "/login"): void {
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage("changed");
  channel.close();
  window.location.replace(path);
}

/**
 * Reloads the page when it may belong to an earlier session, so the server checks
 * again who is signed in. That happens when another tab signs in or out, and when
 * the Back button restores a page from the browser's memory.
 *
 * @returns A function that stops listening.
 */
export function reloadOnSessionChange(): () => void {
  /** Reloads only if the browser restored the page from memory. */
  function handlePageShow(event: PageTransitionEvent) {
    if (event.persisted) window.location.reload();
  }

  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = () => window.location.reload();
  window.addEventListener("pageshow", handlePageShow);
  return () => {
    channel.close();
    window.removeEventListener("pageshow", handlePageShow);
  };
}
