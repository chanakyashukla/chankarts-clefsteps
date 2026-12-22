interface ScoreRingProps {
  percentage: number;
  score: number;
  total: number;
  size?: number;
}

/** Circular score indicator for the Progress Snapshot. */
export function ScoreRing({ percentage, score, total, size = 168 }: ScoreRingProps) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <div className="score-ring-label">
        <div className="score-ring-value">
          {score}
          <span className="faint">/{total}</span>
        </div>
        <div className="score-ring-sub">{clamped}% correct</div>
      </div>
    </div>
  );
}
