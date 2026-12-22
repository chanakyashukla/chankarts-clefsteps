/** Human descriptions of notes and staff positions (used in feedback and accessibility). */

import { formatPitch, staffPosition, type ClefId, type Pitch } from '@/engines/noteEngine';

export const CLEF_NAMES: Record<ClefId, string> = {
  treble: 'treble clef',
  bass: 'bass clef',
  alto: 'alto clef',
};

const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth'];

function ordinal(n: number): string {
  return ORDINALS[n] ?? `${n}th`;
}

/** e.g. "on the second line of the staff", "on the first ledger line below the staff". */
export function describePosition(position: number): string {
  if (position === 0) return 'on the bottom line of the staff';
  if (position === 8) return 'on the top line of the staff';
  if (position > 0 && position < 8) {
    return position % 2 === 0
      ? `on line ${(position + 2) / 2} of the staff`
      : `in space ${(position + 1) / 2} of the staff`;
  }
  if (position < 0) {
    const lines = Math.floor(-position / 2);
    return position % 2 === 0
      ? `on the ${ordinal(lines)} ledger line below the staff`
      : lines === 0
        ? 'just below the staff'
        : `below the ${ordinal(lines)} ledger line under the staff`;
  }
  const lines = Math.floor((position - 8) / 2);
  return position % 2 === 0
    ? `on the ${ordinal(lines)} ledger line above the staff`
    : lines === 0
      ? 'just above the staff'
      : `above the ${ordinal(lines)} ledger line over the staff`;
}

export function describeNote(pitch: Pitch, clefId: ClefId): string {
  return `${CLEF_NAMES[clefId]}, note ${formatPitch(pitch)} ${describePosition(
    staffPosition(pitch, clefId),
  )}`;
}

/** Short learning line shown after an answer. */
export function explainNote(pitch: Pitch, clefId: ClefId): string {
  const name = formatPitch(pitch);
  const position = describePosition(staffPosition(pitch, clefId));

  if (pitch.accidental === 'sharp') {
    return `The sharp (♯) raises the note by one semitone — ${name} keeps the same staff position as ${pitch.letter}${pitch.octave}, ${position}.`;
  }
  if (pitch.accidental === 'flat') {
    return `The flat (♭) lowers the note by one semitone — ${name} keeps the same staff position as ${pitch.letter}${pitch.octave}, ${position}.`;
  }
  if (pitch.letter === 'C' && pitch.octave === 4) {
    return `This is Middle C — C4 sits ${position} in the ${CLEF_NAMES[clefId]}.`;
  }
  return `${name} sits ${position} in the ${CLEF_NAMES[clefId]}.`;
}
