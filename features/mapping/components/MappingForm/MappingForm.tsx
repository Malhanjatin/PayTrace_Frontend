"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { Columns } from "@/components/Columns/Columns";
import { DataTable } from "@/components/DataTable/DataTable";
import { SelectField } from "@/components/SelectField/SelectField";
import { StatusChip, toneOf } from "@/components/StatusChip/StatusChip";
import type { Mapping } from "@/lib/server/sample-data";
import styles from "./MappingForm.module.css";

type MappingFormProps = Omit<Mapping, "links"> & {
  /** Step 3. The server builds it, because it has no choices. */
  children: ReactNode;
};

/**
 * The four steps that match the columns of a shop to PayTrace. Nothing is
 * stored: the lists only change what this page shows.
 */
export function MappingForm({ version, fields, statuses, preview, children }: MappingFormProps) {
  const [unit, setUnit] = useState("rupees");
  /** What the status without a known meaning stands for. */
  const [missing, setMissing] = useState("");
  const [message, setMessage] = useState("");
  const unknown = statuses.find(({ known }) => !known);

  return (
    <>
      <Card variant="compact" stack aria-labelledby="columns-heading">
        <CardHeading id="columns-heading" title="1. Match your columns">
          The lists come from your database, so there is nothing to type.
        </CardHeading>
        <DataTable
          label="Columns to match"
          size="large"
          columns={[
            { label: "PayTrace field", width: "22%" },
            { label: "Your table", width: "27%" },
            { label: "Your column", width: "27%" },
            { label: "Details", width: "24%" },
          ]}
          rows={fields.map(({ field, tables, columns, details }) => ({
            key: field,
            cells: [
              field,
              <SelectField key="table" label={`${field} table`} options={tables} />,
              <SelectField key="column" label={`${field} column`} options={columns} />,
              details === "unit" ? (
                <SelectField
                  key="details"
                  label="Amount unit"
                  value={unit}
                  options={[
                    { value: "rupees", label: "Stored in rupees" },
                    { value: "paise", label: "Stored in paise" },
                  ]}
                  onChange={(event) => {
                    setUnit(event.target.value);
                    setMessage("");
                  }}
                />
              ) : (
                <span key="details" className={styles.muted}>
                  {details}
                </span>
              ),
            ],
          }))}
        />
      </Card>
      <Columns split="equal">
        <Card variant="compact" stack aria-labelledby="statuses-heading">
          <CardHeading id="statuses-heading" title="2. Match your order statuses">
            One value needs your choice.
          </CardHeading>
          <DataTable
            label="Order statuses to match"
            size="small"
            columns={[
              { label: "Value in order_state", width: "40%" },
              { label: "Orders", width: "20%", align: "right" },
              { label: "Means", width: "40%" },
            ]}
            rows={statuses.map(({ value, orders, meanings, known }) => ({
              key: value,
              cells: [
                known ? value : <span className={styles.unknown}>{value}</span>,
                orders,
                known ? (
                  <SelectField key="meaning" label={`Meaning of ${value}`} options={meanings} />
                ) : (
                  <SelectField
                    key="meaning"
                    label={`Meaning of ${value}`}
                    attention={!missing}
                    value={missing}
                    options={[{ value: "", label: "Choose a meaning" }, ...meanings]}
                    onChange={(event) => {
                      setMissing(event.target.value);
                      setMessage("");
                    }}
                  />
                ),
              ],
            }))}
          />
        </Card>
        {children}
      </Columns>
      <Card variant="compact" stack aria-labelledby="preview-heading">
        <CardHeading id="preview-heading" title="4. Check three real orders">
          Compare these with your own system before saving.
        </CardHeading>
        <div className={styles.preview}>
          <DataTable
            label="Three orders to check"
            size="small"
            columns={[
              { label: "Order", width: "34%" },
              { label: "Amount", width: "33%", align: "right" },
              { label: "Status", width: "33%" },
            ]}
            rows={preview.map(({ order, inRupees, inPaise, status }) => ({
              key: order,
              cells: [
                order,
                unit === "paise" ? inPaise : inRupees,
                <StatusChip key="status" tone={toneOf(status)}>
                  {status}
                </StatusChip>,
              ],
            }))}
          />
          <div className={styles.save}>
            <p className={styles.muted}>
              If an amount looks 100 times too large or too small, change the unit in step 1.
            </p>
            <Button
              size="fit"
              onClick={() =>
                setMessage(
                  missing
                    ? `Saved as version ${version + 1}. This is a sample, so nothing is stored.`
                    : `Choose a meaning for ${unknown?.value} first.`,
                )
              }
            >
              Save mapping
            </Button>
            <p className={styles.message} aria-live="polite">
              {message}
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
