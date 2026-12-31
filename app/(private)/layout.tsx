import { Header } from "@/components/Header/Header";
import { MainMenu } from "@/components/MainMenu/MainMenu";
import { Tag } from "@/components/Tag/Tag";
import { isSampleDataAllowed } from "@/config/env";
import { LogoutButton } from "@/features/auth/components/LogoutButton/LogoutButton";
import { SessionGuard } from "@/features/auth/components/SessionGuard/SessionGuard";
import { requireSession } from "@/features/auth/server/requireSession";
import styles from "./layout.module.css";

const PAGES = [
  { href: "/dashboard", label: "Overview" },
  { href: "/payments", label: "Payments" },
  { href: "/investigations", label: "Investigations" },
];
const ADMIN_PAGES = [
  { href: "/mapping", label: "Schema mapping" },
  { href: "/connection", label: "Connection" },
];

/**
 * The frame around every signed-in page: the header with the menu, the page, and
 * a line at the bottom that says the data is made up.
 *
 * It reads the session only to show who is signed in. Next.js does not run a layout
 * again when moving between its pages, so every page must call requireSession itself.
 *
 * @param children The page being shown.
 */
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const { email, companyName, role } = await requireSession();
  const showsSampleData = isSampleDataAllowed();
  return (
    <div className={styles.page}>
      <SessionGuard />
      <Header hideTagline nav={<MainMenu items={role === "admin" ? [...PAGES, ...ADMIN_PAGES] : PAGES} />}>
        <div className={styles.account}>
          {showsSampleData && <Tag tone="sample">Sample data</Tag>}
          <p className={styles.user}>
            <span className={styles.hidden}>Signed in to </span>
            <span className={styles.company}>{companyName}</span>
            <span className={styles.hidden}> as </span>
            <span className={styles.email}>
              {email}, {role}
            </span>
          </p>
          <LogoutButton />
        </div>
      </Header>
      <main className={styles.main}>{children}</main>
      {showsSampleData && (
        <footer className={styles.footer}>Sample data for design. No real orders or customers.</footer>
      )}
    </div>
  );
}
