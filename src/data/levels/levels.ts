/**
 * The fifteen-level curriculum — three clef journeys × five levels.
 *
 * All curriculum content is data: ranges, accidentals and question counts are
 * configurable here, never hardcoded in components. See docs/MUSICAL-CONVENTIONS.md
 * for the documented assumptions behind each range.
 *
 * Difficulty tiers inside each level:
 *   tier 1 = core range around the anchor notes,
 *   tier 2 = wider range, one or two ledger lines beyond the staff,
 *   tier 3 = full extended window of that clef journey.
 */

import { midiNumber, parsePitch, type ClefId } from '@/engines/noteEngine';
import type { LevelConfig } from '@/engines/questionEngine';

const TREBLE_LEVELS: LevelConfig[] = [
  {
    id: 'treble-1',
    clefId: 'treble',
    level: 1,
    title: 'Basic Note Recognition',
    objective: 'Recognise the basic natural notes from Middle C (C4) to the C above (C5).',
    learningPoints: [
      'C4 is Middle C — it sits on its own short ledger line below the staff.',
      'Notes follow the alphabet upward: C, D, E, F, G, A, B, then C again.',
      'Line notes and space notes alternate across the staff.',
    ],
    teachingTip:
      'The curl of the treble clef wraps around the second line — that line is G4. Count up or down from G4 to name any note near it.',
    questionCount: 10,
    bands: [{ min: 'C4', max: 'C5', accidentals: ['natural'], weight: 1, tier: 1 }],
    distractorProfile: 'gentle',
    masteryThreshold: 80,
  },
  {
    id: 'treble-2',
    clefId: 'treble',
    level: 2,
    title: 'Introduction to Sharps',
    objective: 'Recognise sharp notes and understand how the sharp symbol raises a note.',
    learningPoints: [
      'A sharp (♯) raises its note by one semitone.',
      'A sharp keeps its note on the same line or space: C♯4 sits exactly where C4 sits.',
      'C♯ and D♭ sound the same but are spelled differently — this app always shows you the spelling.',
    ],
    teachingTip:
      'Read the letter first, then the accidental. C♯4 is "the C below the staff, sharpened" — the same staff position as C4.',
    questionCount: 10,
    bands: [{ min: 'C4', max: 'C5', accidentals: ['natural', 'sharp'], weight: 1, tier: 1 }],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'treble-3',
    clefId: 'treble',
    level: 3,
    title: 'Extended Octave Range',
    objective: 'Read notes across a wider register, including ledger lines above and below the staff.',
    learningPoints: [
      'Ledger lines extend the staff up and down — the pattern of lines and spaces simply continues.',
      'Notes far from the staff are still read by counting from an anchor note.',
      'The wider register includes natural notes and the sharps you already know.',
    ],
    teachingTip:
      'Anchor on a note you know cold — G4 on the second line, or Middle C on its ledger line — and count by letter names from there.',
    questionCount: 10,
    bands: [
      { min: 'C4', max: 'C5', accidentals: ['natural', 'sharp'], weight: 0.3, tier: 1 },
      { min: 'A3', max: 'A5', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 2 },
      { min: 'G3', max: 'C6', accidentals: ['natural'], weight: 0.3, tier: 3 },
    ],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'treble-4',
    clefId: 'treble',
    level: 4,
    title: 'Advanced Sharp Recognition',
    objective: 'Name sharps accurately anywhere in the extended range, with closely matched choices.',
    learningPoints: [
      'Sharps appear across the whole range, including on ledger lines.',
      'The answer choices are now very similar — check the letter name before the octave.',
      'The same note name repeats in every octave: C4, C5, C6 are different staff positions.',
    ],
    teachingTip:
      'Name the letter first, then decide the octave. Two options may share a letter — only the staff position tells you which octave it is.',
    questionCount: 10,
    bands: [
      { min: 'C4', max: 'C5', accidentals: ['natural', 'sharp'], weight: 0.2, tier: 1 },
      { min: 'A3', max: 'A5', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 2 },
      { min: 'G3', max: 'C6', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 3 },
    ],
    distractorProfile: 'close',
    masteryThreshold: 85,
  },
  {
    id: 'treble-5',
    clefId: 'treble',
    level: 5,
    title: 'Sharps and Flats',
    objective: 'Recognise naturals, sharps and flats across the extended range — the full picture.',
    learningPoints: [
      'A flat (♭) lowers its note by one semitone, and also keeps its own staff position.',
      'Spelling matters: D♭4 and C♯4 sound the same but answer different questions.',
      'Mixed accidentals across ledger lines make this the most challenging level of the journey.',
    ],
    teachingTip:
      'Sharp raises, flat lowers — but the letter always decides the line or space. Identify the letter first, then the accidental.',
    questionCount: 12,
    bands: [
      { min: 'C4', max: 'C5', accidentals: ['natural', 'sharp', 'flat'], weight: 0.25, tier: 1 },
      { min: 'A3', max: 'A5', accidentals: ['natural', 'sharp', 'flat'], weight: 0.4, tier: 2 },
      { min: 'G3', max: 'C6', accidentals: ['natural', 'sharp', 'flat'], weight: 0.35, tier: 3 },
    ],
    distractorProfile: 'challenging',
    masteryThreshold: 85,
  },
];

const BASS_LEVELS: LevelConfig[] = [
  {
    id: 'bass-1',
    clefId: 'bass',
    level: 1,
    title: 'Basic Note Recognition',
    objective: 'Recognise the basic natural notes of the bass staff, from G2 to G3.',
    learningPoints: [
      'The two dots of the bass clef sit either side of the fourth line — that line is F3.',
      'The bass staff lines, from the bottom, are G2 – B2 – D3 – F3 – A3.',
      'Middle C (C4) sits on a short ledger line just above the staff.',
    ],
    teachingTip:
      'Find F3 on the fourth line first — everything in the bass clef is counted from that anchor.',
    questionCount: 10,
    bands: [{ min: 'G2', max: 'G3', accidentals: ['natural'], weight: 1, tier: 1 }],
    distractorProfile: 'gentle',
    masteryThreshold: 80,
  },
  {
    id: 'bass-2',
    clefId: 'bass',
    level: 2,
    title: 'Introduction to Sharps',
    objective: 'Recognise sharp notes in the bass staff and understand how the sharp symbol works.',
    learningPoints: [
      'A sharp (♯) raises its note by one semitone.',
      'The sharp keeps its note on the same line or space as the natural.',
      'Sharp spellings used here: C♯, D♯, F♯, G♯, A♯.',
    ],
    teachingTip:
      'G♯2 is still written on the bottom line — the sharp symbol tells you to raise the sound, not to move the notehead.',
    questionCount: 10,
    bands: [{ min: 'G2', max: 'G3', accidentals: ['natural', 'sharp'], weight: 1, tier: 1 }],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'bass-3',
    clefId: 'bass',
    level: 3,
    title: 'Extended Octave Range',
    objective: 'Read notes across a wider register, from the low ledger lines up towards Middle C.',
    learningPoints: [
      'Ledger lines below the staff continue the same alternating pattern.',
      'C2 sits two ledger lines below the staff — the cello\u2019s lowest string.',
      'C4 (Middle C) sits on the first ledger line above the staff.',
    ],
    teachingTip:
      'Count up from the low ledger notes: every step is one letter name, alternating line and space.',
    questionCount: 10,
    bands: [
      { min: 'G2', max: 'G3', accidentals: ['natural', 'sharp'], weight: 0.3, tier: 1 },
      { min: 'E2', max: 'C4', accidentals: ['natural', 'sharp'], weight: 0.45, tier: 2 },
      { min: 'C2', max: 'E4', accidentals: ['natural'], weight: 0.25, tier: 3 },
    ],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'bass-4',
    clefId: 'bass',
    level: 4,
    title: 'Advanced Sharp Recognition',
    objective: 'Name sharps accurately across the extended bass range, with closely matched choices.',
    learningPoints: [
      'Sharps now appear on ledger lines above and below the staff.',
      'Similar answer choices make letter name and octave accuracy essential.',
      'Practice separates the note you see from the note you expect.',
    ],
    teachingTip:
      'Say the letter out loud before choosing. If two choices share a letter, the ledger count decides the octave.',
    questionCount: 10,
    bands: [
      { min: 'G2', max: 'G3', accidentals: ['natural', 'sharp'], weight: 0.2, tier: 1 },
      { min: 'E2', max: 'C4', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 2 },
      { min: 'C2', max: 'E4', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 3 },
    ],
    distractorProfile: 'close',
    masteryThreshold: 85,
  },
  {
    id: 'bass-5',
    clefId: 'bass',
    level: 5,
    title: 'Sharps and Flats',
    objective: 'Recognise naturals, sharps and flats across the extended bass range.',
    learningPoints: [
      'A flat (♭) lowers its note by one semitone and keeps its own staff position.',
      'B♭2 and A♯2 sound the same — but this app asks for the exact spelling.',
      'Mixed accidentals across ledger lines make this the most challenging level of the journey.',
    ],
    teachingTip:
      'Letter first, accidental second, octave third. That three-step habit solves every question.',
    questionCount: 12,
    bands: [
      { min: 'G2', max: 'G3', accidentals: ['natural', 'sharp', 'flat'], weight: 0.25, tier: 1 },
      { min: 'E2', max: 'C4', accidentals: ['natural', 'sharp', 'flat'], weight: 0.4, tier: 2 },
      { min: 'C2', max: 'E4', accidentals: ['natural', 'sharp', 'flat'], weight: 0.35, tier: 3 },
    ],
    distractorProfile: 'challenging',
    masteryThreshold: 85,
  },
];

const ALTO_LEVELS: LevelConfig[] = [
  {
    id: 'alto-1',
    clefId: 'alto',
    level: 1,
    title: 'Middle C and Its Neighbours',
    objective: 'Meet the alto clef: Middle C on the middle line, and the natural notes around it.',
    learningPoints: [
      'The alto clef is a C-clef: its centre points at the middle line, which is C4 — Middle C.',
      'The alto staff lines, from the bottom, are F3 – A3 – C4 – E4 – G4.',
      'Neighbouring notes simply alternate line and space.',
    ],
    teachingTip:
      'Everything in the alto clef is counted from Middle C on the middle line. Count down two steps to find F3 on the bottom line.',
    questionCount: 10,
    bands: [{ min: 'G3', max: 'F4', accidentals: ['natural'], weight: 1, tier: 1 }],
    distractorProfile: 'gentle',
    masteryThreshold: 80,
  },
  {
    id: 'alto-2',
    clefId: 'alto',
    level: 2,
    title: 'Introduction to Sharps',
    objective: 'Recognise sharp notes in the alto staff and understand how the sharp symbol works.',
    learningPoints: [
      'A sharp (♯) raises its note by one semitone.',
      'C♯4 still sits on the middle line — the accidental changes the sound, not the position.',
      'Sharp spellings used here: G♯, A♯, C♯, D♯, F♯.',
    ],
    teachingTip:
      'Read the position first: it always gives you the letter. The sharp symbol then modifies that letter.',
    questionCount: 10,
    bands: [{ min: 'G3', max: 'F4', accidentals: ['natural', 'sharp'], weight: 1, tier: 1 }],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'alto-3',
    clefId: 'alto',
    level: 3,
    title: 'Extended Octave Range',
    objective: 'Read alto clef notes across the viola register, with ledger lines below and above.',
    learningPoints: [
      'C3 — the viola\u2019s lowest string — sits below the first ledger line under the staff.',
      'Ledger lines above the staff reach up into the high register.',
      'Natural notes and known sharps now spread across the whole staff.',
    ],
    teachingTip:
      'The middle line stays C4 wherever the note is. Count letter names up or down from it, one step per line or space.',
    questionCount: 10,
    bands: [
      { min: 'G3', max: 'F4', accidentals: ['natural', 'sharp'], weight: 0.3, tier: 1 },
      { min: 'E3', max: 'A4', accidentals: ['natural', 'sharp'], weight: 0.45, tier: 2 },
      { min: 'C3', max: 'E5', accidentals: ['natural'], weight: 0.25, tier: 3 },
    ],
    distractorProfile: 'balanced',
    masteryThreshold: 80,
  },
  {
    id: 'alto-4',
    clefId: 'alto',
    level: 4,
    title: 'Advanced Sharp Recognition',
    objective: 'Name sharps accurately across the extended alto range, with closely matched choices.',
    learningPoints: [
      'Sharps now appear on ledger lines as well as on the staff.',
      'Answer choices are close together — letter name and octave must both be right.',
      'Accurate reading beats fast reading: take the time you need.',
    ],
    teachingTip: 'When choices share a letter name, count the ledger lines to settle the octave.',
    questionCount: 10,
    bands: [
      { min: 'G3', max: 'F4', accidentals: ['natural', 'sharp'], weight: 0.2, tier: 1 },
      { min: 'E3', max: 'A4', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 2 },
      { min: 'C3', max: 'E5', accidentals: ['natural', 'sharp'], weight: 0.4, tier: 3 },
    ],
    distractorProfile: 'close',
    masteryThreshold: 85,
  },
  {
    id: 'alto-5',
    clefId: 'alto',
    level: 5,
    title: 'Sharps and Flats',
    objective: 'Recognise naturals, sharps and flats across the extended alto range.',
    learningPoints: [
      'A flat (♭) lowers its note by one semitone and keeps its own staff position.',
      'E♭4 and D♯4 sound alike — the question always asks for one exact spelling.',
      'Mixed accidentals across ledger lines make this the most challenging level of the journey.',
    ],
    teachingTip: 'Three-step habit: letter from the position, accidental from the symbol, octave from the ledger count.',
    questionCount: 12,
    bands: [
      { min: 'G3', max: 'F4', accidentals: ['natural', 'sharp', 'flat'], weight: 0.25, tier: 1 },
      { min: 'E3', max: 'A4', accidentals: ['natural', 'sharp', 'flat'], weight: 0.4, tier: 2 },
      { min: 'C3', max: 'E5', accidentals: ['natural', 'sharp', 'flat'], weight: 0.35, tier: 3 },
    ],
    distractorProfile: 'challenging',
    masteryThreshold: 85,
  },
];

export const LEVELS_BY_CLEF: Record<ClefId, LevelConfig[]> = {
  treble: TREBLE_LEVELS,
  bass: BASS_LEVELS,
  alto: ALTO_LEVELS,
};

export const ALL_LEVELS: LevelConfig[] = [...TREBLE_LEVELS, ...BASS_LEVELS, ...ALTO_LEVELS];

export function getLevels(clefId: ClefId): LevelConfig[] {
  return LEVELS_BY_CLEF[clefId];
}

export function getLevel(clefId: ClefId, level: number): LevelConfig {
  const config = LEVELS_BY_CLEF[clefId].find((entry) => entry.level === level);
  if (!config) throw new Error(`Unknown level: ${clefId} level ${level}`);
  return config;
}

/** Compact human range label for cards, e.g. "C4 – C5 · naturals only". */
export function levelRangeLabel(level: LevelConfig): string {
  const pitches = level.bands.flatMap((band) => [parsePitch(band.min), parsePitch(band.max)]);
  const lowest = pitches.reduce((a, b) => (midiNumber(a) <= midiNumber(b) ? a : b));
  const highest = pitches.reduce((a, b) => (midiNumber(a) >= midiNumber(b) ? a : b));
  const toLabel = (pitch: { letter: string; octave: number }) => `${pitch.letter}${pitch.octave}`;

  const accidentals = new Set(level.bands.flatMap((band) => band.accidentals));
  const parts = [`${toLabel(lowest)} – ${toLabel(highest)}`];
  if (accidentals.has('sharp') && accidentals.has('flat')) parts.push('naturals, sharps & flats');
  else if (accidentals.has('sharp')) parts.push('naturals & sharps');
  else if (accidentals.has('flat')) parts.push('naturals & flats');
  else parts.push('naturals only');
  return parts.join(' · ');
}
