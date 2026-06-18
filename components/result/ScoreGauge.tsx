import type { LikelihoodBand } from "@/types";

const BAND_META: Record<
  LikelihoodBand,
  { label: string; color: string; blurb: string }
> = {
  low: {
    label: "Low likelihood",
    color: "#d64545",
    blurb: "As things stand, an S Pass looks unlikely.",
  },
  borderline: {
    label: "Borderline",
    color: "#e0a02c",
    blurb: "This could go either way. Small changes could tip it.",
  },
  good: {
    label: "Good likelihood",
    color: "#5aa469",
    blurb: "The offer sits in reasonable shape against the criteria.",
  },
  strong: {
    label: "Strong likelihood",
    color: "#2f7d4f",
    blurb: "The offer looks comfortably positioned against the criteria.",
  },
};

export function ScoreGauge({
  score,
  band,
  summary,
}: {
  score: number;
  band: LikelihoodBand;
  summary: string;
}) {
  const meta = BAND_META[band];

  // Semicircular gauge. 180 degrees swept by the score, 0 to 100.
  const radius = 90;
  const circumference = Math.PI * radius; // half circle
  const progress = Math.max(0, Math.min(100, score)) / 100;
  const dash = circumference * progress;

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        <svg width="220" height="130" viewBox="0 0 220 130">
          <path
            d="M 20 120 A 90 90 0 0 1 200 120"
            fill="none"
            stroke="#eef2f7"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 20 120 A 90 90 0 0 1 200 120"
            fill="none"
            stroke={meta.color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className="text-4xl font-semibold text-ink">{score}</span>
          <span className="text-xs text-ink-faint">out of 100</span>
        </div>
      </div>

      <span
        className="mt-3 rounded-full px-3 py-1 text-sm font-semibold text-white"
        style={{ backgroundColor: meta.color }}
      >
        {meta.label}
      </span>

      <p className="mt-4 max-w-md text-ink-soft">{summary || meta.blurb}</p>
    </div>
  );
}
