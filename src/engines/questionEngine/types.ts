import type { Accidental, ClefId, Letter, Pitch } from '@/engines/noteEngine';

/**
 * How similar the wrong options should be to the correct answer.
 *  - gentle      : Level 1 — nearby notes only, very distinguishable.
 *  - balanced    : default mix.
 *  - close       : tightly confusable options (same letter, other octave; neighbouring lines).
 *  - challenging : tight options across accidentals and registers.
 */
export type DistractorProfile = 'gentle' | 'balanced' | 'close' | 'challenging';

/**
 * A weighted slice of the curriculum's note pool.
 * `tier` drives progressive difficulty inside a level:
 *   1 = core range, 2 = wider range, 3 = extended / ledger-line range.
 */
export interface NoteBand {
  min: string;
  max: string;
  accidentals: Accidental[];
  /** Letters allowed to carry a sharp in this band (default: C, D, F, G, A). */
  sharpableLetters?: Letter[];
  /** Letters allowed to carry a flat in this band (default: B, E, A, D, G). */
  flatableLetters?: Letter[];
  weight: number;
  tier: number;
}

/** One complete level definition. All curriculum content lives in data, never in components. */
export interface LevelConfig {
  id: string;
  clefId: ClefId;
  level: number;
  title: string;
  objective: string;
  learningPoints: string[];
  teachingTip: string;
  /** Configurable question count (the blueprint default is 10; advanced levels may use more). */
  questionCount: number;
  bands: NoteBand[];
  distractorProfile: DistractorProfile;
  /** Percentage at which the app suggests moving on (mastery recommendation). */
  masteryThreshold: number;
}

/** A single generated question. The pitch drives the notation, the answer and the options. */
export interface GeneratedQuestion {
  id: string;
  index: number;
  /** The note drawn on the staff — the single source of truth for this question. */
  pitch: Pitch;
  /** Display label of the correct answer, e.g. "C♯4". */
  correctLabel: string;
  /** Four shuffled labels; exactly one matches `correctLabel`. */
  options: string[];
  correctIndex: number;
  tier: number;
}
