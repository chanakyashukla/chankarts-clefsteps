/**
 * noteEngine — staff geometry.
 *
 * A staff position is measured in half-spaces from the bottom line:
 *   0 = bottom line, 1 = first space, 2 = second line, ... 8 = top line.
 *   Negative values sit below the staff, values above 8 sit above it.
 *   Even positions are lines, odd positions are spaces.
 *
 * Each clef is anchored by naming one pitch on one staff position:
 *   Treble (G-clef)  : G4 on the second line  → position 2
 *   Bass   (F-clef)  : F3 on the fourth line  → position 6
 *   Alto   (C-clef)  : C4 on the middle line  → position 4
 */

import { diatonicIndex, type Pitch } from './notes';

export type ClefId = 'treble' | 'bass' | 'alto';

export interface ClefAnchor {
  /** Diatonic index of the anchor pitch. */
  referenceDiatonic: number;
  /** Staff position (in half-spaces) of the anchor pitch. */
  referenceStaffPosition: number;
}

export const STAFF_BOTTOM_LINE_POSITION = 0;
export const STAFF_MIDDLE_LINE_POSITION = 4;
export const STAFF_TOP_LINE_POSITION = 8;

export const CLEF_ANCHORS: Record<ClefId, ClefAnchor> = {
  treble: { referenceDiatonic: diatonicIndex({ letter: 'G', octave: 4, accidental: 'natural' }), referenceStaffPosition: 2 },
  bass: { referenceDiatonic: diatonicIndex({ letter: 'F', octave: 3, accidental: 'natural' }), referenceStaffPosition: 6 },
  alto: { referenceDiatonic: diatonicIndex({ letter: 'C', octave: 4, accidental: 'natural' }), referenceStaffPosition: 4 },
};

/** Staff position of a pitch in a given clef. */
export function staffPosition(pitch: Pitch, clefId: ClefId): number {
  const anchor = CLEF_ANCHORS[clefId];
  return anchor.referenceStaffPosition + (diatonicIndex(pitch) - anchor.referenceDiatonic);
}

/**
 * Ledger line positions required to support a note at `position`.
 * Lines are drawn through the note and every line between the note and the staff.
 */
export function ledgerLinePositions(position: number): number[] {
  const lines: number[] = [];
  if (position < STAFF_BOTTOM_LINE_POSITION) {
    for (let line = -2; line >= position; line -= 2) lines.push(line);
  } else if (position > STAFF_TOP_LINE_POSITION) {
    for (let line = 10; line <= position; line += 2) lines.push(line);
  }
  return lines;
}

export interface StemGeometry {
  direction: 'up' | 'down';
  /** Staff position of the stem's outer end. */
  endPosition: number;
  /** Length in half-spaces. */
  length: number;
}

/**
 * Standard engraving rule for single notes:
 *  - notes below the middle line have stems up, notes on/above it have stems down;
 *  - a stem spans 3.5 staff spaces, but always reaches at least the middle line.
 */
export function stemGeometry(position: number): StemGeometry {
  const direction: 'up' | 'down' = position < STAFF_MIDDLE_LINE_POSITION ? 'up' : 'down';
  const endPosition =
    direction === 'up'
      ? Math.max(position + 7, STAFF_MIDDLE_LINE_POSITION)
      : Math.min(position - 7, STAFF_MIDDLE_LINE_POSITION);
  return { direction, endPosition, length: Math.abs(endPosition - position) };
}

/**
 * Vertical placement helper for renderers.
 * `unit` is the height of half a staff space (distance between a line and a space).
 */
export function yForPosition(position: number, unit: number, centerY: number): number {
  return centerY - (position - STAFF_MIDDLE_LINE_POSITION) * unit;
}
