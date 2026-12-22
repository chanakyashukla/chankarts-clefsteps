/**
 * scoringEngine — scoring, performance remarks and mastery suggestions.
 *
 * This module is deliberately free of UI and storage concerns so it can be
 * reused by a future ChankArts LMS backend.
 */

export interface AnswerOutcome {
  isCorrect: boolean;
}

export interface ScoreSummary {
  score: number;
  total: number;
  correct: number;
  incorrect: number;
  percentage: number;
  remark: string;
}

export const REMARKS = {
  perfect: 'Excellent! Perfect Score!',
  veryGood: 'Very Good! Keep it up!',
  good: 'Good! Keep practising!',
  niceTry: 'Nice Try! Every attempt makes you better!',
} as const;

export function percentageFor(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

/**
 * Encouraging performance remark.
 *
 * The blueprint's table is written out of ten; the same bands are applied as
 * percentages so that levels with more than ten questions keep the same tone:
 *   100% → "Excellent! Perfect Score!"
 *   70–99% → "Very Good! Keep it up!"
 *   50–69% → "Good! Keep practising!"
 *   0–49% → "Nice Try! Every attempt makes you better!"
 */
export function performanceRemark(percentage: number): string {
  if (percentage >= 100) return REMARKS.perfect;
  if (percentage >= 70) return REMARKS.veryGood;
  if (percentage >= 50) return REMARKS.good;
  return REMARKS.niceTry;
}

export function scoreAnswers(answers: readonly AnswerOutcome[]): ScoreSummary {
  const total = answers.length;
  const correct = answers.filter((answer) => answer.isCorrect).length;
  const percentage = percentageFor(correct, total);
  return {
    score: correct,
    total,
    correct,
    incorrect: total - correct,
    percentage,
    remark: performanceRemark(percentage),
  };
}

export interface MasteryInput {
  percentage: number;
}

export interface MasteryRecommendation {
  mastered: boolean;
  message: string;
}

/**
 * Learning-first mastery suggestion: after `window` consecutive strong attempts
 * the app gently recommends moving on. It never locks anything — students may
 * always practise or repeat a level.
 */
export function masteryRecommendation(
  attempts: readonly MasteryInput[],
  masteryThreshold: number,
  window = 2,
): MasteryRecommendation {
  const recent = attempts.slice(-window);
  if (recent.length < window) {
    return {
      mastered: false,
      message: `Complete ${window - recent.length} more attempt${
        window - recent.length === 1 ? '' : 's'
      } to unlock a mastery suggestion.`,
    };
  }
  const strong = recent.every((attempt) => attempt.percentage >= masteryThreshold);
  return strong
    ? {
        mastered: true,
        message: `You have scored ${masteryThreshold}% or more in your last ${window} attempts — you are ready for the next level whenever you like.`,
      }
    : {
        mastered: false,
        message: `Keep practising: score ${masteryThreshold}% or more in ${window} attempts in a row and we will suggest the next level.`,
      };
}
