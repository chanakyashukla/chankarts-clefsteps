/**
 * NotationLab — visual QA sheet for the notation engine (Phase 2 validation).
 * Every note below sits at a position verified against the note engine tests.
 */

import { NotationStaff } from '@/components/notation/NotationStaff';
import { parsePitch, type ClefId, type Pitch } from '@/engines/noteEngine';

const SAMPLES: Record<ClefId, Array<string | [string, string]>> = {
  treble: [
    'C4',
    'D4',
    'E4',
    'F4',
    'G4',
    'A4',
    'B4',
    'C5',
    'F5',
    'A5',
    'C6',
    'A3',
    'G3',
    'C#4',
    ['Db4', 'D♭4 (same pitch as C♯4)'],
    'F#5',
    'Bb3',
    'Eb5',
  ],
  bass: [
    'G2',
    'A2',
    'B2',
    'C3',
    'D3',
    'F3',
    'A3',
    'C4',
    'E4',
    'C2',
    'E2',
    'G#2',
    'Bb2',
    'F#3',
    'D#3',
    'Ab3',
  ],
  alto: [
    'F3',
    'G3',
    'A3',
    'B3',
    'C4',
    'D4',
    'E4',
    'F4',
    'G4',
    'D3',
    'C3',
    'A4',
    'E5',
    'C#4',
    'D#3',
    'Eb4',
  ],
};

const CLEF_LABELS: Record<ClefId, string> = {
  treble: 'Treble Clef — G4 on line 2',
  bass: 'Bass Clef — F3 on line 4',
  alto: 'Alto Clef — C4 on the middle line',
};

function samplePitch(entry: string | [string, string]): Pitch {
  return parsePitch(Array.isArray(entry) ? entry[0] : entry);
}

function sampleLabel(entry: string | [string, string]): string {
  return Array.isArray(entry) ? entry[1] : entry;
}

export function NotationLab() {
  return (
    <main className="page">
      <div className="container">
        <p className="eyebrow">Musical notation engine — visual audit</p>
        <h1>Notation Lab</h1>
        <p className="lede">
          Every note is placed mathematically by the note engine. Anchors: G4 on the second line
          (treble), F3 on the fourth line (bass), C4 on the middle line (alto).
        </p>

        {(Object.keys(SAMPLES) as ClefId[]).map((clefId) => (
          <section key={clefId} className="section">
            <h2>{CLEF_LABELS[clefId]}</h2>
            <div className="grid-3">
              {SAMPLES[clefId].map((entry) => (
                <figure key={sampleLabel(entry)} className="card">
                  <NotationStaff clefId={clefId} pitch={samplePitch(entry)} unit={9} staffWidth={210} />
                  <figcaption className="faint" style={{ marginTop: 8 }}>
                    {sampleLabel(entry)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}

        <section className="section">
          <h2>Large question size</h2>
          <div className="notation-frame notation-frame-lg">
            <NotationStaff clefId="treble" pitch={parsePitch('G#4')} unit={14} staffWidth={340} />
          </div>
        </section>
      </div>
    </main>
  );
}
