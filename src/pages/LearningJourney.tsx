import { Link, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { NotationStaff } from '@/components/notation/NotationStaff';
import { getClef } from '@/data/clefs/clefs';
import { getLevels, levelRangeLabel } from '@/data/levels/levels';
import { parsePitch, type ClefId } from '@/engines/noteEngine';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  clefSummary,
  levelSummary,
  masteryFor,
  recommendedLevel,
} from '@/utils/progress';
import { plural } from '@/utils/format';

const ANCHOR_NOTES: Record<ClefId, string> = { treble: 'G4', bass: 'F3', alto: 'C4' };

export function LearningJourney() {
  const { clefId } = useParams<{ clefId: string }>();
  const { attempts, setLastClefId } = useApp();
  const safeClefId = (['treble', 'bass', 'alto'] as ClefId[]).includes(clefId as ClefId)
    ? (clefId as ClefId)
    : 'treble';

  const clef = getClef(safeClefId);
  const levels = getLevels(safeClefId);
  const summary = clefSummary(attempts, safeClefId);
  const recommended = recommendedLevel(attempts, safeClefId, levels);

  usePageTitle(`${clef.name} Learning Journey`);

  // Remember the active journey for smart navigation elsewhere in the app.
  useEffect(() => {
    setLastClefId(safeClefId);
  }, [safeClefId, setLastClefId]);

  return (
    <main className="page">
      <div className="container">
        <p className="eyebrow">Learning journey</p>
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <h1>{clef.name}</h1>
            <p className="lede">
              {clef.description} The journey has five levels — from basic natural notes all the way
              to sharps and flats across the extended range.
            </p>
            <div className="pill-list">
              <span className="chip chip-accent">
                {summary.levelsPractised}/5 levels practised
              </span>
              <span className="chip">
                {summary.totalAttempts} {plural(summary.totalAttempts, 'attempt')}
              </span>
              {summary.bestPercentage !== null && (
                <span className="chip">Best score {summary.bestPercentage}%</span>
              )}
              <span className="chip">Recommended: Level {recommended.level}</span>
            </div>
          </div>
          <div className="notation-frame">
            <NotationStaff
              clefId={safeClefId}
              pitch={parsePitch(ANCHOR_NOTES[safeClefId])}
              unit={9}
              staffWidth={230}
            />
          </div>
        </div>

        <div className="section">
          <h2>Your five levels</h2>
          <p className="muted">
            Levels unlock nothing and block nothing — practise them in any order, as often as you
            like. We highlight the level that fits you best right now.
          </p>

          <div className="stack-4" style={{ marginTop: 'var(--sp-5)' }}>
            {levels.map((level) => {
              const stats = levelSummary(attempts, safeClefId, level.level);
              const mastery = masteryFor(attempts, safeClefId, level);
              const isRecommended = recommended.id === level.id;
              return (
                <article
                  key={level.id}
                  className={isRecommended ? 'card card-featured' : 'card'}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 'var(--sp-4)',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ minWidth: 'min(420px, 100%)', flex: '1 1 420px' }}>
                      <div className="pill-list" style={{ marginBottom: 'var(--sp-2)' }}>
                        <span className="chip chip-accent">Level {level.level}</span>
                        <span className="chip">{levelRangeLabel(level)}</span>
                        <span className="chip">{level.questionCount} questions</span>
                        {isRecommended && <span className="chip chip-success">Recommended next</span>}
                      </div>
                      <h3 style={{ marginBottom: 'var(--sp-2)' }}>{level.title}</h3>
                      <p className="muted" style={{ marginBottom: 'var(--sp-3)' }}>
                        {level.objective}
                      </p>
                      <ul className="feature-list">
                        {level.learningPoints.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ flex: '0 1 260px', minWidth: 'min(260px, 100%)' }}>
                      <div className="stat" style={{ marginBottom: 'var(--sp-3)' }}>
                        <div className="stat-label">Best score</div>
                        <div className="stat-value">
                          {stats.bestPercentage === null
                            ? '—'
                            : `${stats.bestScore}/${stats.bestTotal} · ${stats.bestPercentage}%`}
                        </div>
                        <div className="faint">
                          {stats.attempts} {plural(stats.attempts, 'attempt')}
                          {stats.improvement !== null &&
                            ` · ${stats.improvement >= 0 ? '+' : ''}${stats.improvement}% since your first try`}
                        </div>
                      </div>
                      <p className="faint" style={{ marginBottom: 'var(--sp-3)' }}>
                        {mastery.message}
                      </p>
                      <Link to={`/assessment/${safeClefId}/${level.level}`} className="btn btn-primary">
                        {stats.attempts === 0 ? 'Start level' : 'Practise again'}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="btn-row">
          <Link to="/clefs" className="btn btn-ghost">
            Choose another clef
          </Link>
          <Link to="/progress" className="btn btn-ghost">
            My progress
          </Link>
        </div>
      </div>
    </main>
  );
}
