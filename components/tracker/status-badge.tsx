import { cn, formatStatus, getMatchScoreColor } from "@/lib/utils";
import { APPLICATION_STATUSES } from "@/lib/constants";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusColors: Record<string, string> = {
  to_apply: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  applied: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  heard_back: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  interview: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  offer: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  rejected: "bg-red-500/20 text-red-400 border-red-500/30",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = APPLICATION_STATUSES.find((s) => s.value === status)?.label ?? formatStatus(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        statusColors[status] ?? statusColors.to_apply,
        className
      )}
    >
      {label}
    </span>
  );
}

interface MatchScoreBadgeProps {
  score: number | null | undefined;
}

export function MatchScoreBadge({ score }: MatchScoreBadgeProps) {
  if (score == null) {
    return (
      <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium bg-slate-600/20 text-slate-400 border-slate-600/30">
        —
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        getMatchScoreColor(score)
      )}
    >
      {score}%
    </span>
  );
}
