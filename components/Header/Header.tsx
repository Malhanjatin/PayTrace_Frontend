import { Logo } from "../Logo/Logo";
import styles from "./Header.module.css";

/**
 * The bar at the top of every page: the logo on the left and who PayTrace is
 * for on the right. Phones show only the logo, because both do not fit.
 */
export function Header() {
  return (
    <header className={styles.header}>
      <Logo />
      <p className={styles.tagline}>
        <span className={styles.accent}>Payment tracing</span> for support and engineering teams
      </p>
    </header>
  );
}
