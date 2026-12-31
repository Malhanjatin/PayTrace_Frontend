"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { CardHeading } from "../CardHeading/CardHeading";
import { Trace } from "../TracePath/Trace";

type TraceCardProps = {
  id: string;
  title: string;
  /** One sentence below the heading. */
  note: string;
  /** Raise this number to play it again from outside the card. */
  run?: number;
  /** The diagram, built from TracePath and parts with data-trace. */
  children: ReactNode;
};

/** A card with an animated diagram and a "Replay the trace" button. */
export function TraceCard({ id, title, note, run = 0, children }: TraceCardProps) {
  const [replays, setReplays] = useState(0);
  return (
    <Card variant="compact" stack aria-labelledby={id}>
      <CardHeading
        id={id}
        title={title}
        action={
          <Button variant="secondary" size="fit" onClick={() => setReplays(replays + 1)}>
            Replay the trace
          </Button>
        }
      >
        {note}
      </CardHeading>
      <Trace run={run + replays}>{children}</Trace>
    </Card>
  );
}
