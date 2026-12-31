"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/Card/Card";
import { Columns } from "@/components/Columns/Columns";
import { DataTable } from "@/components/DataTable/DataTable";
import { SearchIcon } from "@/components/Icons/Icons";
import { StatusChip, toneOf } from "@/components/StatusChip/StatusChip";
import { TextField } from "@/components/TextField/TextField";
import { ToggleButton } from "@/components/ToggleButton/ToggleButton";
import type { Payment } from "@/lib/server/sample-data";
import { scrollIfBelow } from "@/lib/scrollIfBelow";
import { PaymentDetails } from "../PaymentDetails/PaymentDetails";
import styles from "./PaymentsBoard.module.css";

const FILTERS = ["All", "Successful", "Failed", "Pending", "Do not match"];

/** Tells whether a payment belongs under a filter. */
function matches(payment: Payment, filter: string) {
  if (filter === "All") return true;
  return filter === "Do not match" ? payment.doesNotMatch : payment.shopRecord === filter;
}

/** The list of payments with its filters and search, and the details of the chosen one. */
export function PaymentsBoard({ payments }: { payments: Payment[] }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [chosenId, setChosenId] = useState("pay_71");
  /** Goes up with every choice, so the path plays again. */
  const [run, setRun] = useState(0);
  const detailsRef = useRef<HTMLDivElement>(null);

  const wanted = search.trim().toUpperCase();
  const shown = payments.filter((payment) => matches(payment, filter) && payment.order.includes(wanted));
  const chosen = payments.find(({ id }) => id === chosenId);

  /** Shows the details of a payment. */
  function choose(id: string) {
    setChosenId(id);
    setRun(run + 1);
    scrollIfBelow(detailsRef.current);
  }

  return (
    <Columns split="main-details">
      <Card variant="compact" stack aria-label="Payments">
        <div className={styles.filters} role="group" aria-label="Show payments">
          {FILTERS.map((name) => (
            <ToggleButton key={name} pressed={filter === name} onClick={() => setFilter(name)}>
              {name}{" "}
              <span className={styles.count}>{payments.filter((payment) => matches(payment, name)).length}</span>
            </ToggleButton>
          ))}
        </div>
        <div className={styles.search}>
          <TextField
            id="order-search"
            label="Find an order"
            placeholder="ORD-10245"
            autoComplete="off"
            icon={<SearchIcon />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <DataTable
          label="Payments"
          size="medium"
          columns={[
            { label: "Payment", width: "14%" },
            { label: "Order", width: "20%" },
            { label: "Amount", width: "15%", align: "right" },
            { label: "Shop's record", width: "20%" },
            { label: "Gateway says", width: "20%" },
            { label: "Time", width: "11%" },
          ]}
          rows={shown.map((payment) => ({
            key: payment.id,
            selected: payment.id === chosenId,
            onChoose: () => choose(payment.id),
            cells: [
              // It has no onClick: its click reaches the row, which chooses the payment.
              <button key="id" className={styles.choose} type="button" aria-pressed={payment.id === chosenId}>
                {payment.id}
              </button>,
              payment.order,
              payment.amount,
              <StatusChip key="status" tone={toneOf(payment.shopRecord)}>
                {payment.shopRecord}
              </StatusChip>,
              <span key="gateway" className={payment.doesNotMatch ? styles.mismatch : styles.gateway}>
                {payment.gatewaySays}
              </span>,
              payment.time,
            ],
          }))}
        />
        <p className={styles.count} aria-live="polite">
          {shown.length > 0
            ? `Showing ${shown.length} sample payments.`
            : "No payment matches. Clear the search or choose All."}
        </p>
      </Card>
      <div ref={detailsRef} className={styles.details}>
        {chosen && <PaymentDetails payment={chosen} run={run} />}
      </div>
    </Columns>
  );
}
