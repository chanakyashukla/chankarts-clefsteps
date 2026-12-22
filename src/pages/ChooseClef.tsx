import { Link } from 'react-router-dom';
import { NotationStaff } from '@/components/notation/NotationStaff';
import { CLEFS, type ClefDefinition } from '@/data/clefs/clefs';
import { getLevels } from '@/data/levels/levels';
import { parsePitch, type ClefId } from '@/engines/noteEngine';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { clefSummary, recommendedLevel } from '@/utils/progress';

const ANCHOR_NOTES: Record<ClefId, string> = { treble: 'G4', bass: 'F3', alto: 'C4' };

function ClefCard({ clef }: { clef: ClefDefinition }) {
  const { attempts, setLastClefId } = useApp();
  const levels = getLevels(clef.id);
  const summary = clefSummary(attempts, clef.id);
  const nextLevel = recommendedLevel(attempts, clef.id, levels);
  const started = summary.totalAttempts > 0;

  return (
    <article className="card card-hover">
      <div className="notation-frame" style={{ marginBottom: 'var(--sp-4)' }}>
        <NotationStaff clefId={clef.id} pitch={parsePitch(ANCHOR_NOTES[clef.id])} unit={9} staffWidth={220} />
      </div>

      <div className="pill-list" style={{ marginBottom: 'var(--sp-3)' }}>
        <span className="chip chip-accent">{clef.symbolName}</span>
        <span className="chip">
          {summary.levelsPractised}/5 levels practised
        </span>
      </div>

      <h3>{clef.name}</h3>
      <p className="muted">{clef.description}</p>
      <ul className="feature-list">
        {clef.teachingPoints.slice(0, 2).map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="faint">Common instruments: {clef.instruments}</p>

      <div className="btn-row">
        <Link
          to={`/journey/${clef.id}`}
          className="btn btn-primary"
          onClick={() => setLastClefId(clef.id)}
        >
          {started ? `Continue — Level ${nextLevel.level}` : `Begin the ${clef.shortName} journey`}
        </Link>
        <Link to={`/assessment/${clef.id}/${nextLevel.level}`} className="btn btn-ghost" onClick={() => setLastClefId(clef.id)}>
          Practise now
        </Link>
      </div>
    </article>
  );
}

export function ChooseClef() {
  usePageTitle('Choose Your Clef');

  return (
    <main className="page">
      <div className="container">
        <p className="eyebrow">Choose your clef</p>
        <h1>Three independent learning journeys</h1>
        <p className="lede">
          A <strong>clef</strong> is the symbol at the start of every staff — it tells you which
          pitch each line and space represents. Pick the clef you want to learn first; each one has
          five levels, and you can switch between journeys at any time.
        </p>

        <div className="grid-3" style={{ marginTop: 'var(--sp-6)' }}>
          {CLEFS.map((clef) => (
            <ClefCard key={clef.id} clef={clef} />
          ))}
        </div>

        <div className="card card-featured" style={{ marginTop: 'var(--sp-7)' }}>
          <p className="eyebrow">Good to know</p>
          <p className="muted" style={{ marginBottom: 0 }}>
            Not sure where to begin? Most students start with the <strong>Treble Clef</strong>,
            because it covers the melody range of voice, violin, flute, guitar and the right hand of
            the piano. But every journey is equal here — choose the clef that matches your
            instrument, or explore all three.
          </p>
        </div>
      </div>
    </main>
  );
}
