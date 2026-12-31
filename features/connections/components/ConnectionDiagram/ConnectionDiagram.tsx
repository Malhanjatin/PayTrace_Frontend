import { Diagram, DiagramBox } from "@/components/Diagram/Diagram";
import { TracePath } from "@/components/TracePath/TracePath";
import styles from "./ConnectionDiagram.module.css";

/** The longest company name that fits in its box. */
const LONGEST_NAME = 12;

const LINES = [
  { d: "M230 87H303", delay: 0.1 },
  { d: "M1000 130V178H413V130", delay: 0.8 },
  { d: "M523 87H596", delay: 2 },
];

/** What PayTrace reads and what it passes on. No line goes back to the database of the shop. */
export function ConnectionDiagram({ companyName }: { companyName: string }) {
  const owner = companyName.length > LONGEST_NAME ? "Your" : `${companyName}'s`;
  return (
    <Diagram
      size="large"
      width={1130}
      height={212}
      label="PayTrace reads the shop database and the gateway. AI receives masked facts only. Nothing goes back to the shop database."
    >
      {LINES.map(({ d, delay }) => (
        <TracePath
          key={d}
          d={d}
          tone="accent"
          delay={delay}
          dots={[
            { tone: "failed", size: 6, delay: delay + 0.2, time: 1.5 },
            { tone: "light", delay: delay + 0.7, time: 1.5 },
          ]}
        />
      ))}
      <DiagramBox large x={10} y={44} width={220} height={86} title={`${owner} database`} note="Orders and payments" />
      <DiagramBox large main x={303} y={44} width={220} height={86} title="PayTrace" note="Compares and decides" />
      <DiagramBox large x={596} y={44} width={220} height={86} title="AI" note="Explains the result" />
      <DiagramBox large x={890} y={44} width={220} height={86} title="Gateway" note="Confirms payments" />
      <text className={styles.label} x={266} y={28}>
        Read only
      </text>
      <text className={styles.label} x={560} y={28}>
        Private details removed
      </text>
      <text className={styles.label} x={706} y={200}>
        Payment status
      </text>
    </Diagram>
  );
}
