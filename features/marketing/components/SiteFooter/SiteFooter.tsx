import { Logo } from "@/components/Logo/Logo";
import { PAGE_ADDRESS, SECTIONS } from "../../content";
import styles from "./SiteFooter.module.css";

/** The bottom of the public page: logo, one sentence, the section links and the year. */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div>
        <Logo href={PAGE_ADDRESS} />
        <p className={styles.text}>Find out why a paid order is stuck</p>
      </div>
      <nav aria-label="Footer">
        <ul className={styles.links}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a className={styles.link} href={`/${id}`}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className={styles.year}>© {new Date().getFullYear()} PayTrace</p>
    </footer>
  );
}
