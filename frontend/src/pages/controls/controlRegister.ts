import type { ControlListItem } from "../../api/types";
import type { SortDirection } from "../../components/ui/DataTable";

/**
 * Presentation-only ordering and totals for the control register. Weakness and
 * rule points come from the API and are never derived here.
 */

export type ControlSortKey =
  | "name"
  | "department"
  | "category"
  | "effectiveness"
  | "days_since_tested"
  | "finding_count"
  | "rule_points";

export interface ControlSort {
  key: ControlSortKey;
  direction: SortDirection;
}

/** Matches the API order: weakest controls first. */
export const DEFAULT_CONTROL_SORT: ControlSort = {
  key: "rule_points",
  direction: "desc",
};

const descendingFirst: ReadonlySet<ControlSortKey> = new Set([
  "days_since_tested",
  "finding_count",
  "rule_points",
]);

const effectivenessOrder: Record<ControlListItem["effectiveness"], number> = {
  ineffective: 0,
  partially_effective: 1,
  not_tested: 2,
  effective: 3,
};

const collator = new Intl.Collator("en", {
  sensitivity: "base",
  numeric: true,
});

function compareAscending(
  a: ControlListItem,
  b: ControlListItem,
  key: ControlSortKey,
): number {
  switch (key) {
    case "name":
    case "department":
    case "category":
      return collator.compare(a[key], b[key]);
    case "effectiveness":
      return (
        effectivenessOrder[a.effectiveness] -
        effectivenessOrder[b.effectiveness]
      );
    case "days_since_tested":
      return (a.days_since_tested ?? 0) - (b.days_since_tested ?? 0);
    case "finding_count":
    case "rule_points":
      return a[key] - b[key];
  }
}

/** Returns a sorted copy; untested controls stay last in both directions. */
export function sortControls(
  items: readonly ControlListItem[],
  sort: ControlSort,
): ControlListItem[] {
  const factor = sort.direction === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    if (sort.key === "days_since_tested") {
      const missing =
        Number(a.days_since_tested === null) -
        Number(b.days_since_tested === null);
      if (missing !== 0) {
        return missing;
      }
    }
    return (
      factor * compareAscending(a, b, sort.key) ||
      b.finding_count - a.finding_count ||
      collator.compare(a.control_ref, b.control_ref)
    );
  });
}

export function nextControlSort(
  current: ControlSort,
  key: ControlSortKey,
): ControlSort {
  if (current.key === key) {
    return { key, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  return { key, direction: descendingFirst.has(key) ? "desc" : "asc" };
}

export interface ControlRegisterSummary {
  weak: number;
  notTested: number;
  findings: number;
  openFindings: number;
}

export function summarizeControls(
  items: readonly ControlListItem[],
): ControlRegisterSummary {
  return items.reduce<ControlRegisterSummary>(
    (totals, item) => ({
      weak: totals.weak + Number(item.is_weak),
      notTested:
        totals.notTested + Number(item.effectiveness === "not_tested"),
      findings: totals.findings + item.finding_count,
      openFindings: totals.openFindings + item.open_finding_count,
    }),
    { weak: 0, notTested: 0, findings: 0, openFindings: 0 },
  );
}
