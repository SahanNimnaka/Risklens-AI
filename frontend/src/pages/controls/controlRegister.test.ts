import { describe, expect, it } from "vitest";

import type { ControlListItem } from "../../api/types";
import {
  DEFAULT_CONTROL_SORT,
  nextControlSort,
  sortControls,
  summarizeControls,
} from "./controlRegister";

function control(overrides: Partial<ControlListItem>): ControlListItem {
  return {
    control_ref: "CTL-1",
    name: "Control",
    description: null,
    department: "finance",
    category: "reconciliation",
    owner: "Owner",
    frequency: "monthly",
    status: "active",
    effectiveness: "effective",
    last_tested_date: "2026-01-01",
    days_since_tested: 10,
    finding_count: 0,
    open_finding_count: 0,
    high_critical_finding_count: 0,
    is_weak: false,
    rule_points: 0,
    ...overrides,
  };
}

const refs = (items: ControlListItem[]) => items.map((item) => item.control_ref);

describe("sortControls", () => {
  it("orders by points, then linked findings, without mutating the input", () => {
    const items = [
      control({ control_ref: "A", rule_points: 6 }),
      control({ control_ref: "B", rule_points: 15, finding_count: 1 }),
      control({ control_ref: "C", rule_points: 15, finding_count: 4 }),
    ];

    expect(refs(sortControls(items, DEFAULT_CONTROL_SORT))).toEqual([
      "C",
      "B",
      "A",
    ]);
    expect(refs(items)).toEqual(["A", "B", "C"]);
  });

  it("keeps untested controls last in both directions", () => {
    const items = [
      control({ control_ref: "NONE", days_since_tested: null }),
      control({ control_ref: "OLD", days_since_tested: 300 }),
      control({ control_ref: "NEW", days_since_tested: 5 }),
    ];

    expect(
      refs(sortControls(items, { key: "days_since_tested", direction: "desc" })),
    ).toEqual(["OLD", "NEW", "NONE"]);
    expect(
      refs(sortControls(items, { key: "days_since_tested", direction: "asc" })),
    ).toEqual(["NEW", "OLD", "NONE"]);
  });

  it("orders effectiveness from weakest to strongest", () => {
    const items = [
      control({ control_ref: "E", effectiveness: "effective" }),
      control({ control_ref: "N", effectiveness: "not_tested" }),
      control({ control_ref: "I", effectiveness: "ineffective" }),
      control({ control_ref: "P", effectiveness: "partially_effective" }),
    ];

    expect(
      refs(sortControls(items, { key: "effectiveness", direction: "asc" })),
    ).toEqual(["I", "P", "N", "E"]);
  });
});

describe("nextControlSort", () => {
  it("uses a natural first direction, then toggles", () => {
    const first = nextControlSort(DEFAULT_CONTROL_SORT, "finding_count");
    expect(first).toEqual({ key: "finding_count", direction: "desc" });
    expect(nextControlSort(first, "finding_count").direction).toBe("asc");
    expect(nextControlSort(first, "name").direction).toBe("asc");
  });
});

describe("summarizeControls", () => {
  it("adds up API-supplied values", () => {
    expect(
      summarizeControls([
        control({ is_weak: true, finding_count: 3, open_finding_count: 2 }),
        control({ effectiveness: "not_tested", finding_count: 1 }),
      ]),
    ).toEqual({ weak: 1, notTested: 1, findings: 4, openFindings: 2 });
  });
});
