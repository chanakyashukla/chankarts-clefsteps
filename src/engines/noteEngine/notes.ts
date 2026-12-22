/**
 * noteEngine — pitch model and arithmetic.
 *
 * CONVENTION (see docs/MUSICAL-CONVENTIONS.md):
 *  - Scientific pitch notation. C4 = Middle C = MIDI 60.
 *  - A pitch is spelled as (letter, octave, accidental). The spelling is part of
 *    the pitch: C#4 and Db4 sound the same but are different spellings and are
 *    never treated as interchangeable unless a question's rules explicitly allow it.
 *  - Octave numbers change at C. So B3 is immediately below C4.
 */

export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

/** Supported accidental spellings. Extend here (double-sharp / double-flat) later. */
export type Accidental = 'natural' | 'sharp' | 'flat';

export interface Pitch {
  letter: Letter;
  octave: number;
  accidental: Accidental;
}

export const LETTERS: readonly Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export const LETTER_INDEX: Record<Letter, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

/** Semitone offset of each letter from C within the same octave. */
export const LETTER_SEMITONE_OFFSET: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

export const ACCIDENTAL_OFFSET: Record<Accidental, number> = {
  natural: 0,
  sharp: 1,
  flat: -1,
};

/** Musical symbols used in the interface (Unicode music accidentals). */
export const ACCIDENTAL_SYMBOL: Record<Accidental, string> = {
  natural: '',
  sharp: '♯', // ♯
  flat: '♭', // ♭
};

/** Plain-text equivalents, used in IDs / file names / accessibility strings. */
export const ACCIDENTAL_ASCII: Record<Accidental, string> = {
  natural: '',
  sharp: '#',
  flat: 'b',
};

/** Letters that may be spelled with a sharp in this curriculum (E♯ / B♯ are excluded). */
export const DEFAULT_SHARPABLE_LETTERS: readonly Letter[] = ['C', 'D', 'F', 'G', 'A'];

/** Letters that may be spelled with a flat in this curriculum (F♭ / C♭ are excluded). */
export const DEFAULT_FLATABLE_LETTERS: readonly Letter[] = ['B', 'E', 'A', 'D', 'G'];

/** Diatonic (letter) index of a pitch: C0 = 0, D0 = 1, ... B0 = 6, C1 = 7, ... */
export function diatonicIndex(pitch: Pitch): number {
  return pitch.octave * 7 + LETTER_INDEX[pitch.letter];
}

export function pitchFromDiatonic(index: number, accidental: Accidental = 'natural'): Pitch {
  const octave = Math.floor(index / 7);
  const letter = LETTERS[((index % 7) + 7) % 7];
  return { letter, octave, accidental };
}

/** MIDI note number. C4 (Middle C) = 60. */
export function midiNumber(pitch: Pitch): number {
  return (
    12 * (pitch.octave + 1) +
    LETTER_SEMITONE_OFFSET[pitch.letter] +
    ACCIDENTAL_OFFSET[pitch.accidental]
  );
}

/** Same spelling: same letter, octave and accidental. */
export function sameSpelling(a: Pitch, b: Pitch): boolean {
  return a.letter === b.letter && a.octave === b.octave && a.accidental === b.accidental;
}

/** Same equal-tempered sound, any spelling (enharmonic equivalence). */
export function sameSound(a: Pitch, b: Pitch): boolean {
  return midiNumber(a) === midiNumber(b);
}

export function comparePitches(a: Pitch, b: Pitch): number {
  return midiNumber(a) - midiNumber(b) || LETTER_INDEX[a.letter] - LETTER_INDEX[b.letter];
}

/** Display form, e.g. "C♯4", "F4". */
export function formatPitch(pitch: Pitch): string {
  return `${pitch.letter}${ACCIDENTAL_SYMBOL[pitch.accidental]}${pitch.octave}`;
}

/** Plain-text form, e.g. "C#4", "F4". */
export function formatPitchAscii(pitch: Pitch): string {
  return `${pitch.letter}${ACCIDENTAL_ASCII[pitch.accidental]}${pitch.octave}`;
}

const PITCH_PATTERN = /^([A-Ga-g])([#b♯♭♮]?)(-?\d+)$/;

/** Parse "C#4" / "Db3" / "F4" into a structured pitch. Throws on invalid input. */
export function parsePitch(text: string): Pitch {
  const match = PITCH_PATTERN.exec(text.trim());
  if (!match) {
    throw new Error(`Invalid pitch string: "${text}"`);
  }
  const letter = match[1].toUpperCase() as Letter;
  const symbol = match[2];
  const octave = Number.parseInt(match[3], 10);
  const accidental: Accidental =
    symbol === '#' || symbol === '♯' ? 'sharp' : symbol === 'b' || symbol === '♭' ? 'flat' : 'natural';
  return { letter, octave, accidental };
}

/**
 * Other accepted spellings of the same sound (enharmonic alternatives), e.g.
 * C♯4 → [D♭4], E♯4 → [F4], C♭4 → [B3]. Used to guarantee that two spellings of
 * the same pitch never appear together as answer options.
 */
export function enharmonicAlternatives(pitch: Pitch): Pitch[] {
  const target = midiNumber(pitch);
  const alternatives: Pitch[] = [];
  // Search a small window of neighbouring letters/octaves.
  for (let octave = pitch.octave - 1; octave <= pitch.octave + 1; octave += 1) {
    for (const letter of LETTERS) {
      for (const accidental of ['natural', 'sharp', 'flat'] as Accidental[]) {
        const candidate: Pitch = { letter, octave, accidental };
        if (sameSpelling(candidate, pitch)) continue;
        if (midiNumber(candidate) === target) alternatives.push(candidate);
      }
    }
  }
  return alternatives.sort(comparePitches);
}

export interface NotePoolOptions {
  /** Restrict sharps to these letters (default: C, D, F, G, A). */
  sharpableLetters?: readonly Letter[];
  /** Restrict flats to these letters (default: B, E, A, D, G). */
  flatableLetters?: readonly Letter[];
}

/**
 * Every spelled pitch between `min` and `max` (inclusive, matched on letter+octave)
 * that is allowed by `accidentals`, ordered from low to high.
 */
export function notesBetween(
  min: Pitch | string,
  max: Pitch | string,
  accidentals: readonly Accidental[],
  options: NotePoolOptions = {},
): Pitch[] {
  const low = typeof min === 'string' ? parsePitch(min) : min;
  const high = typeof max === 'string' ? parsePitch(max) : max;
  const lowIndex = diatonicIndex(low);
  const highIndex = diatonicIndex(high);
  if (highIndex < lowIndex) {
    throw new Error(`Empty note range: ${formatPitchAscii(low)} .. ${formatPitchAscii(high)}`);
  }
  const sharpable = options.sharpableLetters ?? DEFAULT_SHARPABLE_LETTERS;
  const flatable = options.flatableLetters ?? DEFAULT_FLATABLE_LETTERS;

  const result: Pitch[] = [];
  for (let index = lowIndex; index <= highIndex; index += 1) {
    const natural = pitchFromDiatonic(index, 'natural');
    if (accidentals.includes('natural')) result.push(natural);
    if (accidentals.includes('sharp') && sharpable.includes(natural.letter)) {
      result.push({ ...natural, accidental: 'sharp' });
    }
    if (accidentals.includes('flat') && flatable.includes(natural.letter)) {
      result.push({ ...natural, accidental: 'flat' });
    }
  }
  return result.sort(comparePitches);
}
