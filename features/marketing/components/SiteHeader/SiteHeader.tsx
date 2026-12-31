import { Header } from "@/components/Header/Header";
import { PAGE_ADDRESS } from "../../content";
import { MobileMenu } from "../MobileMenu/MobileMenu";
import { SectionLinks } from "../SectionLinks/SectionLinks";
import { SignInLink } from "../SignInLink/SignInLink";
import styles from "./SiteHeader.module.css";

/**
 * The header of the public page. It is the shared Header with links to the
 * sections, and it stays at the top while scrolling.
 *
 * When space gets tight the tagline goes first. Narrower still, the links move
 * into a menu. The logo loads the page again from the top.
 */
export function SiteHeader() {
  return (
    <div className={styles.bar}>
      <div className={styles.inner}>
        <Header
          logoHref={PAGE_ADDRESS}
          nav={
            <nav className={styles.nav} aria-label="Main">
              <SectionLinks />
            </nav>
          }
        >
          <div className={styles.actions}>
            <SignInLink />
            <div className={styles.menu}>
              <MobileMenu />
            </div>
          </div>
        </Header>
      </div>
    </div>
  );
}
