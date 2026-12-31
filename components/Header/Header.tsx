import { Logo } from "../Logo/Logo";
import styles from "./Header.module.css";

type HeaderProps = {
  nav?: React.ReactNode;
  logoHref?: string;
  hideTagline?: boolean;
  children?: React.ReactNode;
};

/**
 * The bar at the top of every page: the logo on the left and who PayTrace is
 * for on the right. Phones hide that text, because both do not fit.
 *
 * @param nav Optional links between the logo and the text. The text is hidden when both do not fit.
 * @param logoHref Optional page the logo leads to.
 * @param hideTagline Leaves the text out, for pages that need the room. On a phone the rest may use two rows.
 * @param children Optional button for the far right, such as "Sign out".
 */
export function Header({ nav, logoHref, hideTagline, children }: HeaderProps) {
  const classNames = [styles.header, nav && styles.withNav, hideTagline && styles.withoutTagline];
  return (
    <header className={classNames.filter(Boolean).join(" ")}>
      <Logo href={logoHref} />
      {nav}
      {!hideTagline && (
        <p className={styles.tagline}>
          <span className={styles.accent}>Payment tracing</span> for support and engineering teams
        </p>
      )}
      {children}
    </header>
  );
}
