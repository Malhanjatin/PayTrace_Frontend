import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { LoginForm } from "@/features/auth/components/LoginForm/LoginForm";
import { LoginSidePanel } from "@/features/auth/components/LoginSidePanel/LoginSidePanel";
import styles from "./page.module.css";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Sign in | PayTrace" };

/**
 * The /login page. It only arranges the parts; each component handles itself.
 *
 * LoginForm comes before LoginSidePanel in the HTML so that phones and screen
 * readers reach the form first. On wide screens page.module.css moves the form
 * to the right-hand column.
 */
export default function LoginPage() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <div className={styles.form}>
          <LoginForm />
        </div>
        <LoginSidePanel />
      </main>
    </div>
  );
}
