import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm/LoginForm";
import { LoginSidePanel } from "@/features/auth/components/LoginSidePanel/LoginSidePanel";
import { AboutSection } from "@/features/marketing/components/AboutSection/AboutSection";
import { ContactSection } from "@/features/marketing/components/ContactSection/ContactSection";
import { HelpSection } from "@/features/marketing/components/HelpSection/HelpSection";
import { HowItWorksSection } from "@/features/marketing/components/HowItWorksSection/HowItWorksSection";
import { ProblemSection } from "@/features/marketing/components/ProblemSection/ProblemSection";
import { ProductSection } from "@/features/marketing/components/ProductSection/ProductSection";
import { SiteFooter } from "@/features/marketing/components/SiteFooter/SiteFooter";
import { SiteHeader } from "@/features/marketing/components/SiteHeader/SiteHeader";
import { SIGN_IN_ID } from "@/features/marketing/content";
import styles from "./page.module.css";

/** Text for the browser tab and for search engines. */
export const metadata: Metadata = {
  title: "PayTrace | Find out why a paid order is stuck",
  description:
    "PayTrace follows each payment from the gateway to your order and explains in plain words why it got stuck. For support and engineering teams.",
};

/**
 * The /login page: signing in on the first screen, and what PayTrace is below it.
 * It only arranges the parts; each component handles itself.
 *
 * LoginForm comes before LoginSidePanel in the HTML so that phones and screen
 * readers reach the form first. On wide screens page.module.css moves the form
 * to the right-hand column.
 */
export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <div className={styles.firstScreen}>
          <div id={SIGN_IN_ID} className={styles.form}>
            <LoginForm />
          </div>
          <LoginSidePanel />
        </div>
        <div className={styles.sections}>
          <ProblemSection />
          <ProductSection />
          <HowItWorksSection />
          <AboutSection />
          <HelpSection />
          <ContactSection />
        </div>
      </main>
      <div className={styles.page}>
        <SiteFooter />
      </div>
    </>
  );
}
