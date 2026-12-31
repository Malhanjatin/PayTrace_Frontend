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

/** Three lines, for the button that opens a menu. */
export function MenuIcon() {
  return (
    <Icon>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  );
}

/** Arrow head pointing down, for something that opens. */
export function ChevronIcon() {
  return (
    <Icon>
      <path d="m6 9.5 6 6 6-6" />
    </Icon>
  );
}

/** Magnifying glass, for searching. */
export function SearchIcon() {
  return (
    <Icon>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m15.5 15.5 4.5 4.5" />
    </Icon>
  );
}

/** Headset, for a support team. */
export function HeadsetIcon() {
  return (
    <Icon>
      <rect x="3.5" y="13" width="4" height="6" rx="1.75" />
      <rect x="16.5" y="13" width="4" height="6" rx="1.75" />
      <path d="M4.5 13v-1.5a7.5 7.5 0 0 1 15 0V13" />
    </Icon>
  );
}

/** Two arrows in a loop, for something that happens again. */
export function RepeatIcon() {
  return (
    <Icon>
      <path d="M4.5 11V9.5a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M19.5 13v1.5a3 3 0 0 1-3 3h-12m3 3-3-3 3-3" />
    </Icon>
  );
}

/** List with dots, for a list of orders. */
export function ListIcon() {
  return (
    <Icon>
      <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5v.01M4.5 12v.01M4.5 17.5v.01" />
    </Icon>
  );
}

/** Two points joined by a path, for a timeline. */
export function RouteIcon() {
  return (
    <Icon>
      <circle cx="6" cy="18.5" r="2" />
      <circle cx="18" cy="5.5" r="2" />
      <path d="M8 18.5h7.5a3.25 3.25 0 0 0 0-6.5h-7a3.25 3.25 0 0 1 0-6.5H16" />
    </Icon>
  );
}

/** Shield with a tick, for something that was checked. */
export function ShieldCheckIcon() {
  return (
    <Icon>
      <path d="M12 3.5 5 6v5.5c0 4.25 2.9 7.4 7 9 4.1-1.6 7-4.75 7-9V6z" />
      <path d="m9 12 2.25 2.25L15.25 10" />
    </Icon>
  );
}
