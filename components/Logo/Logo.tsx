import { useId } from "react";
import styles from "./Logo.module.css";

/** The path of the P: up the stem, round the bowl, and stopping before it closes. */
const TRACE = "M13 31V9h8.5a7.5 7.5 0 0 1 0 15";

/**
 * The PayTrace logo: the mark and the name beside it.
 *
 * The mark is a P drawn as the path of a payment. It starts at a solid dot,
 * passes a second one, and stops at an open orange ring before the P closes.
 * It is hidden from screen readers because the name next to it says the same.
 *
 * When the page loads the path draws itself, then one light runs along it to the
 * ring. The light runs again while the pointer is over the logo. It does not
 * repeat by itself, because constant movement distracts from the page.
 *
 * With href the logo is a link. It is a plain link and not the one from Next.js,
 * so the browser loads the page again from the top, even when it is already open.
 *
 * app/icon.svg is a copy of this drawing for the browser tab. Change both together.
 */
export function Logo({ href }: { href?: string }) {
  // A page can show the logo twice, and an id may be used only once.
  const gradientId = useId();
  const drawing = (
    <>
      <svg className={styles.mark} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="13" y1="9" x2="24" y2="28">
            <stop className={styles.traceStart} offset="0" />
            <stop className={styles.traceEnd} offset="1" />
          </linearGradient>
        </defs>
        {/* pathLength="1" lets the CSS treat the whole path as length 1. */}
        <path className={styles.trace} d={TRACE} pathLength="1" stroke={`url(#${gradientId})`} />
        <path className={styles.light} d={TRACE} pathLength="1" />
        <circle className={styles.dot} cx="13" cy="31" r="3" />
        <circle className={`${styles.dot} ${styles.second}`} cx="13" cy="9" r="3" />
        <circle className={styles.halo} cx="21.5" cy="24" r="3.25" />
        <circle className={styles.ring} cx="21.5" cy="24" r="3.25" />
      </svg>
      <span className={styles.name}>
        Pay<span className={styles.nameAccent}>Trace</span>
      </span>
    </>
  );

  if (!href) return <div className={styles.logo}>{drawing}</div>;
  return (
    <a className={styles.logo} href={href}>
      {drawing}
    </a>
  );
}
