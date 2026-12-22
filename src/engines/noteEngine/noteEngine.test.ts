import { describe, expect, it } from 'vitest';
import {
  diatonicIndex,
  enharmonicAlternatives,
  formatPitch,
  formatPitchAscii,
  midiNumber,
  notesBetween,
  parsePitch,
  pitchFromDiatonic,
  sameSound,
  sameSpelling,
} from './notes';
import {
  CLEF_ANCHORS,
  ledgerLinePositions,
  staffPosition,
  stemGeometry,
  yForPosition,
} from './staff';

const p = parsePitch;

describe('pitch parsing and formatting', () => {
  it('parses letters, accidentals and octaves', () => {
    expect(p('C4')).toEqual({ letter: 'C', octave: 4, accidental: 'natural' });
    expect(p('c#3')).toEqual({ letter: 'C', octave: 3, accidental: 'sharp' });
    expect(p('Db5')).toEqual({ letter: 'D', octave: 5, accidental: 'flat' });
    expect(p('F♮2')).toEqual({ letter: 'F', octave: 2, accidental: 'natural' });
  });

  it('rejects invalid pitches', () => {
    expect(() => p('H4')).toThrow();
    expect(() => p('C')).toThrow();
    expect(() => p('C##4')).toThrow();
  });

  it('formats display and ascii spellings', () => {
    expect(formatPitch(p('C#4'))).toBe('C♯4');
    expect(formatPitch(p('Db4'))).toBe('D♭4');
    expect(formatPitchAscii(p('Db4'))).toBe('Db4');
    expect(formatPitch(p('G4'))).toBe('G4');
  });

  it('round-trips through parse/format', () => {
    for (const text of ['C4', 'F#3', 'Bb2', 'E5', 'G6', 'C2']) {
      expect(formatPitchAscii(parsePitch(text))).toBe(text);
    }
  });
});

describe('diatonic and midi arithmetic', () => {
  it('uses scientific octave numbering (octave changes at C)', () => {
    expect(diatonicIndex(p('C4'))).toBe(28);
    expect(diatonicIndex(p('B3'))).toBe(27);
    expect(diatonicIndex(p('C3'))).toBe(21);
  });

  it('maps diatonic indices back to letters', () => {
    expect(pitchFromDiatonic(28)).toEqual({ letter: 'C', octave: 4, accidental: 'natural' });
    expect(pitchFromDiatonic(27)).toEqual({ letter: 'B', octave: 3, accidental: 'natural' });
  });

  it('computes MIDI numbers with C4 = 60', () => {
    expect(midiNumber(p('C4'))).toBe(60);
    expect(midiNumber(p('A4'))).toBe(69);
    expect(midiNumber(p('C#4'))).toBe(61);
    expect(midiNumber(p('Db4'))).toBe(61);
    expect(midiNumber(p('B3'))).toBe(59);
    expect(midiNumber(p('C2'))).toBe(36);
    expect(midiNumber(p('C6'))).toBe(84);
  });

  it('distinguishes spelling equality from enharmonic equality', () => {
    expect(sameSpelling(p('C#4'), p('C#4'))).toBe(true);
    expect(sameSpelling(p('C#4'), p('Db4'))).toBe(false);
    expect(sameSound(p('C#4'), p('Db4'))).toBe(true);
    expect(sameSound(p('C#4'), p('D4'))).toBe(false);
  });

  it('lists enharmonic alternatives, including naturals', () => {
    expect(enharmonicAlternatives(p('C#4')).map(formatPitchAscii)).toEqual(['Db4']);
    expect(enharmonicAlternatives(p('Db4')).map(formatPitchAscii)).toEqual(['C#4']);
    expect(enharmonicAlternatives(p('E#4')).map(formatPitchAscii)).toEqual(['F4']);
    expect(enharmonicAlternatives(p('B#3')).map(formatPitchAscii)).toEqual(['C4']);
    expect(enharmonicAlternatives(p('Cb4')).map(formatPitchAscii)).toEqual(['B3']);
  });
});

describe('staff positions', () => {
  it('anchors treble clef with G4 on the second line', () => {
    expect(CLEF_ANCHORS.treble.referenceStaffPosition).toBe(2);
    expect(staffPosition(p('G4'), 'treble')).toBe(2);
  });

  it('anchors bass clef with F3 on the fourth line', () => {
    expect(CLEF_ANCHORS.bass.referenceStaffPosition).toBe(6);
    expect(staffPosition(p('F3'), 'bass')).toBe(6);
  });

  it('anchors alto clef with C4 on the middle line', () => {
    expect(CLEF_ANCHORS.alto.referenceStaffPosition).toBe(4);
    expect(staffPosition(p('C4'), 'alto')).toBe(4);
  });

  it('places treble notes correctly around the staff', () => {
    expect(staffPosition(p('E4'), 'treble')).toBe(0); // bottom line
    expect(staffPosition(p('F4'), 'treble')).toBe(1); // first space
    expect(staffPosition(p('B4'), 'treble')).toBe(4); // middle line
    expect(staffPosition(p('C5'), 'treble')).toBe(5); // third space
    expect(staffPosition(p('F5'), 'treble')).toBe(8); // top line
    expect(staffPosition(p('A5'), 'treble')).toBe(10); // first ledger above
    expect(staffPosition(p('C6'), 'treble')).toBe(12); // second ledger above
    expect(staffPosition(p('C4'), 'treble')).toBe(-2); // first ledger below (Middle C)
    expect(staffPosition(p('A3'), 'treble')).toBe(-4); // second ledger below
  });

  it('places bass notes correctly around the staff', () => {
    expect(staffPosition(p('G2'), 'bass')).toBe(0); // bottom line
    expect(staffPosition(p('A2'), 'bass')).toBe(1); // first space
    expect(staffPosition(p('B2'), 'bass')).toBe(2); // second line
    expect(staffPosition(p('C3'), 'bass')).toBe(3); // second space
    expect(staffPosition(p('D3'), 'bass')).toBe(4); // middle line
    expect(staffPosition(p('C2'), 'bass')).toBe(-4); // second ledger below (cello low C)
    expect(staffPosition(p('C4'), 'bass')).toBe(10); // first ledger above (Middle C)
    expect(staffPosition(p('E4'), 'bass')).toBe(12); // second ledger above
  });

  it('places alto notes correctly around the staff', () => {
    expect(staffPosition(p('F3'), 'alto')).toBe(0); // bottom line
    expect(staffPosition(p('G3'), 'alto')).toBe(1); // first space
    expect(staffPosition(p('A3'), 'alto')).toBe(2); // second line
    expect(staffPosition(p('C4'), 'alto')).toBe(4); // middle line
    expect(staffPosition(p('G4'), 'alto')).toBe(8); // top line
    expect(staffPosition(p('D3'), 'alto')).toBe(-2); // first ledger below
    expect(staffPosition(p('C3'), 'alto')).toBe(-3); // below the first ledger (viola low C)
  });

  it('is indifferent to the accidental for positioning', () => {
    expect(staffPosition(p('C#4'), 'treble')).toBe(staffPosition(p('C4'), 'treble'));
    expect(staffPosition(p('Bb4'), 'treble')).toBe(staffPosition(p('B4'), 'treble'));
  });
});

describe('ledger lines', () => {
  it('needs no ledger lines inside or touching the staff', () => {
    for (const position of [-1, 0, 1, 4, 8, 9]) {
      expect(ledgerLinePositions(position)).toEqual([]);
    }
  });

  it('draws lines through the note and up to the staff below it', () => {
    expect(ledgerLinePositions(-2)).toEqual([-2]);
    expect(ledgerLinePositions(-3)).toEqual([-2]);
    expect(ledgerLinePositions(-6)).toEqual([-2, -4, -6]);
    expect(ledgerLinePositions(-9)).toEqual([-2, -4, -6, -8]);
  });

  it('draws lines through the note and down to the staff above it', () => {
    expect(ledgerLinePositions(10)).toEqual([10]);
    expect(ledgerLinePositions(11)).toEqual([10]);
    expect(ledgerLinePositions(13)).toEqual([10, 12]);
    expect(ledgerLinePositions(12)).toEqual([10, 12]);
  });
});

describe('stems', () => {
  it('points stems up below the middle line and down on/above it', () => {
    expect(stemGeometry(0).direction).toBe('up');
    expect(stemGeometry(3).direction).toBe('up');
    expect(stemGeometry(4).direction).toBe('down');
    expect(stemGeometry(8).direction).toBe('down');
  });

  it('spans 3.5 spaces for ordinary notes', () => {
    expect(stemGeometry(0).length).toBe(7);
    expect(stemGeometry(8).length).toBe(7);
    expect(stemGeometry(2).length).toBe(7);
  });

  it('always reaches at least the middle line for distant notes', () => {
    expect(stemGeometry(-6).endPosition).toBe(4);
    expect(stemGeometry(12).endPosition).toBe(4);
    expect(stemGeometry(-2).endPosition).toBe(5); // 3.5 spaces is already enough
  });
});

describe('vertical placement helper', () => {
  it('maps the middle line to the vertical centre', () => {
    expect(yForPosition(4, 6, 100)).toBe(100);
    expect(yForPosition(8, 6, 100)).toBe(76);
    expect(yForPosition(0, 6, 100)).toBe(124);
  });
});

describe('note pools', () => {
  it('builds natural pools across a range', () => {
    const pool = notesBetween('C4', 'E4', ['natural']).map(formatPitchAscii);
    expect(pool).toEqual(['C4', 'D4', 'E4']);
  });

  it('adds sharps only for permitted letters', () => {
    const pool = notesBetween('C4', 'F4', ['natural', 'sharp']).map(formatPitchAscii);
    expect(pool).toEqual(['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4']);
  });

  it('adds flats only for permitted letters', () => {
    const pool = notesBetween('B3', 'E4', ['natural', 'flat']).map(formatPitchAscii);
    expect(pool).toEqual(['Bb3', 'B3', 'C4', 'Db4', 'D4', 'Eb4', 'E4']);
  });

  it('spans octave boundaries correctly', () => {
    const pool = notesBetween('B3', 'C4', ['natural']).map(formatPitchAscii);
    expect(pool).toEqual(['B3', 'C4']);
    expect(() => notesBetween('C5', 'C4', ['natural'])).toThrow();
  });
});
