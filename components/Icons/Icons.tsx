import type { ReactNode } from "react";
import styles from "./Icons.module.css";

/**
 * The frame shared by every icon, so they all have the same line style. Lines
 * take the colour of the text around them. Icons are hidden from screen readers
 * because the label or message beside them says the same thing.
 *
 * @param small Use beside small text.
 * @param children The shapes to draw, on a 24 by 24 grid.
 */
function Icon({ small = false, children }: { small?: boolean; children: ReactNode }) {
  return (
    <svg className={small ? `${styles.icon} ${styles.small}` : styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Envelope, for email fields. */
export function MailIcon() {
  return (
    <Icon>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 7.5 12 13l8.5-5.5" />
    </Icon>
  );
}

/** Closed lock, for password fields. */
export function LockIcon() {
  return (
    <Icon>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

/**
 * The picture on the show/hide password button.
 *
 * @param crossed Draws a line through the eye, meaning a click hides the password.
 */
export function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <Icon>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M4 20 20 4" />}
    </Icon>
  );
}

/** Exclamation mark in a circle, beside every error message. */
export function ErrorIcon() {
  return (
    <Icon small>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5M12 16.25v.01" />
    </Icon>
  );
}

/** Tick, for a step that worked. */
export function CheckIcon() {
  return (
    <Icon>
      <path d="m6 12.5 4 4 8-9" />
    </Icon>
  );
}

/** Cross, for a step that failed. */
export function CrossIcon() {
  return (
    <Icon>
      <path d="m7 7 10 10M17 7 7 17" />
    </Icon>
  );
}

/** Arrow pointing right, for a recommended next step. */
export function ArrowIcon() {
  return (
    <Icon>
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </Icon>
  );
}

/** Four-pointed spark, for AI content only. */
export function SparkIcon() {
  return (
    <Icon>
      <path d="M12 3.5 14 10l6.5 2-6.5 2-2 6.5-2-6.5L3.5 12l6.5-2z" />
    </Icon>
  );
}
