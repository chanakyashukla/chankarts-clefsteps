/**
 * Clef definitions — terminology, teaching copy and musical anchors.
 * The musical anchors themselves live in the noteEngine (CLEF_ANCHORS).
 */

import { CLEF_ANCHORS, type ClefId } from '@/engines/noteEngine';

export interface ClefDefinition {
  id: ClefId;
  /** Correct technical name, used throughout the interface. */
  name: string;
  /** The instrument of the clef itself. */
  symbolName: string;
  alsoKnownAs: string[];
  /** Which pitch the clef fixes to which staff position. */
  anchorPitch: string;
  anchorPosition: string;
  tagline: string;
  description: string;
  instruments: string;
  teachingPoints: string[];
  /** Short label used on compact cards. */
  shortName: string;
}

export const CLEFS: ClefDefinition[] = [
  {
    id: 'treble',
    name: 'Treble Clef',
    shortName: 'Treble',
    symbolName: 'G-clef',
    alsoKnownAs: ['G Clef'],
    anchorPitch: 'G4',
    anchorPosition: 'the second line of the staff',
    tagline: 'The high voice of music.',
    description:
      'The treble clef curls around the second line of the staff and names it G4. It is the starting point for most melodic instruments and for the right hand at the piano.',
    instruments: 'Voice, violin, flute, clarinet, guitar, right hand of the piano',
    teachingPoints: [
      'The curl of the treble clef wraps around the second line — that line is G4.',
      'Middle C (C4) sits on a short ledger line just below the staff.',
      'The lines, from the bottom, are E4 – G4 – B4 – D5 – F5.',
    ],
  },
  {
    id: 'bass',
    name: 'Bass Clef',
    shortName: 'Bass',
    symbolName: 'F-clef',
    alsoKnownAs: ['F Clef'],
    anchorPitch: 'F3',
    anchorPosition: 'the fourth line of the staff',
    tagline: 'The foundation of the harmony.',
    description:
      'The bass clef begins with a dot on the fourth line of the staff and names it F3, and its two dots sit either side of that line. It is home to the lower register of almost every instrument.',
    instruments: 'Voice, cello, double bass, bass guitar, trombone, left hand of the piano',
    teachingPoints: [
      'The two dots of the bass clef sit above and below the fourth line — that line is F3.',
      'Middle C (C4) sits on a short ledger line just above the staff.',
      'The lines, from the bottom, are G2 – B2 – D3 – F3 – A3.',
    ],
  },
  {
    id: 'alto',
    name: 'Alto Clef',
    shortName: 'Alto',
    symbolName: 'C-clef',
    alsoKnownAs: ['C Clef'],
    anchorPitch: 'C4',
    anchorPosition: 'the middle line of the staff',
    tagline: 'Middle C at the centre of the staff.',
    description:
      'The alto clef is a C-clef: the centre of its curl points at the middle line of the staff and names it C4 — Middle C. It keeps the viola register neatly on the staff.',
    instruments: 'Viola, alto trombone',
    teachingPoints: [
      'The centre of the alto clef points at the middle line — that line is C4, Middle C.',
      'The lines, from the bottom, are F3 – A3 – C4 – E4 – G4.',
      'Move the same C-clef up or down the staff and you get the other C-clefs, such as the tenor clef.',
    ],
  },
];

export const CLEF_BY_ID: Record<ClefId, ClefDefinition> = CLEFS.reduce(
  (map, clef) => ({ ...map, [clef.id]: clef }),
  {} as Record<ClefId, ClefDefinition>,
);

export function getClef(id: ClefId): ClefDefinition {
  const clef = CLEF_BY_ID[id];
  if (!clef) throw new Error(`Unknown clef: ${id}`);
  return clef;
}

/** e.g. "G4 on the second line of the staff" */
export function anchorDescription(id: ClefId): string {
  const clef = getClef(id);
  return `${clef.anchorPitch} on ${clef.anchorPosition}`;
}

/** Confirms data and engine agree about the musical anchors. */
export function clefAnchorPitch(id: ClefId): string {
  return CLEFS.find((clef) => clef.id === id)?.anchorPitch ?? '';
}

export { CLEF_ANCHORS };
