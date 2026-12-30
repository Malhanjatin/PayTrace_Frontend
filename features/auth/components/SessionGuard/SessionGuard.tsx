"use client";

import { useEffect } from "react";
import { reloadOnSessionChange } from "../../client/sessionChange";

/**
 * Shows nothing. While it is on a page, the page reloads if someone signs in or
 * out in another tab, or if the Back button brings back an old copy. This is in
 * the dashboard layout, so it covers every private page.
 */
export function SessionGuard() {
  useEffect(() => reloadOnSessionChange(), []);
  return null;
}
