import { Diagram, DiagramBox } from "@/components/Diagram/Diagram";
import { TraceDot, TracePath } from "@/components/TracePath/TracePath";
import { formatRupees } from "@/lib/formatRupees";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./FlowDiagram.module.css";

const TOP = "M210 82H920";
/** Leaves the main line before the gateway: payments that were not paid. */
const NOT_PAID = "M210 82H270C330 82 320 212 372 212H398";
/** Leaves the main line after the gateway: paid, but the shop never updated. */
const STOPPED = "M210 82H720C782 82 772 212 822 212H846";

/** The path of all payments of the week, from start to shop, with the two places where some stopped. */
export function FlowDiagram({ flow }: Pick<Overview, "flow">) {
  return (
    <Diagram
      size="large"
      width={1130}
      height={262}
      label={`${flow.started} payments started. The gateway captured ${flow.captured}. The shop updated ${flow.shopUpdated}. ${flow.stopped} stopped on the way, and ${flow.notPaid} were not paid.`}
    >
      <TracePath d="M290 92C330 92 320 212 372 212H398" tone="branch" width={6} delay={0.5} />
      <TracePath d="M740 90C782 90 772 212 822 212H838" tone="failed" width={4} delay={1.3} />
      <TracePath d="M210 82H465" tone="flow" width={38} delay={0.1} time={0.8} />
      <TracePath d="M665 82H920" tone="flow" width={33} delay={0.9} time={0.8} />
      {[0.9, 1.3, 1.7, 2.1].map((delay) => (
        <TraceDot key={delay} path={TOP} tone="light" delay={delay} time={2.2} />
      ))}
      {[1.1, 1.9].map((delay) => (
        <TraceDot key={delay} path={NOT_PAID} tone="soft" size={4.5} delay={delay} time={1.7} />
      ))}
      <TraceDot path={STOPPED} tone="failed" size={6} delay={1.5} time={2.4} />

      <DiagramBox
        x={10}
        y={30}
        width={200}
        height={104}
        delay={0}
        value={flow.started}
        title="Payments started"
        note="Last 7 days"
      />
      <DiagramBox
        x={465}
        y={30}
        width={200}
        height={104}
        delay={0.7}
        value={flow.captured}
        title="Gateway captured"
        note="The customer paid"
      />
      <DiagramBox
        x={920}
        y={30}
        width={200}
        height={104}
        delay={1.5}
        value={flow.shopUpdated}
        title="Shop updated"
        note="The order is paid"
      />

      <circle className={styles.notPaid} cx={404} cy={212} r={6} data-trace="pop" data-delay={1.3} />
      <g data-trace="fade" data-delay={1.3}>
        <text className={styles.title} x={424} y={209}>
          {flow.notPaid} not paid
        </text>
        <text className={styles.note} x={424} y={230}>
          {flow.notPaidFailed} failed, {flow.notPaidWaiting} still waiting
        </text>
      </g>

      <circle className={styles.halo} cx={848} cy={212} r={10} data-trace="halo" data-delay={3.6} />
      <circle className={styles.stopped} cx={848} cy={212} r={9} data-trace="pop" data-delay={2.2} />
      <g data-trace="fade" data-delay={2.3}>
        <text className={`${styles.title} ${styles.failed}`} x={872} y={209}>
          {flow.stopped} stopped here
        </text>
        <text className={styles.note} x={872} y={230}>
          {formatRupees(flow.stoppedAmountInr)} paid, orders pending
        </text>
      </g>
    </Diagram>
  );
}
