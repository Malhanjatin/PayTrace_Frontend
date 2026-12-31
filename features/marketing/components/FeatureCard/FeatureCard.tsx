import type { ReactNode } from "react";
import { Card } from "@/components/Card/Card";
import styles from "./FeatureCard.module.css";

type FeatureCardProps = {
  icon: ReactNode;
  title: string;
  /** "problem" is orange and "solution" is purple. */
  tone: "problem" | "solution";
  children: ReactNode;
};

/** A card with an icon, a short title and one or two sentences. */
export function FeatureCard({ icon, title, tone, children }: FeatureCardProps) {
  return (
    <Card variant="compact">
      <span className={`${styles.icon} ${styles[tone]}`}>{icon}</span>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.text}>{children}</p>
    </Card>
  );
}
