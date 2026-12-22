/**
 * Pure selectors over stored attempt history.
 * No React, no storage — reusable by a future LMS backend.
 */

import type { AttemptRecord } from '@/engines/assessmentEngine';
import { masteryRecommendation, type MasteryRecommendation } from '@/engines/scoringEngine';
import type { ClefId } from '@/engines/noteEngine';
import type { LevelConfig } from '@/engines/questionEngine';

export interface LevelSummary {
  attempts: number;
  bestScore: number | null;
  bestTotal: number | null;
  bestPercentage: number | null;
  latestPercentage: number | null;
  /** Percentage-point change from first to most recent attempt (null when < 2). */
  improvement: number | null;
  lastAttemptedAt: string | null;
}

export function attemptsForLevel(
  attempts: readonly AttemptRecord[],
  clefId: ClefId,
  level: number,
): AttemptRecord[] {
  return attempts
    .filter((attempt) => attempt.clefId === clefId && attempt.level === level)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt));
}

export function levelSummary(
  attempts: readonly AttemptRecord[],
  clefId: ClefId,
  level: number,
): LevelSummary {
  const history = attemptsForLevel(attempts, clefId, level);
  if (history.length === 0) {
    return {
      attempts: 0,
      bestScore: null,
      bestTotal: null,
      bestPercentage: null,
      latestPercentage: null,
      improvement: null,
      lastAttemptedAt: null,
    };
  }
  const best = history.reduce((top, attempt) =>
    attempt.percentage > top.percentage ? attempt : top,
  );
  const latest = history[history.length - 1];
  return {
    attempts: history.length,
    bestScore: best.score,
    bestTotal: best.total,
    bestPercentage: best.percentage,
    latestPercentage: latest.percentage,
    improvement:
      history.length >= 2 ? latest.percentage - history[0].percentage : null,
    lastAttemptedAt: latest.completedAt,
  };
}

export interface ClefSummary {
  levelsPractised: number;
  totalAttempts: number;
  averagePercentage: number | null;
  bestPercentage: number | null;
}

export function clefSummary(
  attempts: readonly AttemptRecord[],
  clefId: ClefId,
  levelCount = 5,
): ClefSummary {
  const history = attempts.filter((attempt) => attempt.clefId === clefId);
  const practised = new Set(history.map((attempt) => attempt.level));
  return {
    levelsPractised: Math.min(practised.size, levelCount),
    totalAttempts: history.length,
    averagePercentage:
      history.length > 0
        ? Math.round(history.reduce((sum, attempt) => sum + attempt.percentage, 0) / history.length)
        : null,
    bestPercentage:
      history.length > 0 ? Math.max(...history.map((attempt) => attempt.percentage)) : null,
  };
}

/** The level the student is most likely to want next: first unpractised, else weakest. */
export function recommendedLevel(
  attempts: readonly AttemptRecord[],
  clefId: ClefId,
  levels: readonly LevelConfig[],
): LevelConfig {
  const unpractised = levels.find((level) => attemptsForLevel(attempts, clefId, level.level).length === 0);
  if (unpractised) return unpractised;

  return levels.reduce((weakest, level) => {
    const current = levelSummary(attempts, clefId, level.level);
    const best = levelSummary(attempts, clefId, weakest.level);
    return (current.bestPercentage ?? 0) < (best.bestPercentage ?? 0) ? level : weakest;
  }, levels[0]);
}

export function masteryFor(
  attempts: readonly AttemptRecord[],
  clefId: ClefId,
  level: LevelConfig,
): MasteryRecommendation {
  const history = attemptsForLevel(attempts, clefId, level.level);
  return masteryRecommendation(
    history.map((attempt) => ({ percentage: attempt.percentage })),
    level.masteryThreshold,
  );
}
