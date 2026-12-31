"use client";

import { useState } from "react";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import type { Report } from "@/lib/server/sample-data";
import styles from "./NextSteps.module.css";

/** A list to tick off. The ticks are not saved. */
export function NextSteps({ steps }: { steps: Report["nextSteps"] }) {
  const [done, setDone] = useState<string[]>([]);
  return (
    <Card variant="compact" tone="tinted" stack aria-labelledby="next-heading">
      <CardHeading id="next-heading" title="What to do next">
        <span aria-live="polite">
          {done.length} of {steps.length} done
        </span>
      </CardHeading>
      <ul>
        {steps.map(({ title, text }) => (
          <li key={title}>
            <label className={styles.step}>
              <input
                className={styles.box}
                type="checkbox"
                checked={done.includes(title)}
                onChange={(event) =>
                  setDone(event.target.checked ? [...done, title] : done.filter((other) => other !== title))
                }
              />
              <span>
                <span className={styles.title}>{title}</span>
                <span className={styles.text}>{text}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}
