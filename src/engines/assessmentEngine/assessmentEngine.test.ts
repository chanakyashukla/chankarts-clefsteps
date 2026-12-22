import { describe, expect, it } from 'vitest';
import { getLevel } from '@/data/levels/levels';
import { generateAssessment } from '@/engines/questionEngine';
import {
  buildAnswerRecord,
  buildAssessmentResult,
  makeAssessmentId,
} from './assessment';

describe('assessment records', () => {
  const level = getLevel('treble', 1);
  const questions = generateAssessment(level, 8888);

  it('records correct answers', () => {
    const question = questions[0];
    const record = buildAnswerRecord(question, question.correctIndex);
    expect(record.isCorrect).toBe(true);
    expect(record.studentAnswer).toBe(question.correctLabel);
    expect(record.correctAnswer).toBe(question.correctLabel);
    expect(record.displayedNote.length).toBeGreaterThan(0);
  });

  it('records incorrect answers with the correct answer kept visible', () => {
    const question = questions[0];
    const wrongIndex = (question.correctIndex + 1) % question.options.length;
    const record = buildAnswerRecord(question, wrongIndex);
    expect(record.isCorrect).toBe(false);
    expect(record.studentAnswer).toBe(question.options[wrongIndex]);
    expect(record.correctAnswer).toBe(question.correctLabel);
  });

  it('generates readable unique assessment IDs', () => {
    const id = makeAssessmentId('treble', 3, new Date('2026-12-18T10:00:00Z'));
    expect(id).toMatch(/^CA-TRL3-20261218-[A-Z2-9]{4}$/);
    const bassId = makeAssessmentId('bass', 1, new Date('2026-12-18T10:00:00Z'));
    expect(bassId).toMatch(/^CA-BSS1-20261218-[A-Z2-9]{4}$/);
  });

  it('summarises a completed assessment', () => {
    const answers = questions.map((question, index) =>
      buildAnswerRecord(question, index < 7 ? question.correctIndex : (question.correctIndex + 1) % 4),
    );
    const result = buildAssessmentResult({
      level,
      clefName: 'Treble Clef',
      answers,
      startedAt: new Date('2026-12-18T10:00:00Z'),
      completedAt: new Date('2026-12-18T10:06:00Z'),
      studentName: 'Aarav',
    });

    expect(result.total).toBe(10);
    expect(result.correct).toBe(7);
    expect(result.incorrect).toBe(3);
    expect(result.percentage).toBe(70);
    expect(result.remark).toBe('Very Good! Keep it up!');
    expect(result.clefName).toBe('Treble Clef');
    expect(result.level).toBe(1);
    expect(result.levelTitle).toBe(level.title);
    expect(result.studentName).toBe('Aarav');
    expect(result.id).toMatch(/^CA-TRL1-20261218-[A-Z2-9]{4}$/);
    expect(result.answers).toHaveLength(10);
    expect(result.completedAt).toBe('2026-12-18T10:06:00.000Z');
  });
});
