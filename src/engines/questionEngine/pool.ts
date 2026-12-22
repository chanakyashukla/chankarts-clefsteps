import {
  midiNumber,
  notesBetween,
  type Pitch,
} from '@/engines/noteEngine';
import type { LevelConfig, NoteBand } from './types';

/** All spelled pitches a band contributes, low → high. */
export function bandPool(band: NoteBand): Pitch[] {
  return notesBetween(band.min, band.max, band.accidentals, {
    sharpableLetters: band.sharpableLetters,
    flatableLetters: band.flatableLetters,
  });
}

export interface PoolEntry {
  pitch: Pitch;
  /** Lowest tier the pitch appears in (1 = core, 3 = extended). */
  tier: number;
}

/** The level's full note pool, deduplicated by spelling, with progressive tier tags. */
export function levelPool(level: LevelConfig): PoolEntry[] {
  const byKey = new Map<string, PoolEntry>();
  for (const band of level.bands) {
    for (const pitch of bandPool(band)) {
      const key = `${pitch.letter}${pitch.accidental}${pitch.octave}`;
      const existing = byKey.get(key);
      if (!existing || band.tier < existing.tier) {
        byKey.set(key, { pitch, tier: band.tier });
      }
    }
  }
  return [...byKey.values()].sort((a, b) => midiNumber(a.pitch) - midiNumber(b.pitch));
}

/** Distinct sounding pitches in the pool (guards against tiny pools). */
export function distinctSounds(entries: PoolEntry[]): number {
  return new Set(entries.map((entry) => midiNumber(entry.pitch))).size;
}
