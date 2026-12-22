import { describe, expect, it } from 'vitest';
import { formatPitch, formatPitchAscii, midiNumber, parsePitch, sameSound } from '@/engines/noteEngine';
import { ALL_LEVELS, getLevel, getLevels } from '@/data/levels/levels';
import {
  bandPool,
  buildDistractors,
  createRng,
  generateAssessment,
  levelPool,
  type GeneratedQuestion,
  type LevelConfig,
} from './index';

function assertValidQuestion(question: GeneratedQuestion, level: LevelConfig) {
  // Exactly four options, one of them correct.
  expect(question.options).toHaveLength(4);
  expect(new Set(question.options).size).toBe(4);
  expect(question.options[question.correctIndex]).toBe(question.correctLabel);
  expect(question.options.filter((option) => option === question.correctLabel)).toHaveLength(1);

  // No two options may sound the same (C♯4 and D♭4 together would be ambiguous).
  const pitches = question.options.map(parsePitch);
  for (let i = 0; i < pitches.length; i += 1) {
    for (let j = i + 1; j < pitches.length; j += 1) {
      expect(sameSound(pitches[i], pitches[j])).toBe(false);
    }
  }

  // The displayed note drives both the answer and the options.
  expect(question.correctLabel).toBe(formatPitch(question.pitch));

  // Every option must come from the level's own note pool.
  const poolSounds = new Set(levelPool(level).map((entry) => midiNumber(entry.pitch)));
  for (const option of question.options) {
    expect(poolSounds.has(midiNumber(parsePitch(option)))).toBe(true);
  }
}

describe('question generation', () => {
  it('is deterministic for a given seed', () => {
    const level = getLevel('treble', 1);
    const first = generateAssessment(level, 12345);
    const second = generateAssessment(level, 12345);
    expect(first).toEqual(second);
  });

  it('produces the configured number of valid questions', () => {
    const level = getLevel('treble', 2);
    const questions = generateAssessment(level, 777);
    expect(questions).toHaveLength(level.questionCount);
    questions.forEach((question) => assertValidQuestion(question, level));
  });

  it('honours a question-count override (configurable assessment length)', () => {
    const level = getLevel('treble', 5);
    const questions = generateAssessment(level, 42, { questionCount: 20 });
    expect(questions).toHaveLength(20);
  });

  it('draws every question from the level note pool', () => {
    const level = getLevel('bass', 3);
    const pool = new Set(levelPool(level).map((entry) => formatPitchAscii(entry.pitch)));
    for (const question of generateAssessment(level, 999)) {
      expect(pool.has(formatPitchAscii(question.pitch))).toBe(true);
    }
  });

  it('orders questions progressively by difficulty tier', () => {
    const level = getLevel('alto', 5);
    const questions = generateAssessment(level, 2024);
    const tiers = questions.map((question) => question.tier);
    expect([...tiers].sort((a, b) => a - b)).toEqual(tiers);
  });

  it('can randomise the whole sequence when progressive ordering is off', () => {
    const level = getLevel('alto', 5);
    const questions = generateAssessment(level, 2024, { progressiveOrder: false });
    expect(questions).toHaveLength(level.questionCount);
  });

  it('randomises answer-option positions across seeds', () => {
    const level = getLevel('treble', 1);
    const orders = new Set<string>();
    for (let seed = 1; seed <= 12; seed += 1) {
      for (const question of generateAssessment(level, seed)) {
        orders.add(question.options.join('|'));
      }
    }
    expect(orders.size).toBeGreaterThan(5);
  });

  it('avoids repeating a pitch until the pool is exhausted', () => {
    const level = getLevel('treble', 1); // pool of 8 notes, 10 questions
    const questions = generateAssessment(level, 5);
    const sounds = new Set(questions.map((question) => formatPitchAscii(question.pitch)));
    // All eight pool notes are used; only the two unavoidable repeats duplicate a pitch.
    expect(sounds.size).toBe(8);
  });

  it('generates valid assessments for all fifteen levels, over several seeds', () => {
    for (const level of ALL_LEVELS) {
      for (const seed of [1, 2, 3, 4, 5]) {
        const questions = generateAssessment(level, seed);
        expect(questions).toHaveLength(level.questionCount);
        questions.forEach((question) => assertValidQuestion(question, level));
      }
    }
  });
});

describe('note pools', () => {
  it('covers exactly the configured range and accidentals', () => {
    const level = getLevel('treble', 1);
    expect(bandPool(level.bands[0]).map(formatPitchAscii)).toEqual([
      'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5',
    ]);
  });

  it('includes sharps only for permitted letters', () => {
    const level = getLevel('treble', 2);
    const labels = bandPool(level.bands[0]).map(formatPitchAscii);
    expect(labels).toContain('C#4');
    expect(labels).toContain('F#4');
    expect(labels).not.toContain('E#4'); // spelled F in this curriculum
    expect(labels).not.toContain('B#4'); // spelled C5 in this curriculum
  });

  it('includes flats only for permitted letters', () => {
    const level = getLevel('treble', 5);
    const labels = bandPool(level.bands[0]).map(formatPitchAscii);
    expect(labels).toContain('Bb4');
    expect(labels).toContain('Eb4');
    expect(labels).not.toContain('Fb4'); // spelled E in this curriculum
    expect(labels).not.toContain('Cb4'); // spelled B3 in this curriculum
  });

  it('tags the tier of every pool entry as the lowest tier it appears in', () => {
    const level = getLevel('treble', 3);
    const entry = levelPool(level).find((item) => formatPitchAscii(item.pitch) === 'C5');
    expect(entry?.tier).toBe(1);
  });
});

describe('distractors', () => {
  const level = getLevel('treble', 4);

  it('never include the same sound as the answer', () => {
    const pool = levelPool(level).map((entry) => entry.pitch);
    const answer = parsePitch('C#4');
    for (const seed of [1, 2, 3]) {
      for (const distractor of buildDistractors(answer, pool, 'close', createRng(seed))) {
        expect(sameSound(distractor, answer)).toBe(false);
      }
    }
  });

  it('prefer confusable neighbours (same letter or neighbouring position)', () => {
    const pool = levelPool(level).map((entry) => entry.pitch);
    const answer = parsePitch('G4');
    const distractors = buildDistractors(answer, pool, 'close', createRng(11));
    const labels = distractors.map(formatPitchAscii);
    // At least one classic mix-up: same letter in another octave, or a step away.
    const hasClassicMixup = distractors.some(
      (distractor) =>
        distractor.letter === answer.letter ||
        Math.abs(midiNumber(distractor) - midiNumber(answer)) <= 3,
    );
    expect(hasClassicMixup).toBe(true);
    expect(new Set(labels).size).toBe(3);
  });

  it('are unique across options', () => {
    const pool = levelPool(level).map((entry) => entry.pitch);
    for (let seed = 1; seed <= 20; seed += 1) {
      const distractors = buildDistractors(parsePitch('C5'), pool, 'balanced', createRng(seed));
      expect(new Set(distractors.map(formatPitchAscii)).size).toBe(3);
    }
  });
});

describe('curriculum configuration', () => {
  it('gives every level at least four distinct sounds to build options from', () => {
    for (const level of ALL_LEVELS) {
      const sounds = new Set(levelPool(level).map((entry) => midiNumber(entry.pitch)));
      expect(sounds.size).toBeGreaterThanOrEqual(4);
    }
  });

  it('keeps five levels per clef journey', () => {
    for (const clef of ['treble', 'bass', 'alto'] as const) {
      expect(getLevels(clef).map((level) => level.level)).toEqual([1, 2, 3, 4, 5]);
    }
  });

  it('keeps every band weight positive', () => {
    for (const level of ALL_LEVELS) {
      for (const band of level.bands) {
        expect(band.weight).toBeGreaterThan(0);
      }
    }
  });
});
