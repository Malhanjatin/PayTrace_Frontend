"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { Columns } from "@/components/Columns/Columns";
import { SparkIcon } from "@/components/Icons/Icons";
import { Tag } from "@/components/Tag/Tag";
import { ToggleButton } from "@/components/ToggleButton/ToggleButton";
import type { Report } from "@/lib/server/sample-data";
import { scrollIfBelow } from "@/lib/scrollIfBelow";
import styles from "./Explanation.module.css";

type ExplanationProps = Pick<Report, "explanation" | "evidence" | "evidenceNote" | "time">;

/**
 * The AI explanation beside its evidence. Choosing a record ID in the text marks
 * the record it comes from. The text is made up: no AI is called.
 */
export function Explanation({ explanation, evidence, evidenceNote, time }: ExplanationProps) {
  /** The kind of the marked record. An ID is not enough: pay_71 is in the shop and at the gateway. */
  const [marked, setMarked] = useState("");
  const [useful, setUseful] = useState<"yes" | "no" | "">("");
  const evidenceRef = useRef<HTMLDivElement>(null);

  /** Marks a record, and scrolls to it on a phone. */
  function showRecord(record: string) {
    setMarked(record);
    scrollIfBelow(evidenceRef.current);
  }

  return (
    <Columns split="wide-first">
      <Card variant="compact" stack aria-labelledby="explanation-heading">
        <div className={styles.heading}>
          <span className={styles.icon}>
            <SparkIcon />
          </span>
          <h2 id="explanation-heading">AI explanation</h2>
          <Tag tone="ai">AI</Tag>
          <Tag tone="sample">Sample</Tag>
        </div>
        <p className={styles.muted}>Choose a record ID to see its proof.</p>
        {explanation.map(({ title, probable, parts }) => (
          <div key={title}>
            <h3 className={probable ? `${styles.title} ${styles.probable}` : styles.title}>{title}</h3>
            <p className={styles.text}>
              {parts.map((part, index) =>
                part.record ? (
                  <button
                    key={index}
                    className={styles.record}
                    type="button"
                    aria-label={`Show record ${part.id}`}
                    aria-pressed={marked === part.record}
                    onClick={() => showRecord(part.record)}
                  >
                    {part.id}
                  </button>
                ) : (
                  part.text
                ),
              )}
            </p>
          </div>
        ))}
        <div className={styles.feedback} role="group" aria-labelledby="useful-question">
          <span id="useful-question" className={styles.muted}>
            Was this explanation useful?
          </span>
          <ToggleButton pressed={useful === "yes"} onClick={() => setUseful("yes")}>
            Yes
          </ToggleButton>
          <ToggleButton pressed={useful === "no"} onClick={() => setUseful("no")}>
            No
          </ToggleButton>
          <span className={styles.muted} aria-live="polite">
            {useful && "Thank you. Sample only, not saved."}
          </span>
        </div>
      </Card>
      <div ref={evidenceRef} className={styles.evidence}>
        <Card variant="compact" stack aria-labelledby="evidence-heading">
          <CardHeading id="evidence-heading" title="Evidence">
            <span aria-live="polite">
              {marked ? "Showing the record you chose." : `${evidence.length} records, collected at ${time}.`}
            </span>
          </CardHeading>
          <ul className={styles.items}>
            {evidence.map(({ record, id, status, source }) => (
              <li
                key={record}
                className={marked === record ? `${styles.item} ${styles.marked}` : styles.item}
                aria-current={marked === record ? "true" : undefined}
              >
                <p className={styles.words}>
                  <span className={styles.id}>{id}</span>
                  <span>{status}</span>
                </p>
                <p className={styles.source}>{source}</p>
              </li>
            ))}
          </ul>
          <p className={styles.muted}>{evidenceNote}</p>
        </Card>
      </div>
    </Columns>
  );
}
