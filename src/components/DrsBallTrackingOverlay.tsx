"use client";

import React from "react";
import { MatchDrsReview } from "@/types/matches";

function zoneColor(state: "green" | "amber" | "red" | "slate"): string {
  switch (state) {
    case "red":
      return "#f43f5e";
    case "amber":
      return "#f59e0b";
    case "green":
      return "#10b981";
    default:
      return "#475569";
  }
}

export function DrsBallTrackingOverlay({
  review,
  onClear,
}: {
  review: MatchDrsReview | null | undefined;
  onClear?: () => void;
}) {
  const [dismissedAt, setDismissedAt] = React.useState<number | null>(null);
  const [expiredAt, setExpiredAt] = React.useState<number | null>(null);

  const reviewUpdatedAt = review?.updatedAt ?? null;

  // Bounded lifetime: auto-expire after 60s so no overlay lingers indefinitely
  React.useEffect(() => {
    if (!reviewUpdatedAt) return;
    const timer = window.setTimeout(() => {
      setExpiredAt(reviewUpdatedAt);
    }, 60_000);
    return () => window.clearTimeout(timer);
  }, [reviewUpdatedAt]);

  if (!review) return null;

  const isHidden =
    dismissedAt === review.updatedAt || expiredAt === review.updatedAt;
  if (isHidden) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-[11px] text-slate-400">
        <span>
          Last DRS:{" "}
          <strong className="text-slate-200">
            {review.reviewType === "CAUGHT_BEHIND" ? "UltraEdge" : "LBW"} —{" "}
            {review.finalVerdict === "NOT_OUT" ? "NOT OUT" : review.finalVerdict}
          </strong>
        </span>
        <button
          type="button"
          onClick={() => {
            setDismissedAt(null);
            setExpiredAt(null);
          }}
          className="rounded border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-sky-500/25"
        >
          Replay DRS
        </button>
      </div>
    );
  }

  const isCaughtBehind = review.reviewType === "CAUGHT_BEHIND";
  const hasSpike =
    review.ultraEdge === "HITTING" || review.ultraEdge === "BAT_HITTING";

  const pitchTone: "green" | "amber" | "red" | "slate" =
    review.pitching === "OUTSIDE_LEG"
      ? "green"
      : review.pitching === "IN_LINE" || review.pitching === "OUTSIDE_OFF"
        ? "red"
        : "slate";

  const impactTone: "green" | "amber" | "red" | "slate" =
    review.impact === "OUTSIDE_LEG"
      ? "green"
      : review.impact === "OUTSIDE_OFF" && review.shotOffered
        ? "green"
        : review.impact === "IN_LINE" ||
            (review.impact === "OUTSIDE_OFF" && !review.shotOffered)
          ? "red"
          : "slate";

  const wicketsTone: "green" | "amber" | "red" | "slate" =
    review.wickets === "MISSING"
      ? "green"
      : review.wickets === "UMPIRES_CALL"
        ? "amber"
        : review.wickets === "HITTING"
          ? "red"
          : "slate";

  const verdictBadgeClass =
    review.finalVerdict === "OUT"
      ? "border-rose-400/70 bg-rose-500/25 text-rose-100"
      : review.finalVerdict === "NOT_OUT"
        ? "border-emerald-400/70 bg-emerald-500/25 text-emerald-100"
        : "border-amber-400/70 bg-amber-500/20 text-amber-100";

  const pitchX =
    review.pitching === "OUTSIDE_LEG"
      ? 55
      : review.pitching === "OUTSIDE_OFF"
        ? 165
        : 110;
  const impactX =
    review.impact === "OUTSIDE_LEG"
      ? 60
      : review.impact === "OUTSIDE_OFF"
        ? 160
        : 110;
  const wicketsX =
    review.wickets === "MISSING"
      ? 162
      : review.wickets === "UMPIRES_CALL"
        ? 124
        : 110;

  return (
    <div className="overflow-x-hidden rounded-2xl border border-sky-500/40 bg-slate-950/90 p-3.5 shadow-[0_0_24px_rgba(14,165,233,0.16)] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-sky-200">
            DRS • {isCaughtBehind ? "UltraEdge" : "Ball Tracking"}
          </span>
          <span className="text-[11px] font-bold text-slate-300">
            On-Field: {review.onFieldDecision === "OUT" ? "OUT" : "NOT OUT"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-black uppercase ${verdictBadgeClass}`}
          >
            {review.finalVerdict === "NOT_OUT" ? "NOT OUT" : review.finalVerdict}
          </span>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:text-white"
            >
              Close
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDismissedAt(review.updatedAt)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:text-white"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>

      {isCaughtBehind ? (
        <div className="mt-3 space-y-2">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/90 p-2">
            <svg
              viewBox="0 0 360 88"
              className="h-20 w-full"
              role="img"
              aria-label="UltraEdge audio trace"
            >
              <line
                x1="0"
                y1="44"
                x2="360"
                y2="44"
                stroke="#334155"
                strokeDasharray="4 4"
              />
              {hasSpike ? (
                <polyline
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  points="0,44 35,44 65,43 95,45 125,44 150,44 162,10 172,78 182,16 194,68 206,36 220,46 250,44 300,44 360,44"
                />
              ) : (
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  points="0,44 60,43 120,45 180,43 240,45 300,44 360,44"
                />
              )}
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-300">
              UltraEdge:{" "}
              <span className={hasSpike ? "text-rose-300" : "text-emerald-300"}>
                {review.ultraEdge
                  ? review.ultraEdge.replaceAll("_", " ")
                  : "Awaiting snicko"}
              </span>
            </span>
            <span className="text-[11px] text-slate-400">
              {hasSpike ? "Clear spike detected" : "Flat line — no edge"}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/90 p-2">
            <svg
              viewBox="0 0 220 150"
              className="mx-auto h-36 w-full max-w-[260px]"
              role="img"
              aria-label="LBW Ball Tracking graphic"
            >
              {/* Pitch corridor */}
              <rect
                x="78"
                y="12"
                width="64"
                height="126"
                rx="4"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* Stump lines */}
              <line x1="94" y1="12" x2="94" y2="138" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="110" y1="12" x2="110" y2="138" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="126" y1="12" x2="126" y2="138" stroke="#1e293b" strokeDasharray="3 3" />
              {/* Three stumps at top */}
              <circle cx="94" cy="20" r="3.5" fill={zoneColor(wicketsTone)} />
              <circle cx="110" cy="20" r="3.5" fill={zoneColor(wicketsTone)} />
              <circle cx="126" cy="20" r="3.5" fill={zoneColor(wicketsTone)} />
              {/* Ball path */}
              <polyline
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="2"
                strokeDasharray="4 3"
                points={`${pitchX},122 ${impactX},74 ${wicketsX},24`}
              />
              {/* Pitching marker */}
              <circle
                cx={pitchX}
                cy="122"
                r="7"
                fill={zoneColor(pitchTone)}
                stroke="#0f172a"
                strokeWidth="2"
              />
              {/* Impact marker */}
              <circle
                cx={impactX}
                cy="74"
                r="7"
                fill={zoneColor(impactTone)}
                stroke="#0f172a"
                strokeWidth="2"
              />
              {/* Wickets marker */}
              <circle
                cx={wicketsX}
                cy="24"
                r="6.5"
                fill={zoneColor(wicketsTone)}
                stroke="#0f172a"
                strokeWidth="2"
              />
              <text x="12" y="126" fill="#94a3b8" fontSize="9" fontWeight="700">
                PITCH
              </text>
              <text x="12" y="78" fill="#94a3b8" fontSize="9" fontWeight="700">
                IMPACT
              </text>
              <text x="12" y="28" fill="#94a3b8" fontSize="9" fontWeight="700">
                WICKETS
              </text>
            </svg>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Pitching</span>
              <span
                className={`font-black ${
                  pitchTone === "green"
                    ? "text-emerald-300"
                    : pitchTone === "red"
                      ? "text-rose-300"
                      : "text-slate-300"
                }`}
              >
                {review.pitching ? review.pitching.replaceAll("_", " ") : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">
                Impact ({review.shotOffered ? "Shot" : "No Shot"})
              </span>
              <span
                className={`font-black ${
                  impactTone === "green"
                    ? "text-emerald-300"
                    : impactTone === "red"
                      ? "text-rose-300"
                      : "text-slate-300"
                }`}
              >
                {review.impact ? review.impact.replaceAll("_", " ") : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Wickets</span>
              <span
                className={`font-black ${
                  wicketsTone === "green"
                    ? "text-emerald-300"
                    : wicketsTone === "amber"
                      ? "text-amber-300"
                      : wicketsTone === "red"
                        ? "text-rose-300"
                        : "text-slate-300"
                }`}
              >
                {review.wickets ? review.wickets.replaceAll("_", " ") : "—"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
