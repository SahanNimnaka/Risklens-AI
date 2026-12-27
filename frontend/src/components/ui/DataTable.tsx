import type { ReactNode } from "react";

import { cx } from "../../lib/cx";

export type SortDirection = "asc" | "desc";

export interface DataTableSort {
  columnKey: string;
  direction: SortDirection;
  onSort: (columnKey: string) => void;
}

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string | undefined;
  sort?: DataTableSort;
}

const alignClasses: Record<"left" | "center" | "right", string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  emptyMessage = "No records found.",
  onRowClick,
  rowClassName,
  sort,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200/80 text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50/90 backdrop-blur">
          <tr>
            {columns.map((column) => {
              const sorted =
                sort !== undefined && sort.columnKey === column.key;
              const ariaSort =
                sort && column.sortable
                  ? sorted
                    ? sort.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cx(
                    "sticky top-0 z-10 whitespace-nowrap bg-slate-50/90 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 backdrop-blur",
                    alignClasses[column.align ?? "left"],
                    column.headerClassName,
                  )}
                >
                  {sort && column.sortable ? (
                    <button
                      type="button"
                      onClick={() => sort.onSort(column.key)}
                      className={cx(
                        "inline-flex items-center gap-1.5 rounded-md font-semibold uppercase tracking-[0.14em] text-slate-500 transition-colors hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2",
                        (column.align ?? "left") === "right" && "justify-end",
                      )}
                    >
                      <span>{column.header}</span>
                      <span
                        aria-hidden="true"
                        className={cx(
                          "text-[9px]",
                          sorted ? "text-accent-600" : "text-slate-300",
                        )}
                      >
                        {sorted
                          ? sort.direction === "asc"
                            ? "▲"
                            : "▼"
                          : "↕"}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100/80 bg-white">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-sm text-slate-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const interactive = Boolean(onRowClick);

              return (
                <tr
                  key={rowKey(row)}
                  tabIndex={interactive ? 0 : undefined}
                  onClick={interactive ? () => onRowClick?.(row) : undefined}
                  onKeyDown={
                    interactive
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onRowClick?.(row);
                          }
                        }
                      : undefined
                  }
                  className={cx(
                    "transition-colors duration-150",
                    interactive &&
                      "cursor-pointer hover:bg-accent-50/40 focus-visible:bg-accent-50/60 focus-visible:outline-none",
                    rowClassName?.(row),
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(
                        "px-4 py-3 align-top text-slate-700",
                        alignClasses[column.align ?? "left"],
                        column.className,
                      )}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
