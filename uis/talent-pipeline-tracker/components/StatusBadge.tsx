import {
  getStageLabel,
  getStatusLabel,
  type CandidateStage,
  type CandidateStatus,
} from "@/types/candidate";

const STATUS_STYLES: Record<CandidateStatus, string> = {
  received: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  in_progress: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  selected: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  discarded: "bg-red-500/15 text-red-300 border-red-500/30",
};

const STAGE_STYLES: Record<CandidateStage, string> = {
  pending: "bg-gray-500/15 text-gray-300 border-gray-500/30",
  review: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  personal_interview: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  technical_interview: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  offer_presented: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status as CandidateStatus] ??
    "bg-gray-500/15 text-gray-300 border-gray-500/30";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

export function StageBadge({ stage }: { stage: string }) {
  const style =
    STAGE_STYLES[stage as CandidateStage] ??
    "bg-gray-500/15 text-gray-300 border-gray-500/30";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {getStageLabel(stage)}
    </span>
  );
}