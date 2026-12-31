import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { Trace } from "@/components/TracePath/Trace";
import type { Payment } from "@/lib/server/sample-data";
import styles from "./PaymentDetails.module.css";

const TONES = new Map([
  ["ok", styles.ok],
  ["failed", styles.failed],
]);

/**
 * One payment: what both sides say, how far it got, and what that means.
 *
 * @param run Goes up to play the path again.
 */
export function PaymentDetails({ payment, run }: { payment: Payment; run: number }) {
  const { path } = payment;
  const facts = [
    { name: "Shop says", value: payment.shopRecord },
    { name: "Gateway says", value: payment.gatewaySays },
    { name: "Gateway", value: payment.gateway },
    { name: "Reason", value: payment.reason },
  ];
  const stops = [
    { text: "Payment started", tone: "ok" },
    { text: path.gateway, tone: path.gatewayTone },
    { text: path.shop, tone: path.shopTone },
  ];
  return (
    <Card variant="compact" tone="tinted" stack aria-labelledby="details-heading">
      <CardHeading id="details-heading" title="Payment details" />
      <div className={styles.details} aria-live="polite">
        <div>
          <p className={styles.soft}>
            {payment.id}, {payment.order}
          </p>
          <p className={styles.amount}>{payment.amount}</p>
        </div>
        <dl>
          {facts.map(({ name, value }) => (
            <div key={name} className={styles.fact}>
              <dt className={styles.soft}>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h3 className={styles.heading}>Where it went</h3>
          <Trace run={run}>
            <ol className={styles.path}>
              {stops.map(({ text, tone }, index) => (
                <li key={index} className={`${styles.stop} ${TONES.get(tone) ?? styles.waiting}`}>
                  <span className={styles.rail} aria-hidden="true">
                    <span className={styles.ring} data-trace="pop" data-delay={index * 0.45} />
                    {index < stops.length - 1 && (
                      <span className={styles.line} data-trace="grow-down" data-delay={index * 0.45 + 0.2} />
                    )}
                  </span>
                  <span className={styles.text} data-trace="fade" data-delay={index * 0.45 + 0.1}>
                    {text}
                  </span>
                </li>
              ))}
            </ol>
          </Trace>
        </div>
        <div>
          <h3 className={styles.heading}>What this means</h3>
          <p className={styles.meaning}>{payment.meaning}</p>
        </div>
        {payment.doesNotMatch && (
          <ButtonLink size="fit" href="/investigations">
            Investigate this order
          </ButtonLink>
        )}
      </div>
    </Card>
  );
}
