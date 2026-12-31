"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { SearchIcon } from "@/components/Icons/Icons";
import { TextField } from "@/components/TextField/TextField";
import type { Step } from "@/lib/server/sample-data";
import { useSteps } from "../../client/useSteps";
import { StepTracker } from "../StepTracker/StepTracker";
import styles from "./InvestigationForm.module.css";

/** The only order with a sample report. */
const SAMPLE_ORDER = "ORD-10245";

/** Asks for an order number, plays the five steps, and then links to the report. */
export function InvestigationForm({ steps }: { steps: Step[] }) {
  const [order, setOrder] = useState(SAMPLE_ORDER);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { done, running, chosen, start, choose } = useSteps();
  const finished = done === steps.length && !running;

  /** Starts the investigation, or says what is wrong and goes back to the field. */
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (running) return;
    const wanted = order.trim().toUpperCase();
    const problem = !/^ORD-[0-9]+$/.test(wanted)
      ? `Enter an order number such as ${SAMPLE_ORDER}.`
      : wanted !== SAMPLE_ORDER
        ? `This sample has a report for ${SAMPLE_ORDER} only.`
        : "";
    setError(problem);
    if (problem) inputRef.current?.focus();
    else start();
  }

  return (
    <Card variant="compact" stack aria-label="New investigation">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <TextField
            ref={inputRef}
            id="order-number"
            label="Order number"
            autoComplete="off"
            icon={<SearchIcon />}
            value={order}
            error={error}
            onChange={(event) => {
              setOrder(event.target.value);
              setError("");
            }}
          />
        </div>
        <div className={styles.submit}>
          <Button type="submit" size="fit">
            {running ? "Investigating" : finished ? "Run again" : "Investigate"}
          </Button>
        </div>
      </form>
      <div className={styles.steps}>
        <CardHeading id="steps-heading" title="How PayTrace finds the answer">
          Choose a step to see what it does. Only one of the five uses AI.
        </CardHeading>
        <StepTracker steps={steps} done={done} running={running} chosen={chosen} onChoose={choose} />
        <div className={styles.outcome} aria-live="polite">
          {finished && (
            <div className={styles.result}>
              <div>
                <p className={styles.answer}>The customer paid, but the order was never updated.</p>
                <p className={styles.note}>2 problems found. Every record in the report was checked.</p>
              </div>
              <ButtonLink size="fit" href={`/investigations/${SAMPLE_ORDER}`}>
                Open the report
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
