import { ListIcon, RouteIcon, ShieldCheckIcon, SparkIcon } from "@/components/Icons/Icons";
import { FeatureCard } from "../FeatureCard/FeatureCard";
import { Section } from "../Section/Section";
import styles from "./ProductSection.module.css";

/** What PayTrace gives, as a 2 by 2 grid beside the heading. */
export function ProductSection() {
  return (
    <Section id="product" layout="split" heading="One order number. The full story.">
      <div className={styles.grid}>
        <FeatureCard tone="solution" icon={<ListIcon />} title="Stuck order list">
          See which paid orders need attention.
        </FeatureCard>
        <FeatureCard tone="solution" icon={<RouteIcon />} title="Clear timeline">
          Follow the order, payment, gateway and webhook in order.
        </FeatureCard>
        <FeatureCard tone="solution" icon={<SparkIcon />} title="AI explanation">
          Read the probable cause and next step in plain words.
        </FeatureCard>
        <FeatureCard tone="solution" icon={<ShieldCheckIcon />} title="Evidence you can check">
          Every record ID in a report is checked against the records collected.
        </FeatureCard>
      </div>
    </Section>
  );
}
