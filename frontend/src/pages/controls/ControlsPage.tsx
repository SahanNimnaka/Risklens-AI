import { useEffect, useMemo, useState } from "react";

import { fetchControls } from "../../api/controls";
import type { ControlListItem } from "../../api/types";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import {
  DataTable,
  type DataTableColumn,
} from "../../components/ui/DataTable";
import { Drawer } from "../../components/ui/Drawer";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { ExportButton } from "../../components/ui/ExportButton";
import { ControlsIcon } from "../../components/ui/icons";
import { Input } from "../../components/ui/Input";
import { LoadingState } from "../../components/ui/LoadingState";
import {
  RegisterFootnote,
  RegisterStatus,
} from "../../components/ui/RegisterChrome";
import { Select } from "../../components/ui/Select";
import { StatTile } from "../../components/ui/StatTile";
import { TableRowAction } from "../../components/ui/TableRowAction";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useAsOf } from "../../hooks/useAsOf";
import { useUrlSearchParams } from "../../hooks/useUrlSearchParams";
import { controlExportColumns } from "../../lib/exportColumns";
import { formatCount, formatDate, formatNumber } from "../../lib/format";
import {
  controlCategoryLabels,
  controlCategoryOptions,
  controlEffectivenessLabels,
  controlEffectivenessOptions,
  controlStatusLabels,
  departmentLabels,
  departmentOptions,
  isLabelValue,
} from "../../lib/labels";
import { readSearchParam } from "../../lib/links";
import { controlEffectivenessTones } from "../../lib/statusTones";
import {
  DEFAULT_CONTROL_SORT,
  nextControlSort,
  sortControls,
  summarizeControls,
  type ControlSortKey,
} from "./controlRegister";
import { ControlDetailPanel } from "./components/ControlDetailPanel";

const SEARCH_DEBOUNCE_MS = 300;

export function ControlsPage() {
  const { asOf, isDefault } = useAsOf();
  const [searchParams, setSearchParams] = useUrlSearchParams();

  const search = readSearchParam(searchParams, "search", 120);
  const departmentParam = readSearchParam(searchParams, "department");
  const categoryParam = readSearchParam(searchParams, "category");
  const effectivenessParam = readSearchParam(searchParams, "effectiveness");

  // Unknown or hand-edited values are treated as "no filter".
  const department = isLabelValue(departmentLabels, departmentParam)
    ? departmentParam
    : "";
  const category = isLabelValue(controlCategoryLabels, categoryParam)
    ? categoryParam
    : "";
  const effectiveness = isLabelValue(
    controlEffectivenessLabels,
    effectivenessParam,
  )
    ? effectivenessParam
    : "";

  const [searchInput, setSearchInput] = useState(search);
  const [sort, setSort] = useState(DEFAULT_CONTROL_SORT);
  const [selected, setSelected] = useState<ControlListItem | null>(null);

  useEffect(() => {
    setSearchInput((current) => (current.trim() === search ? current : search));
  }, [search]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) {
      return;
    }
    const timer = window.setTimeout(() => {
      setSearchParams({ search: trimmed });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput, search, setSearchParams]);

  const query = useApiQuery(
    (signal) =>
      fetchControls(asOf, signal, {
        department,
        category,
        effectiveness,
        search,
      }),
    [asOf, department, category, effectiveness, search],
  );

  useEffect(() => {
    setSelected(null);
  }, [asOf, department, category, effectiveness, search]);

  const data = query.data;
  const hasActiveFilters = Boolean(
    department || category || effectiveness || search,
  );
  const rows = useMemo(
    () => (data ? sortControls(data.items, sort) : []),
    [data, sort],
  );
  const summary = useMemo(
    () => (data ? summarizeControls(data.items) : null),
    [data],
  );

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({
      department: "",
      category: "",
      effectiveness: "",
      search: "",
    });
  };

  const columns: DataTableColumn<ControlListItem>[] = [
    {
      key: "name",
      header: "Control",
      sortable: true,
      render: (control) => (
        <div className="max-w-[22rem] min-w-[13rem]">
          <p className="font-mono text-[11px] text-slate-500">
            {control.control_ref}
          </p>
          <p className="mt-0.5 font-medium text-slate-900">{control.name}</p>
        </div>
      ),
    },
    {
      key: "department",
      header: "Department",
      sortable: true,
      render: (control) => departmentLabels[control.department],
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      render: (control) => controlCategoryLabels[control.category],
    },
    {
      key: "effectiveness",
      header: "Effectiveness",
      sortable: true,
      render: (control) => (
        <div className="space-y-1">
          <Badge tone={controlEffectivenessTones[control.effectiveness]} dot>
            {controlEffectivenessLabels[control.effectiveness]}
          </Badge>
          {control.status !== "active" && (
            <p className="text-xs text-slate-500">
              {controlStatusLabels[control.status]}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "days_since_tested",
      header: "Last tested",
      sortable: true,
      render: (control) =>
        control.days_since_tested === null ? (
          <span className="text-slate-500">No test recorded</span>
        ) : (
          <div>
            <p className="whitespace-nowrap">
              {formatDate(control.last_tested_date)}
            </p>
            <p className="text-xs text-slate-500">
              {formatCount(control.days_since_tested, "day")} ago
            </p>
          </div>
        ),
    },
    {
      key: "finding_count",
      header: "Findings",
      align: "right",
      sortable: true,
      render: (control) => (
        <div>
          <p className="font-medium tabular-nums text-slate-900">
            {formatNumber(control.finding_count)}
          </p>
          <p className="text-xs text-slate-500">
            {formatNumber(control.open_finding_count)} open
          </p>
        </div>
      ),
    },
    {
      key: "rule_points",
      header: "R6 points",
      align: "right",
      sortable: true,
      render: (control) => (
        <span className="font-medium tabular-nums text-slate-900">
          {formatNumber(control.rule_points)}
        </span>
      ),
    },
    {
      key: "details",
      header: <span className="sr-only">Details</span>,
      align: "right",
      render: (control) => (
        <TableRowAction
          ariaLabel={`View details for ${control.control_ref}`}
          onClick={() => setSelected(control)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Control monitoring"
        title="Controls"
        description={`Which internal controls are weak, and how many findings have been raised against them by ${formatDate(asOf)}. Weakest controls are listed first.`}
      />

      <dl
        aria-busy={query.loading}
        className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatTile
          label="Matching controls"
          value={data ? formatNumber(data.total) : "—"}
          detail="In the control library"
        />
        <StatTile
          label="Weak controls"
          value={summary ? formatNumber(summary.weak) : "—"}
          detail="Active, ineffective or partial"
          tone={summary && summary.weak > 0 ? "critical" : "default"}
        />
        <StatTile
          label="Not tested"
          value={summary ? formatNumber(summary.notTested) : "—"}
          detail="Effectiveness is unknown"
          tone={summary && summary.notTested > 0 ? "warning" : "default"}
        />
        <StatTile
          label="Linked findings"
          value={summary ? formatNumber(summary.findings) : "—"}
          detail={
            summary ? `${formatNumber(summary.openFindings)} unresolved` : "—"
          }
        />
      </dl>

      <Card title="Filters" className="mb-5" contentClassName="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Input
            label="Search"
            type="search"
            maxLength={120}
            placeholder="Reference, name or owner"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <Select
            label="Department"
            placeholder="All departments"
            options={departmentOptions()}
            value={department}
            onChange={(event) =>
              setSearchParams({ department: event.target.value })
            }
          />
          <Select
            label="Category"
            placeholder="All categories"
            options={controlCategoryOptions()}
            value={category}
            onChange={(event) =>
              setSearchParams({ category: event.target.value })
            }
          />
          <Select
            label="Effectiveness"
            placeholder="All results"
            options={controlEffectivenessOptions()}
            value={effectiveness}
            onChange={(event) =>
              setSearchParams({ effectiveness: event.target.value })
            }
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <RegisterStatus
            state={query.loading ? "loading" : query.error ? "error" : "ready"}
          >
            {query.loading
              ? "Updating register…"
              : query.error
                ? "Register unavailable at this time."
                : `${formatCount(data?.total ?? 0, "control")} shown.`}
          </RegisterStatus>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </Card>

      <Card
        title="Control register"
        actions={
          <ExportButton
            name="controls"
            asOf={asOf}
            rows={rows}
            columns={controlExportColumns}
          />
        }
        description="Select a control to see its details and linked findings."
        contentClassName="p-0"
      >
        <div aria-busy={query.loading}>
          {query.loading ? (
            <div className="p-5">
              <LoadingState label="Loading control register" rows={8} />
            </div>
          ) : query.error ? (
            <div className="p-5">
              <ErrorState
                error={query.error}
                title="Unable to load the control register"
                onRetry={query.refetch}
              />
            </div>
          ) : rows.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<ControlsIcon className="h-5 w-5" />}
                title={
                  hasActiveFilters
                    ? "No controls match these filters"
                    : "No controls in the library"
                }
                description={
                  hasActiveFilters
                    ? "Try a different search term, department, category or result."
                    : "Controls appear here once the dataset is loaded."
                }
                action={
                  hasActiveFilters ? (
                    <Button variant="secondary" size="sm" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(control) => control.control_ref}
              caption="Control register with effectiveness, last test, linked findings and rule points"
              onRowClick={setSelected}
              sort={{
                columnKey: sort.key,
                direction: sort.direction,
                onSort: (key) =>
                  setSort((current) =>
                    nextControlSort(current, key as ControlSortKey),
                  ),
              }}
            />
          )}
        </div>
      </Card>

      <RegisterFootnote>
        Synthetic data only. Effectiveness and status are current values, not
        history: changing the evaluation date changes the linked findings, not
        the control's rating.
      </RegisterFootnote>

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? "Control detail"}
        description={selected?.control_ref}
        footer={
          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selected && (
          <ControlDetailPanel
            control={selected}
            asOf={asOf}
            isDefault={isDefault}
          />
        )}
      </Drawer>
    </div>
  );
}
