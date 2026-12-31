import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { Trace } from "@/components/TracePath/Trace";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./GatewayShares.module.css";

/** The share of payments that worked, for each gateway. */
export function GatewayShares({ gateways }: Pick<Overview, "gateways">) {
  return (
    <Card variant="compact" stack aria-labelledby="gateways-heading">
      <CardHeading id="gateways-heading" title="Gateway B succeeds less often">
        Share of payments that worked, last 7 days.
      </CardHeading>
      <Trace>
        <ul className={styles.gateways}>
          {gateways.map(({ name, successful, failed, pending }, index) => {
            /** The part of all payments of this gateway, such as 89.8%. */
            const share = (count: number) => `${((count / (successful + failed + pending)) * 100).toFixed(1)}%`;
            const delay = index * 0.15;
            return (
              <li key={name} className={styles.gateway}>
                <p className={styles.words}>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.share}>{share(successful)}</span>
                </p>
                <div className={styles.bar} aria-hidden="true">
                  <svg className={styles.ok} width={share(successful)} data-trace="grow-right" data-delay={delay} />
                  <svg className={styles.failed} width={share(failed)} data-trace="grow-right" data-delay={delay + 0.45} />
                  <span className={styles.waiting} />
                </div>
                <p className={styles.counts}>
                  {successful} successful, {failed} failed, {pending} pending
                </p>
              </li>
            );
          })}
        </ul>
      </Trace>
    </Card>
  );
}
