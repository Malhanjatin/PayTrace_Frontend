import { Logo } from "../Logo/Logo";
import styles from "./Header.module.css";

/**
 * The bar at the top of every page: the logo on the left and who PayTrace is
 * for on the right. Phones hide that text, because both do not fit.
 *
 * @param children Optional button for the far right, such as "Sign out".
 */
export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className={styles.header}>
      <Logo />
      <p className={styles.tagline}>
        <span className={styles.accent}>Payment tracing</span> for support and engineering teams
      </p>
      {children}
    </header>
  );
}
