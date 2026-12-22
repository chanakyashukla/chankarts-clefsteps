import type { AttemptRecord } from '@/engines/assessmentEngine';
import { formatDateTime } from '@/utils/format';

interface AttemptHistoryProps {
  attempts: AttemptRecord[];
  masteryMessage?: string;
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const width = 220;
  const height = 56;
  const step = width / (values.length - 1);
  const points = values
    .map((value, index) => `${index * step},${height - (value / 100) * (height - 8) - 4}`)
    .join(' ');

  return (
    <svg width={width} height={height} role="img" aria-label="Score trend across attempts">
      <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
      {values.map((value, index) => (
        <circle
          key={index}
          cx={index * step}
          cy={height - (value / 100) * (height - 8) - 4}
          r={3.5}
          fill="var(--accent-strong)"
        />
      ))}
    </svg>
  );
}

export function AttemptHistory({ attempts, masteryMessage }: AttemptHistoryProps) {
  const chronological = [...attempts].sort((a, b) => a.completedAt.localeCompare(b.completedAt));

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--sp-4)',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <h3>Your attempts</h3>
          <p className="faint" style={{ marginBottom: 0 }}>
            Every attempt is kept — practise as often as you like and watch the line rise.
          </p>
        </div>
        <Sparkline values={chronological.map((attempt) => attempt.percentage)} />
      </div>

      {chronological.length === 0 ? (
        <p className="muted" style={{ marginTop: 'var(--sp-4)' }}>
          No attempts recorded yet. Your first one will appear here.
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ marginTop: 'var(--sp-4)' }}>
            <thead>
              <tr>
                <th>Attempt</th>
                <th>Completed</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Remark</th>
              </tr>
            </thead>
            <tbody>
              {chronological
                .slice()
                .reverse()
                .map((attempt, index) => (
                  <tr key={attempt.id}>
                    <td>#{chronological.length - index}</td>
                    <td>{formatDateTime(attempt.completedAt)}</td>
                    <td>
                      {attempt.score}/{attempt.total}
                    </td>
                    <td>{attempt.percentage}%</td>
                    <td className="muted">{attempt.remark}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {masteryMessage && (
        <p className="chip chip-accent" style={{ marginTop: 'var(--sp-4)', textTransform: 'none', letterSpacing: '0.02em', whiteSpace: 'normal' }}>
          {masteryMessage}
        </p>
      )}
    </div>
  );
}
