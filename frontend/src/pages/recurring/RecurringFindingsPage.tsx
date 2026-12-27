import { Link } from "react-router-dom";

import { fetchRecurringFindings } from "../../api/findings";
import type { RecurringFindingCluster } from "../../api/types";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { RecurringIcon } from "../../components/ui/icons";
import { LoadingState } from "../../components/ui/LoadingState";
import { RegisterFootnote } from "../../components/ui/RegisterChrome";
import { Select } from "../../components/ui/Select";
import { StatTile } from "../../components/ui/StatTile";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useAsOf } from "../../hooks/useAsOf";
import { useUrlSearchParams } from "../../hooks/useUrlSearchParams";
import { formatCount, formatDate, formatNumber } from "../../lib/format";
import {
  departmentLabels,
  departmentOptions,
  findingSeverityLabels,
  findingStatusLabels,
  isLabelValue,
  rootCauseLabels,
  rootCauseOptions,
} from "../../lib/labels";
import { readSearchParam, withAsOf } from "../../lib/links";
import { findingSeverityTones } from "../../lib/severity";
import { findingStatusTones } from "../../lib/statusTones";

interface ClusterCardProps {
  cluster: RecurringFindingCluster;
  largest: number;
  findingHref: (findingRef: string) => string;
}

function ClusterCard({ cluster, largest, findingHref }: ClusterCardProps) {
  return (
    <li className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900">
            {rootCauseLabels[cluster.root_cause_category]}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {departmentLabels[cluster.department]} ·{" "}
            {formatCount(cluster.audit_count, "audit")}
          </p>
        </div>
        <Badge tone="danger">{formatNumber(cluster.rule_points)} pts</Badge>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums text-slate-950">
          {formatNumber(cluster.finding_count)}
        </span>
        <span className="text-sm text-slate-600">
          findings, {formatNumber(cluster.unresolved_count)} unresolved
        </span>
      </div>
      <div
        className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100"
        aria-hidden="true"
      >
        <span
          className="bg-orange-500"
          style={{ width: `${(cluster.unresolved_count / largest) * 100}%` }}
        />
        <span
          className="bg-slate-300"
          style={{
            width: `${((cluster.finding_count - cluster.unresolved_count) / largest) * 100}%`,
          }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {formatNumber(cluster.high_critical_count)} high or critical ·{" "}
        {formatDate(cluster.first_identified)} to{" "}
        {formatDate(cluster.last_identified)}
      </p>

      <details className="group mt-4 border-t border-slate-100 pt-3">
        <summary className="cursor-pointer rounded text-sm font-medium text-accent-700 hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500">
          Show the {formatCount(cluster.finding_count, "finding")}
        </summary>
        <ul className="mt-3 divide-y divide-slate-100">
          {cluster.findings.map((finding) => (
            <li key={finding.finding_ref} className="py-2.5">
              <Link
                to={findingHref(finding.finding_ref)}
                className="text-sm font-medium text-slate-900 hover:text-accent-700 hover:underline"
              >
                {finding.title}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge tone={findingSeverityTones[finding.severity]} dot>
                  {findingSeverityLabels[finding.severity]}
                </Badge>
                <Badge tone={findingStatusTones[finding.status]}>
                  {findingStatusLabels[finding.status]}
                </Badge>
                <span className="font-mono text-[11px] text-slate-500">
                  {finding.finding_ref}
                </span>
                <span className="text-xs text-slate-500">
                  {formatDate(finding.identified_date)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

export function RecurringFindingsPage() {
  const { asOf, isDefault } = useAsOf();
  const [searchParams, setSearchParams] = useUrlSearchParams();

  const departmentParam = readSearchParam(searchParams, "department");
  const rootCauseParam = readSearchParam(searchParams, "root_cause");
  const department = isLabelValue(departmentLabels, departmentParam)
    ? departmentParam
    : "";
  const rootCause = isLabelValue(rootCauseLabels, rootCauseParam)
    ? rootCauseParam
    : "";

  const { data, error, loading, refetch } = useApiQuery(
    (signal) => fetchRecurringFindings(asOf, signal, { department, rootCause }),
    [asOf, department, rootCause],
  );

  const items = data?.items ?? [];
  const sum = (key: "finding_count" | "unresolved_count" | "rule_points") =>
    data ? formatNumber(items.reduce((total, item) => total + item[key], 0)) : "—";
  const hasActiveFilters = Boolean(department || rootCause);
  const clearFilters = () => setSearchParams({ department: "", root_cause: "" });
  const largest = Math.max(1, ...items.map((item) => item.finding_count));

  return (
    <div>
      <PageHeader
        eyebrow="Pattern analysis"
        title="Recurring findings"
        description={
          data
            ? `The same root cause appearing ${data.min_findings} or more times in one department between ${formatDate(data.window_start)} and ${formatDate(data.as_of)}. Repetition suggests the underlying cause was not fixed.`
            : "The same root cause appearing repeatedly in one department. Repetition suggests the underlying cause was not fixed."
        }
      />

      <dl
        aria-busy={loading}
        className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatTile
          label="Patterns"
          value={data ? formatNumber(data.total) : "—"}
          detail="Department and root cause"
        />
        <StatTile
          label="Findings involved"
          value={sum("finding_count")}
          detail={data ? `In the last ${data.window_days} days` : "—"}
        />
        <StatTile
          label="Still unresolved"
          value={sum("unresolved_count")}
          detail="Open or in progress"
          tone="warning"
        />
        <StatTile
          label="Risk points"
          value={sum("rule_points")}
          detail="Added to departments by rule R4"
        />
      </dl>

      <Card title="Filters" className="mb-5" contentClassName="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-64">
            <Select
              label="Department"
              placeholder="All departments"
              options={departmentOptions()}
              value={department}
              onChange={(event) =>
                setSearchParams({ department: event.target.value })
              }
            />
          </div>
          <div className="sm:w-64">
            <Select
              label="Root cause"
              placeholder="All root causes"
              options={rootCauseOptions()}
              value={rootCause}
              onChange={(event) =>
                setSearchParams({ root_cause: event.target.value })
              }
            />
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </Card>

      {loading ? (
        <LoadingState label="Loading recurring findings" rows={6} />
      ) : error ? (
        <ErrorState
          error={error}
          title="Unable to load recurring findings"
          onRetry={refetch}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<RecurringIcon className="h-5 w-5" />}
          title={
            hasActiveFilters
              ? "No patterns match these filters"
              : "No recurring findings at this date"
          }
          description={
            hasActiveFilters
              ? "Try a different department or root cause."
              : "No department has enough findings with the same root cause in the lookback window."
          }
        />
      ) : (
        <ul
          className="grid items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3"
          aria-label="Recurring finding patterns, largest first"
        >
          {items.map((cluster) => (
            <ClusterCard
              key={`${cluster.department}-${cluster.root_cause_category}`}
              cluster={cluster}
              largest={largest}
              findingHref={(findingRef) =>
                withAsOf("/findings", asOf, isDefault, { search: findingRef })
              }
            />
          ))}
        </ul>
      )}

      <RegisterFootnote>
        Synthetic data only. Patterns come from the fixed rule R4, not from
        machine learning. Points are capped per pattern and belong to the
        department, not to individual findings.
      </RegisterFootnote>
    </div>
  );
}
