/**
 * assessmentEngine — turns generated questions into recorded attempts.
 *
 * Every attempt is kept: retakes never overwrite earlier records.
 */

import { formatPitch, type ClefId } from '@/engines/noteEngine';
import type { GeneratedQuestion, LevelConfig } from '@/engines/questionEngine';
import { scoreAnswers } from '@/engines/scoringEngine';

export interface AnswerRecord {
  questionId: string;
  /** The note drawn on the staff, e.g. "E4". */
  displayedNote: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

/** How the assessment was accessed: standalone demo practice or (future) verified CMA mode. */
export type AssessmentMode = 'demo' | 'cma';

export interface AssessmentResult {
  /** Unique assessment ID, e.g. "CA-TRL1-20261218-K4P2". */
  id: string;
  clefId: ClefId;
  clefName: string;
  levelId: string;
  level: number;
  levelTitle: string;
  startedAt: string;
  completedAt: string;
  questionCount: number;
  score: number;
  total: number;
  correct: number;
  incorrect: number;
  percentage: number;
  remark: string;
  answers: AnswerRecord[];
  studentName?: string;
  /** Standalone assessments are always 'demo' and must carry the DEMO TEST label. */
  mode: AssessmentMode;
}

/** A stored attempt — identical shape to the result, kept for progress history. */
export type AttemptRecord = AssessmentResult;

export const CLEF_CODES: Record<ClefId, string> = {
  treble: 'TRL',
  bass: 'BSS',
  alto: 'ALT',
};

function randomSuffix(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous characters
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return suffix;
}

/** Human-readable, unique-ish assessment ID suitable for a printed report card. */
export function makeAssessmentId(clefId: ClefId, level: number, when: Date = new Date()): string {
  const year = when.getFullYear();
  const month = String(when.getMonth() + 1).padStart(2, '0');
  const day = String(when.getDate()).padStart(2, '0');
  return `CA-${CLEF_CODES[clefId]}${level}-${year}${month}${day}-${randomSuffix()}`;
}

export function buildAnswerRecord(
  question: GeneratedQuestion,
  optionIndex: number | null,
): AnswerRecord {
  const studentAnswer =
    optionIndex === null ? '—' : question.options[optionIndex] ?? '—';
  return {
    questionId: question.id,
    displayedNote: formatPitch(question.pitch),
    studentAnswer,
    correctAnswer: question.correctLabel,
    isCorrect: optionIndex === question.correctIndex,
  };
}

export interface ResultInput {
  level: LevelConfig;
  clefName: string;
  answers: AnswerRecord[];
  startedAt: Date;
  completedAt?: Date;
  studentName?: string;
  id?: string;
  mode?: AssessmentMode;
}

export function buildAssessmentResult(input: ResultInput): AssessmentResult {
  const completedAt = input.completedAt ?? new Date();
  const summary = scoreAnswers(input.answers);
  return {
    id: input.id ?? makeAssessmentId(input.level.clefId, input.level.level, completedAt),
    clefId: input.level.clefId,
    clefName: input.clefName,
    levelId: input.level.id,
    level: input.level.level,
    levelTitle: input.level.title,
    startedAt: input.startedAt.toISOString(),
    completedAt: completedAt.toISOString(),
    questionCount: input.answers.length,
    score: summary.score,
    total: summary.total,
    correct: summary.correct,
    incorrect: summary.incorrect,
    percentage: summary.percentage,
    remark: summary.remark,
    answers: input.answers,
    studentName: input.studentName?.trim() || undefined,
    mode: input.mode ?? 'demo',
  };
}
