import { Header } from "@/components/Header/Header";
import styles from "./layout.module.css";

/**
 * The frame around every page under /dashboard: the header at the top, and the
 * page below it with the shared width and spacing.
 *
 * @param children The page being shown.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <Header />
      <main>{children}</main>
    </div>
  );
}
