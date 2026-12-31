import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import type { Report } from "@/lib/server/sample-data";
import styles from "./AiLimits.module.css";

/** What the AI was given, wrote and did not decide. */
export function AiLimits({ limits }: { limits: Report["aiLimits"] }) {
  return (
    <Card variant="compact" stack aria-labelledby="limits-heading">
      <CardHeading id="limits-heading" title="What AI did in this report">
        Clear limits keep the answer trustworthy.
      </CardHeading>
      <div className={styles.limits}>
        {limits.map(({ title, items }) => (
          <div key={title}>
            <h3 className={styles.title}>{title}</h3>
            <ul className={styles.items}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
