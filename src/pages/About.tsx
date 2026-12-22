import { Link } from 'react-router-dom';
import { ClefStepsMark } from '@/components/common/ClefStepsMark';
import { CLEFS } from '@/data/clefs/clefs';
import { ALL_LEVELS, levelRangeLabel } from '@/data/levels/levels';
import { usePageTitle } from '@/hooks/usePageTitle';

const FUTURE = [
  'ChankArts Music Academy LMS integration',
  'Student and parent accounts with performance history',
  'Teacher dashboards and monthly progress reports',
  'Interval and key-signature recognition',
  'Rhythm reading and sight-reading exercises',
  'Achievement badges and certificates of participation',
  'Multiplayer challenges and timed practice modes',
];

const ASSUMPTIONS = [
  'Octave numbering follows the scientific convention: C4 is Middle C (MIDI 60), and octaves change at C.',
  'Clef anchors are fixed: G4 on the second line (treble), F3 on the fourth line (bass), C4 on the middle line (alto).',
  'Extended reading windows are configured per journey — treble G3–C6, bass C2–E4, alto C3–E5 — and stay fully adjustable in the curriculum data.',
  'Assessment length is configurable: 10 questions by default, 12 for the advanced fifth level.',
  'Performance remarks map the encouraging out-of-ten table onto percentage bands so longer levels keep the same tone.',
  'Enharmonic spellings are deliberate: C♯4 and D♭4 sound the same but are different answers, and never appear as options in the same question.',
  'The PDF report card is produced through the browser\u2019s print dialog (choose \u201cSave as PDF\u201d) — no external services are involved.',
  'The mastery suggestion appears after two strong attempts in a row. It only ever recommends — it never locks a level.',
  'Background music (the founder\u2019s original two-part score) begins when the student presses Start Learning on the welcome screen and alternates between the two parts in a continuous loop. It defaults to ON per user and can be switched off at any time — the choice is remembered.',
  'Standalone assessments are classified as demo practice and labelled "DEMO TEST" on every screen and export; the display name personalises the report but does not imply ChankArts Music Academy enrolment.',
  'Demo assessments are stored under their own local-storage namespace, separate from future CMA student records. Demo practice access is currently unlimited and configurable — any numerical limits must be approved before being applied.',
];

export function About() {
  usePageTitle('About');

  return (
    <main className="page">
      <div className="container-narrow">
        <p className="eyebrow">A ChankArts product</p>
        <h1>ClefSteps</h1>
        <p className="hero-tagline" style={{ textAlign: 'left' }}>
          One clef at a time. One note at a time.
        </p>
        <p className="lede">
          ClefSteps is a learning-first music literacy practice application — <em>Sight Reading
          Practice</em> — that teaches students to read musical notation confidently across the
          treble, bass and alto clefs, one encouraging step at a time.
        </p>

        <section className="section">
          <div className="card card-featured">
            <p className="eyebrow">Product philosophy</p>
            <h2>Learn. Practise. Improve. Enjoy.</h2>
            <p className="muted" style={{ marginBottom: 0 }}>
              This is a learning and practice product, not a pass-or-fail examination platform.
              Mistakes are explained, practice is always repeatable, and every student leaves each
              session having learned something — regardless of the score.
            </p>
          </div>
        </section>

        <section className="section">
          <h2>Three clefs, fifteen levels</h2>
          <p className="muted">
            Each clef is an independent learning journey with five progressively challenging levels.
            Students choose where to begin and may switch journeys at any time.
          </p>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Clef</th>
                  <th>Level</th>
                  <th>Title</th>
                  <th>Focus</th>
                </tr>
              </thead>
              <tbody>
                {ALL_LEVELS.map((level) => (
                  <tr key={level.id}>
                    <td>{level.clefId.charAt(0).toUpperCase() + level.clefId.slice(1)}</td>
                    <td>{level.level}</td>
                    <td>{level.title}</td>
                    <td className="muted">{levelRangeLabel(level)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <h2>Musically accurate notation</h2>
          <p className="muted">
            The notation engine calculates every staff position mathematically — the same note
            always appears at the correct position for its clef, with correct ledger lines, stems,
            sharps and flats. Questions are generated from structured note data, never from randomly
            moved graphics.
          </p>
          <ul className="feature-list">
            {CLEFS.map((clef) => (
              <li key={clef.id}>
                <strong>{clef.name}</strong> ({clef.symbolName}) — {clef.anchorPitch} on{' '}
                {clef.anchorPosition}.
              </li>
            ))}
          </ul>
        </section>

        <section className="section">
          <h2>What comes next</h2>
          <p className="muted">
            The architecture is ready for the wider ChankArts Music Academy ecosystem:
          </p>
          <ul className="feature-list">
            {FUTURE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="section">
          <h2>Documented conventions &amp; assumptions</h2>
          <p className="muted">
            Where the original brief left a detail open, the choice is configurable and documented
            here (and in <code>docs/MUSICAL-CONVENTIONS.md</code>):
          </p>
          <ul className="feature-list">
            {ASSUMPTIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="section">
          <div className="card">
            <div style={{ display: 'flex', gap: 'var(--sp-4)', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
              <ClefStepsMark size={44} />
              <div>
                <h2 style={{ marginBottom: 2 }}>ClefSteps</h2>
                <p className="faint" style={{ marginBottom: 0 }}>
                  Sight Reading Practice · A ChankArts product
                </p>
              </div>
            </div>
            <p className="muted">
              ClefSteps is a ChankArts product. Clef outlines are adapted from public-domain SVG
              engravings on Wikimedia Commons (G, F and C clefs with reference staves), calibrated
              to their anchor pitches by the project&rsquo;s glyph extraction script. Built with
              React, TypeScript and Vite; all learning, scoring and reporting logic runs entirely in
              the browser.
            </p>
            <p className="faint">© 2026 Chanakya Shukla</p>
            <div className="btn-row">
              <Link to="/clefs" className="btn btn-primary">
                Start Learning
              </Link>
              <Link to="/notation-lab" className="btn btn-ghost">
                Open the notation audit
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
