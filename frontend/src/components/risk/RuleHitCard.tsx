import type { RuleHit } from "../../api/types";
import { formatPoints } from "../../lib/format";
import { findingSeverityLabels, ruleEntityLabel } from "../../lib/labels";
import { evidenceRows } from "../../lib/ruleEvidence";
import { alertSeverityTones } from "../../lib/severity";
import { Badge, type BadgeTone } from "../ui/Badge";

interface RuleHitCardProps {
  hit: RuleHit;
}

const accentByTone: Record<BadgeTone, string> = {
  neutral: "from-slate-300 to-slate-400",
  info: "from-sky-400 to-cyan-500",
  success: "from-emerald-400 to-teal-500",
  warning: "from-amber-400 to-orange-500",
  danger: "from-orange-400 to-orange-600",
  critical: "from-red-400 to-rose-600",
};

/**
 * One rule application with its reason and typed evidence.
 *
 * The alert severity badge is deliberately labelled: it describes the rule's
 * presentation severity and is not the finding's own severity.
 */
export function RuleHitCard({ hit }: RuleHitCardProps) {
  const evidence = evidenceRows(hit.evidence);
  const tone = alertSeverityTones[hit.severity];

  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <span
        className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${accentByTone[tone]}`}
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-start justify-between gap-3 pl-1">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
              {hit.rule_id}
            </span>
            <span className="text-sm font-medium text-slate-900">
              {hit.rule_name}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {ruleEntityLabel(hit.entity_type)} ·{" "}
            <span className="break-all font-mono">{hit.entity_ref}</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-sm font-semibold tabular-nums text-slate-900">
            {formatPoints(hit.points)}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
            Alert severity
          </span>
          <Badge tone={tone}>{findingSeverityLabels[hit.severity]}</Badge>
        </div>
      </div>

      <p className="mt-3 pl-1 text-sm leading-relaxed text-slate-700">
        {hit.reason}
      </p>

      <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Typed evidence
        </p>
        {evidence.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500">
            The API returned no evidence fields for this hit.
          </p>
        ) : (
          <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
            {evidence.map((row) => (
              <div key={row.key} className="min-w-0">
                <dt className="text-[11px] text-slate-500">{row.label}</dt>
                <dd
                  className={
                    row.key === "finding_refs"
                      ? "break-words font-mono text-[11px] leading-relaxed text-slate-800"
                      : "break-words text-xs leading-relaxed text-slate-800"
                  }
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}
