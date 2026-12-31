import { HeadsetIcon, RepeatIcon, SearchIcon } from "@/components/Icons/Icons";
import { FeatureCard } from "../FeatureCard/FeatureCard";
import { Section } from "../Section/Section";
import styles from "./ProblemSection.module.css";

/** What goes wrong today, for support, engineers and customers. The only orange section. */
export function ProblemSection() {
  return (
    <Section
      id="problem"
      heading="The money moved. The order didn't."
      intro="A customer pays, but the order stays pending. The answer is spread across the order database, the payment gateway and the webhook records."
    >
      <div className={styles.cards}>
        <FeatureCard tone="problem" icon={<HeadsetIcon />} title="Support is stuck">
          The customer wants an answer, but support cannot see what the gateway recorded.
        </FeatureCard>
        <FeatureCard tone="problem" icon={<SearchIcon />} title="Engineers lose time">
          Someone has to search tables, payment attempts and webhook errors by hand.
        </FeatureCard>
        <FeatureCard tone="problem" icon={<RepeatIcon />} title="Customers may pay twice">
          Without a clear answer, a customer may be asked to pay again for something already paid.
        </FeatureCard>
      </div>
    </Section>
  );
}
