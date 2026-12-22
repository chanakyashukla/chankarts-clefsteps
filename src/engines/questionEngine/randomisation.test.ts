import { describe, expect, it } from 'vitest';
import { getLevel } from '@/data/levels/levels';
import { generateAssessment } from './generator';

describe('answer-option randomisation', () => {
  it('spreads the correct answer evenly across the four option positions', () => {
    const level = getLevel('treble', 1);
    const counts = [0, 0, 0, 0];
    const total = 600;
    for (let seed = 1; seed <= total; seed += 1) {
      for (const question of generateAssessment(level, seed)) {
        counts[question.correctIndex] += 1;
      }
    }
    const answered = counts.reduce((sum, count) => sum + count, 0);
    for (const count of counts) {
      const share = count / answered;
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.3);
    }
  });

  it('never places the correct answer at a fixed index across seeds', () => {
    const level = getLevel('bass', 2);
    const indexes = new Set<number>();
    for (let seed = 100; seed < 120; seed += 1) {
      for (const question of generateAssessment(level, seed)) {
        indexes.add(question.correctIndex);
      }
    }
    expect(indexes.size).toBe(4);
  });
});
