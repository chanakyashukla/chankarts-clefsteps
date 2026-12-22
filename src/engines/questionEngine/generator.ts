import { formatPitch, midiNumber, type Pitch } from '@/engines/noteEngine';
import { buildDistractors } from './distractors';
import { bandPool, levelPool } from './pool';
import { createRng, pickRandom, pickWeighted, shuffle, type Rng } from './rng';
import type { GeneratedQuestion, LevelConfig } from './types';

export interface GenerateOptions {
  /** Override the level's configured question count (kept configurable per the blueprint). */
  questionCount?: number;
  /** When true (default) questions run easiest → hardest, shuffled inside each difficulty tier. */
  progressiveOrder?: boolean;
}

function buildQuestion(
  level: LevelConfig,
  pitch: Pitch,
  index: number,
  tier: number,
  rng: Rng,
): GeneratedQuestion {
  const correctLabel = formatPitch(pitch);
  const distractors = buildDistractors(
    pitch,
    levelPool(level).map((entry) => entry.pitch),
    level.distractorProfile,
    rng,
    3,
  );
  const options = shuffle(rng, [pitch, ...distractors].map(formatPitch));
  return {
    id: `${level.id}-q${String(index + 1).padStart(2, '0')}`,
    index,
    pitch,
    correctLabel,
    options,
    correctIndex: options.indexOf(correctLabel),
    tier,
  };
}

/**
 * Build a complete assessment for a level.
 *
 * Questions are generated from the level's structured note data — never from
 * randomly moved graphics. The displayed note, the correct answer and the
 * options all derive from the same `Pitch`.
 */
export function generateAssessment(
  level: LevelConfig,
  seed?: number,
  options: GenerateOptions = {},
): GeneratedQuestion[] {
  const rng = createRng(seed);
  const questionCount = options.questionCount ?? level.questionCount;
  const usedSounds = new Set<number>();
  const questions: GeneratedQuestion[] = [];

  for (let index = 0; index < questionCount; index += 1) {
    const band = pickWeighted(rng, level.bands);
    const bandNotes = bandPool(band);
    // Avoid repeating a pitch inside one assessment whenever the pool allows it.
    const fresh = bandNotes.filter((pitch) => !usedSounds.has(midiNumber(pitch)));
    const pitch = pickRandom(rng, fresh.length > 0 ? fresh : bandNotes);
    usedSounds.add(midiNumber(pitch));
    questions.push(buildQuestion(level, pitch, index, band.tier, rng));
  }

  if (options.progressiveOrder === false) return shuffle(rng, questions);

  // Progressive difficulty: easiest tier first, randomised inside each tier.
  const byTier = new Map<number, GeneratedQuestion[]>();
  for (const question of questions) {
    const bucket = byTier.get(question.tier) ?? [];
    bucket.push(question);
    byTier.set(question.tier, bucket);
  }
  return [...byTier.entries()]
    .sort(([a], [b]) => a - b)
    .flatMap(([, bucket]) =>
      shuffle(rng, bucket).map((question, position) => ({
        ...question,
        index: position,
      })),
    )
    .map((question, index) => ({ ...question, index }));
}
