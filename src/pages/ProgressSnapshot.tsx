import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ScoreRing } from '@/components/common/ScoreRing';
import { AttemptHistory } from '@/components/progress/AttemptHistory';
import { AttemptReview } from '@/components/progress/AttemptReview';
import { getLevel, getLevels } from '@/data/levels/levels';
import { CLEFS } from '@/data/clefs/clefs';
import type { ClefId } from '@/engines/noteEngine';
import { getTheme } from '@/components/themes/themes';
import { shareReportCard, type ShareOutcome } from '@/services/share';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDateTime } from '@/utils/format';
import {
  attemptsForLevel,
  clefSummary,
  masteryFor,
  recommendedLevel,
} from '@/utils/progress';

function ShareButton({ attemptId }: { attemptId: string }) {
  const { attempts, settings } = useApp();
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const attempt = attempts.find((entry) => entry.id === attemptId);
  if (!attempt) return null;

  const onShare = async () => {
    setStatus('busy');
    try {
      const outcome: ShareOutcome = await shareReportCard(attempt, getTheme(settings.themeId));
      setStatus('done');
      setMessage(
        outcome === 'shared'
          ? 'Report card shared.'
          : outcome === 'shared-text'
            ? 'Summary shared.'
            : 'Sharing is not available here, so the report card image was downloaded instead.',
      );
    } catch (error) {
      if ((error as DOMException)?.name === 'AbortError') {
        setStatus('idle');
        return;
      }
      setStatus('error');
      setMessage('Could not share right now — try the Download Report Card option.');
    }
  };

  return (
    <div>
      <button type="button" className="btn btn-surface" onClick={onShare} disabled={status === 'busy'}>
        {status === 'busy' ? 'Preparing…' : 'Share Report'}
      </button>
      {message && (
        <p className="faint" style={{ marginTop: 'var(--sp-2)', marginBottom: 0 }}>
          {message}
        </p>
      )}
    </div>
  );
}

export function ProgressSnapshot() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { attempts } = useApp();

  const attempt = attemptId
    ? attempts.find((entry) => entry.id === attemptId) ?? attempts[attempts.length - 1]
    : attempts[attempts.length - 1];

  usePageTitle(attempt ? 'Progress Snapshot' : 'My Progress');

  const levelHistory = attempt
    ? attemptsForLevel(attempts, attempt.clefId, attempt.level)
    : [];
  const levelConfig = attempt
    ? getLevel(attempt.clefId as ClefId, attempt.level)
    : null;

  return (
    <main className="page">
      <div className="container-narrow">
        <p className="eyebrow">Progress snapshot</p>
        <h1>Progress Snapshot</h1>
        <div className="pill-list" style={{ margin: 'var(--sp-3) 0 var(--sp-4)' }}>
          <span className="chip chip-accent">Demo Test</span>
          <span className="chip">Standalone practice — not a CMA academy record</span>
        </div>

        {!attempt && (
          <div className="card card-featured">
            <h2>Your journey starts here</h2>
            <p className="muted">
              Complete your first assessment and this page will fill with your score, an answer
              review and a shareable report card.
            </p>
            <Link to="/clefs" className="btn btn-primary">
              Choose your clef
            </Link>
          </div>
        )}

        {attempt && levelConfig && (
          <>
            <div className="card card-featured" style={{ marginTop: 'var(--sp-5)' }}>
              <div className="grid-2" style={{ alignItems: 'center', gap: 'var(--sp-6)' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 'var(--sp-5)',
                    alignItems: 'center',
                  }}
                >
                  <ScoreRing
                    percentage={attempt.percentage}
                    score={attempt.score}
                    total={attempt.total}
                  />
                  <div>
                    <div className="pill-list" style={{ marginBottom: 6 }}>
                      <span className="chip chip-success">Assessment Complete</span>
                      <span className="chip chip-accent">Demo Test</span>
                    </div>
                    <p className="eyebrow" style={{ marginBottom: 4 }}>
                      {attempt.clefName} · Level {attempt.level}
                    </p>
                    <h2 style={{ marginBottom: 'var(--sp-2)' }}>{attempt.levelTitle}</h2>
                    <p className="serif" style={{ fontSize: '1.35rem', color: 'var(--accent)', marginBottom: 0 }}>
                      {attempt.remark}
                    </p>
                  </div>
                </div>

                <div className="stat-grid">
                  <div className="stat">
                    <div className="stat-label">Correct</div>
                    <div className="stat-value">{attempt.correct}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">To practise</div>
                    <div className="stat-value">{attempt.incorrect}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Percentage</div>
                    <div className="stat-value">{attempt.percentage}%</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Completed</div>
                    <div className="stat-value" style={{ fontSize: '1.05rem' }}>
                      {formatDateTime(attempt.completedAt)}
                    </div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Assessment ID</div>
                    <div className="stat-value" style={{ fontSize: '1.05rem' }}>{attempt.id}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Student</div>
                    <div className="stat-value" style={{ fontSize: '1.05rem' }}>
                      {attempt.studentName || 'Not recorded'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="btn-row" style={{ marginTop: 'var(--sp-5)' }}>
                <Link
                  to={`/assessment/${attempt.clefId}/${attempt.level}`}
                  className="btn btn-primary"
                >
                  Retake this level
                </Link>
                {attempt.level < 5 && (
                  <Link
                    to={`/assessment/${attempt.clefId}/${attempt.level + 1}`}
                    className="btn btn-surface"
                  >
                    Try Level {attempt.level + 1}
                  </Link>
                )}
                <Link to={`/report/${attempt.id}`} className="btn btn-surface">
                  Download Report Card (PDF)
                </Link>
                <ShareButton attemptId={attempt.id} />
                <Link to={`/journey/${attempt.clefId}`} className="btn btn-ghost">
                  Back to journey
                </Link>
              </div>
            </div>

            <div className="section stack-5">
              <AttemptReview attempt={attempt} />
              <AttemptHistory
                attempts={levelHistory}
                masteryMessage={masteryFor(attempts, attempt.clefId as ClefId, levelConfig).message}
              />
            </div>
          </>
        )}

        <section className="section">
          <h2>All journeys</h2>
          <div className="grid-3">
            {CLEFS.map((clef) => {
              const summary = clefSummary(attempts, clef.id);
              const next = recommendedLevel(attempts, clef.id, getLevels(clef.id));
              return (
                <article key={clef.id} className="card">
                  <h3>{clef.name}</h3>
                  <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="stat">
                      <div className="stat-label">Attempts</div>
                      <div className="stat-value">{summary.totalAttempts}</div>
                    </div>
                    <div className="stat">
                      <div className="stat-label">Best</div>
                      <div className="stat-value">
                        {summary.bestPercentage === null ? '—' : `${summary.bestPercentage}%`}
                      </div>
                    </div>
                  </div>
                  <p className="faint" style={{ marginTop: 'var(--sp-3)' }}>
                    {summary.levelsPractised}/5 levels practised
                    {summary.averagePercentage !== null &&
                      ` · average ${summary.averagePercentage}%`}
                  </p>
                  <div className="btn-row">
                    <Link to={`/journey/${clef.id}`} className="btn btn-ghost btn-sm">
                      Open journey
                    </Link>
                    <Link to={`/assessment/${clef.id}/${next.level}`} className="btn btn-ghost btn-sm">
                      Practise Level {next.level}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
