import type { ReactNode } from "react";
import { ScrollBox } from "../ScrollBox/ScrollBox";
import styles from "./DataTable.module.css";

type DataTableProps = {
  /** What the table lists, for screen readers. */
  label: string;
  /** The narrowest it gets before it scrolls in its own box. "fluid" never scrolls and breaks long words. */
  size: "fluid" | "small" | "medium" | "large";
  columns: {
    label: string;
    /** Share of the width, such as "20%". */
    width: string;
    align?: "right";
    /** Only for screen readers, for a column of links. */
    hideLabel?: boolean;
  }[];
  rows: {
    key: string;
    /** One per column. The first names the row. */
    cells: ReactNode[];
    selected?: boolean;
    /** Put a button in the first cell too, so the row also works with a keyboard. */
    onChoose?: () => void;
  }[];
};

/** A table with the same look on every page. */
export function DataTable({ label, size, columns, rows }: DataTableProps) {
  /** The class that lines up numbers on the right, for one column. */
  const alignOf = (index: number) => (columns[index]?.align ? styles.right : undefined);
  return (
    <ScrollBox label={label}>
      <table className={`${styles.table} ${styles[size]}`}>
        <colgroup>
          {columns.map((column) => (
            <col key={column.label} width={column.width} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={column.label} scope="col" className={alignOf(index)}>
                {column.hideLabel ? <span className={styles.hidden}>{column.label}</span> : column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells: [name, ...cells], selected, onChoose }) => (
            <tr key={key} className={selected ? styles.selected : undefined} onClick={onChoose}>
              <th scope="row" className={alignOf(0)}>
                {name}
              </th>
              {cells.map((cell, index) => (
                <td key={columns[index + 1]?.label} className={alignOf(index + 1)}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  );
}
