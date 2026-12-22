import { describe, expect, it } from 'vitest';
import {
  masteryRecommendation,
  percentageFor,
  performanceRemark,
  scoreAnswers,
} from './scoring';

describe('scoring', () => {
  it('computes percentages', () => {
    expect(percentageFor(10, 10)).toBe(100);
    expect(percentageFor(7, 10)).toBe(70);
    expect(percentageFor(1, 3)).toBe(33);
    expect(percentageFor(0, 0)).toBe(0);
  });

  it('maps scores to encouraging remarks (blueprint table)', () => {
    expect(performanceRemark(100)).toBe('Excellent! Perfect Score!');
    expect(performanceRemark(90)).toBe('Very Good! Keep it up!');
    expect(performanceRemark(70)).toBe('Very Good! Keep it up!');
    expect(performanceRemark(60)).toBe('Good! Keep practising!');
    expect(performanceRemark(50)).toBe('Good! Keep practising!');
    expect(performanceRemark(40)).toBe('Nice Try! Every attempt makes you better!');
    expect(performanceRemark(0)).toBe('Nice Try! Every attempt makes you better!');
  });

  it('scales the same bands to levels with more than ten questions', () => {
    // 12-question level: 9/12 = 75% → the 7–9/10 tone.
    expect(scoreAnswers(Array(9).fill({ isCorrect: true }).concat(Array(3).fill({ isCorrect: false })))
      .remark).toBe('Very Good! Keep it up!');
  });

  it('summarises answer lists', () => {
    const summary = scoreAnswers([
      { isCorrect: true },
      { isCorrect: true },
      { isCorrect: false },
      { isCorrect: true },
    ]);
    expect(summary).toMatchObject({ score: 3, total: 4, correct: 3, incorrect: 1, percentage: 75 });
    expect(summary.remark).toBe('Very Good! Keep it up!');
  });

  it('never uses failure language', () => {
    for (const percentage of [0, 20, 45, 55, 75, 100]) {
      const remark = performanceRemark(percentage).toLowerCase();
      for (const banned of ['fail', 'poor', 'bad', 'unsuccess']) {
        expect(remark).not.toContain(banned);
      }
    }
  });
});

describe('mastery recommendation', () => {
  it('waits until enough attempts exist', () => {
    const result = masteryRecommendation([{ percentage: 100 }], 80);
    expect(result.mastered).toBe(false);
  });

  it('suggests moving on after consecutive strong attempts', () => {
    const result = masteryRecommendation([{ percentage: 90 }, { percentage: 85 }], 80);
    expect(result.mastered).toBe(true);
  });

  it('keeps encouraging practice after a weak attempt', () => {
    const result = masteryRecommendation([{ percentage: 95 }, { percentage: 60 }], 80);
    expect(result.mastered).toBe(false);
    expect(result.message).toContain('80%');
  });

  it('only looks at the most recent attempts', () => {
    const result = masteryRecommendation(
      [{ percentage: 40 }, { percentage: 40 }, { percentage: 95 }, { percentage: 95 }],
      80,
    );
    expect(result.mastered).toBe(true);
  });
});
