import {
  diatonicIndex,
  midiNumber,
  sameSound,
  type Pitch,
} from '@/engines/noteEngine';
import { sampleWeighted, type Rng } from './rng';
import type { DistractorProfile } from './types';

interface Candidate {
  pitch: Pitch;
  weight: number;
}

/**
 * How confusable a wrong option is with the correct answer.
 * Deliberately favours: same letter in another octave, the neighbouring
 * line/space, and notes close in pitch — the classic beginner mix-ups.
 */
export function confusability(answer: Pitch, candidate: Pitch): number {
  const semitoneDistance = Math.abs(midiNumber(candidate) - midiNumber(answer));
  const diatonicDistance = Math.abs(diatonicIndex(candidate) - diatonicIndex(answer));

  let score = 1;
  if (candidate.letter === answer.letter) score += 7;
  if (diatonicDistance === 1) score += 5;
  if (candidate.accidental === answer.accidental) score += 1.5;
  score += Math.max(0, 7 - semitoneDistance);
  return score;
}

function profileWeight(profile: DistractorProfile, answer: Pitch, candidate: Pitch): number {
  const semitoneDistance = Math.abs(midiNumber(candidate) - midiNumber(answer));
  switch (profile) {
    case 'gentle':
      return semitoneDistance <= 8 ? 1 : 0.25;
    case 'close':
      return semitoneDistance <= 5 ? 1.7 : 0.6;
    case 'challenging':
      return semitoneDistance <= 5 ? 1.9 : 0.45;
    case 'balanced':
    default:
      return 1;
  }
}

/**
 * Choose `count` wrong answers for `answer` from the level pool.
 *
 * Enharmonic rule: two spellings of the same pitch (e.g. C♯4 and D♭4) can both
 * live in a pool, but never appear together in one question's options — and a
 * spelling of the correct pitch is never offered as a "wrong" option.
 */
export function buildDistractors(
  answer: Pitch,
  pool: readonly Pitch[],
  profile: DistractorProfile,
  rng: Rng,
  count = 3,
): Pitch[] {
  const candidates: Candidate[] = [];
  for (const pitch of pool) {
    if (sameSound(pitch, answer)) continue; // never offer the same pitch under another spelling
    candidates.push({
      pitch,
      weight: Math.max(0.05, confusability(answer, pitch)) * profileWeight(profile, answer, pitch),
    });
  }
  if (candidates.length < count) {
    throw new Error(
      `Note pool is too small to build ${count} distinct options for ${answer.letter}${answer.octave}`,
    );
  }

  const picked: Pitch[] = [];
  let available = candidates;
  while (picked.length < count) {
    const [chosen] = sampleWeighted(rng, available, 1);
    picked.push(chosen.pitch);
    // Never repeat a sound between options either (C♯4 next to D♭4 would be ambiguous).
    available = available.filter((candidate) => !sameSound(candidate.pitch, chosen.pitch));
  }
  return picked;
}
