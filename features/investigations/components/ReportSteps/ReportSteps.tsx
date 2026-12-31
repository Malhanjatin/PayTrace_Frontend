"use client";

import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import type { Step } from "@/lib/server/sample-data";
import { useSteps } from "../../client/useSteps";
import { StepTracker } from "../StepTracker/StepTracker";

/** The finished steps behind a report, which can play again. */
export function ReportSteps({ steps }: { steps: Step[] }) {
  const { done, running, chosen, start, choose } = useSteps(true);
  return (
    <Card variant="compact" stack aria-labelledby="steps-heading">
      <CardHeading
        id="steps-heading"
        title="How PayTrace reached this answer"
        action={
          <Button variant="secondary" size="fit" onClick={start}>
            {running ? "Running" : "Replay the steps"}
          </Button>
        }
      >
        Choose a step to see what went in and what came out.
      </CardHeading>
      <StepTracker steps={steps} done={done} running={running} chosen={chosen} onChoose={choose} />
    </Card>
  );
}
