"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { requestLogout } from "../../client/requestLogout";
import { leaveSession } from "../../client/sessionChange";
import styles from "./LogoutButton.module.css";

/**
 * Signs the user out and goes to /login. If that fails the user is told, because
 * on a shared computer they must know that they are still signed in.
 */
export function LogoutButton() {
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Signs out. On success it stays busy until /login replaces the page. */
  async function handleClick() {
    setSending(true);
    setFailed(false);
    if (await requestLogout()) return leaveSession("/login");
    setFailed(true);
    setSending(false);
  }

  return (
    <div className={styles.logout}>
      {/* Always on the page, so screen readers announce the text when it appears. */}
      <p className={styles.error} role="alert">
        {failed && "You are still signed in. Try again."}
      </p>
      <Button variant="secondary" loadingText={sending && "Signing out"} onClick={handleClick}>
        Sign out
      </Button>
    </div>
  );
}
