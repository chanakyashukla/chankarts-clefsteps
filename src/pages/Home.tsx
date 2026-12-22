import { Link } from 'react-router-dom';
import { NotationStaff } from '@/components/notation/NotationStaff';
import { CLEFS } from '@/data/clefs/clefs';
import { parsePitch } from '@/engines/noteEngine';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';

const ANCHOR_NOTES = { treble: 'G4', bass: 'F3', alto: 'C4' } as const;

const STEPS = [
  {
    title: 'Choose your clef',
    body: 'Treble, bass or alto — start with the clef you want to learn. Every journey is independent.',
  },
  {
    title: 'Practise five levels',
    body: 'From basic natural notes to sharps, flats and ledger lines, each level builds on the last.',
  },
  {
    title: 'Answer at your pace',
    body: 'Ten questions, four choices, no timer. Immediate, kind feedback after every answer.',
  },
  {
    title: 'Review and improve',
    body: 'See every mistake explained, track your best scores and share a report card with parents or teachers.',
  },
];

export function Home() {
  usePageTitle('Home');
  const { attempts } = useApp();
  const hasProgress = attempts.length > 0;

  return (
    <main>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Sight Reading Practice</p>
          <h1 className="hero-title">ClefSteps</h1>
          <p className="hero-tagline">One clef at a time. One note at a time.</p>
          <p className="lede" style={{ margin: '0 auto' }}>
            Learn to read musical notation across the treble, bass and alto clefs — with real,
            mathematically engraved music notation, encouraging feedback and a progress report you
            can share. <span className="mark-gold">Learn. Practise. Improve. Enjoy.</span>
          </p>

          <div className="hero-actions">
            <Link to="/clefs" className="btn btn-primary btn-lg">
              Start Learning
            </Link>
            <Link to="/progress" className="btn btn-ghost btn-lg">
              My Progress
            </Link>
            <Link to="/settings" className="btn btn-ghost btn-lg">
              Choose Theme
            </Link>
            <a href="#how-to-play" className="btn btn-ghost btn-lg">
              How to Play
            </a>
          </div>

          <div className="hero-staff">
            {CLEFS.map((clef) => (
              <figure key={clef.id} className="card" style={{ padding: 'var(--sp-4)' }}>
                <NotationStaff
                  clefId={clef.id}
                  pitch={parsePitch(ANCHOR_NOTES[clef.id])}
                  unit={8}
                  staffWidth={185}
                />
                <figcaption className="faint" style={{ marginTop: 6 }}>
                  {clef.name} — {clef.anchorPitch} on {clef.anchorPosition}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="pill-list" style={{ justifyContent: 'center' }}>
            <span className="chip chip-accent">3 clef journeys</span>
            <span className="chip">15 levels</span>
            <span className="chip">Sharps &amp; flats</span>
            <span className="chip">No time pressure</span>
            <span className="chip">Shareable report cards</span>
          </div>
        </div>
      </section>

      <section className="section" id="how-to-play">
        <div className="container">
          <p className="eyebrow">How to play</p>
          <h2>Four simple steps</h2>
          <div className="grid-2" style={{ marginTop: 'var(--sp-5)' }}>
            {STEPS.map((step, index) => (
              <div key={step.title} className="card card-hover">
                <div className="chip chip-accent" style={{ marginBottom: 'var(--sp-3)' }}>
                  Step {index + 1}
                </div>
                <h3>{step.title}</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card card-featured">
            <p className="eyebrow">Built on real music theory</p>
            <h2>Accurate notation, not approximations</h2>
            <p className="lede">
              Every note is placed mathematically on the staff by our notation engine — the same
              note appears in exactly the right place in every clef, with correct ledger lines,
              stems, sharps and flats.
            </p>
            <div className="grid-3" style={{ marginTop: 'var(--sp-5)' }}>
              {CLEFS.map((clef) => (
                <div key={clef.id} className="stat">
                  <div className="stat-label">{clef.name}</div>
                  <div className="stat-value" style={{ fontSize: '1.15rem' }}>
                    {clef.anchorPitch} on {clef.anchorPosition}
                  </div>
                  <p className="faint" style={{ margin: 'var(--sp-2) 0 0' }}>
                    {clef.symbolName} · {clef.instruments}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="card">
              <p className="eyebrow">Learning first</p>
              <h2>Mistakes are part of the music</h2>
              <p className="muted">
                This is a learning product, not an exam. Every answer is reviewed and explained,
                every attempt is saved, and you can practise any level as many times as you like.
              </p>
              <Link to={hasProgress ? '/progress' : '/clefs'} className="btn btn-surface">
                {hasProgress ? 'See my progress' : 'Choose your clef'}
              </Link>
            </div>
            <div className="card">
              <p className="eyebrow">Share the journey</p>
              <h2>A report card to be proud of</h2>
              <p className="muted">
                After every assessment you get a Progress Snapshot with your score, a question-wise
                review and an encouraging remark — ready to download as a PDF or share with parents
                and teachers.
              </p>
              <Link to="/about" className="btn btn-surface">
                About ClefSteps
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
