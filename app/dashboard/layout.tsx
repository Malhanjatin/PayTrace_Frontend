import { Header } from "@/components/Header/Header";
import { LogoutButton } from "@/features/auth/components/LogoutButton/LogoutButton";
import { SessionGuard } from "@/features/auth/components/SessionGuard/SessionGuard";
import styles from "./layout.module.css";

/**
 * The frame around every page under /dashboard: the header at the top, and the
 * page below it with the shared width and spacing.
 *
 * It does not check the session. Every page must call requireSession itself.
 *
 * @param children The page being shown.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <SessionGuard />
      <Header>
        <LogoutButton />
      </Header>
      <main>{children}</main>
    </div>
  );
}
