import { Card } from "@/components/Card/Card";
import { SparkIcon } from "@/components/Icons/Icons";
import { Tag } from "@/components/Tag/Tag";
import { TextLink } from "@/components/TextLink/TextLink";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./AiSummary.module.css";

/** The page behind each link. The data only holds the name of a page, never an address. */
const PAGES = new Map([
  ["report", "/investigations/ORD-10245"],
  ["payments", "/payments"],
  ["investigations", "/investigations"],
]);

/** What needs attention today, in three short texts. The texts are made up: no AI is called. */
export function AiSummary({ items }: { items: Overview["aiSummary"] }) {
  return (
    <Card variant="compact" tone="ai" stack aria-labelledby="summary-heading">
      <div className={styles.top}>
        <div className={styles.heading}>
          <span className={styles.icon}>
            <SparkIcon />
          </span>
          <h2 id="summary-heading">What needs you today</h2>
          <Tag tone="ai">AI</Tag>
          <Tag tone="sample">Sample</Tag>
        </div>
        <p className={styles.small}>Written at 10:20 from checked findings</p>
      </div>
      <ul className={styles.items}>
        {items.map(({ title, text, link, page }) => (
          <li key={title}>
            <p className={styles.title}>{title}</p>
            <p className={styles.text}>{text}</p>
            <TextLink href={PAGES.get(page) ?? "/investigations"}>{link}</TextLink>
          </li>
        ))}
      </ul>
      <p className={`${styles.small} ${styles.limits}`}>
        PayTrace counted the orders and payments. AI only wrote these sentences.
      </p>
    </Card>
  );
}
