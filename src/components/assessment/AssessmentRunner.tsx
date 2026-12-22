/**
 * AssessmentRunner — the question flow for one level.
 *
 * Learning-first rules enforced here:
 *  - the correct answer is never revealed before the student responds;
 *  - feedback is immediate, kind and explanatory;
 *  - there is no timer and no penalty — students may always continue;
 *  - the complete attempt is recorded when the last question is answered.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { NotationStaff } from '@/components/notation/NotationStaff';
import {
  buildAnswerRecord,
  buildAssessmentResult,
  type AnswerRecord,
  type AssessmentResult,
} from '@/engines/assessmentEngine';
import { formatPitch } from '@/engines/noteEngine';
import { generateAssessment, type GeneratedQuestion, type LevelConfig } from '@/engines/questionEngine';
import { useApp } from '@/state/AppContext';
import { explainNote } from '@/utils/musicDescription';
import type { ClefDefinition } from '@/data/clefs/clefs';

const PRAISE = ["Excellent!", "That's right!", 'Well done!', "You've got it!", 'Brilliant!'];

const ENCOURAGEMENT = [
  'Keep practising — you are improving!',
  'Nice effort — this one will stick soon.',
  'Every attempt makes your reading stronger.',
  'Good focus — let us keep going.',
];

interface AssessmentRunnerProps {
  level: LevelConfig;
  clef: ClefDefinition;
  onCompleted: (result: AssessmentResult) => void;
  onExit: () => void;
}

export function AssessmentRunner({ level, clef, onCompleted, onExit }: AssessmentRunnerProps) {
  const { settings } = useApp();
  const [session] = useState(() => ({
    questions: generateAssessment(level),
    startedAt: new Date(),
  }));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [showTip, setShowTip] = useState(false);

  const question: GeneratedQuestion = session.questions[index];
  const answered = selected !== null;
  const isLast = index === session.questions.length - 1;

  const praise = useMemo(
    () => PRAISE[(question.index + session.questions.length) % PRAISE.length],
    [question.index, session.questions.length],
  );
  const encouragement = useMemo(
    () => ENCOURAGEMENT[question.index % ENCOURAGEMENT.length],
    [question.index],
  );

  const select = useCallback(
    (optionIndex: number) => {
      if (answered) return;
      setSelected(optionIndex);
      setAnswers((current) => [...current, buildAnswerRecord(question, optionIndex)]);
    },
    [answered, question],
  );

  const next = useCallback(() => {
    if (!answered) return;
    if (isLast) {
      onCompleted(
        buildAssessmentResult({
          level,
          clefName: clef.name,
          answers,
          startedAt: session.startedAt,
          studentName: settings.studentName || undefined,
        }),
      );
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
    setShowTip(false);
  }, [answers, answered, clef.name, isLast, level, onCompleted, session.startedAt, settings.studentName]);

  // Keyboard: 1–4 to answer, Enter / Space to continue.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(event.key)) {
        select(Number(event.key) - 1);
      } else if (answered && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, next, select]);

  const correct = selected === question.correctIndex;

  return (
    <section aria-label={`Level ${level.level} assessment`}>
      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--sp-4)',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              {clef.name} · Level {level.level}
            </p>
            <h2 style={{ marginBottom: 0 }}>{level.title}</h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="faint">Question</div>
            <div className="serif" style={{ fontSize: '1.5rem' }}>
              {index + 1} <span className="faint">/ {session.questions.length}</span>
            </div>
          </div>
        </div>

        <div className="progress-track" style={{ marginTop: 'var(--sp-4)' }}>
          <div
            className="progress-fill"
            style={{ width: `${((index + (answered ? 1 : 0)) / session.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="card notation-frame notation-frame-lg" style={{ marginBottom: 'var(--sp-5)' }}>
        <NotationStaff
          clefId={level.clefId}
          pitch={question.pitch}
          unit={13}
          staffWidth={330}
          maxScale={2.6}
          label="A musical note on the staff — identify it from the options below"
        />
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--sp-3)',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--sp-4)',
        }}
      >
        <h3 style={{ margin: 0 }}>Which note is this?</h3>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          aria-expanded={showTip}
          onClick={() => setShowTip((value) => !value)}
        >
          {showTip ? 'Hide hint' : 'Need a hint?'}
        </button>
      </div>

      {showTip && (
        <p className="card" style={{ marginBottom: 'var(--sp-4)', color: 'var(--text-muted)' }}>
          <span className="mark-gold">Hint —</span> {level.teachingTip}
        </p>
      )}

      <div className="options-grid" role="group" aria-label="Answer options">
        {question.options.map((option, optionIndex) => {
          const state =
            selected === null
              ? ''
              : optionIndex === question.correctIndex
                ? 'is-revealed'
                : optionIndex === selected
                  ? 'is-wrong'
                  : '';
          return (
            <button
              key={option}
              type="button"
              className={`option-btn ${state}`.trim()}
              disabled={answered}
              aria-pressed={selected === optionIndex}
              onClick={() => select(optionIndex)}
            >
              <span>{option}</span>
              <span className="option-key">{optionIndex + 1}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" style={{ marginTop: 'var(--sp-5)' }}>
        {answered && (
          <div className={`feedback ${correct ? 'feedback-correct' : 'feedback-incorrect'}`}>
            <p className="feedback-title">{correct ? praise : 'Nice try! Not quite — let us learn this one.'}</p>
            <p style={{ marginBottom: 'var(--sp-2)' }}>
              {correct
                ? `The note is ${formatPitch(question.pitch)}.`
                : `The correct answer is ${formatPitch(question.pitch)}.`}{' '}
              {explainNote(question.pitch, level.clefId)}
            </p>
            <p className="faint" style={{ marginBottom: 0 }}>
              {correct ? praise : encouragement}
            </p>
          </div>
        )}
      </div>

      <div className="btn-row" style={{ marginTop: 'var(--sp-5)' }}>
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          Leave assessment
        </button>
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          disabled={!answered}
          onClick={next}
        >
          {isLast ? 'See my Progress Snapshot' : 'Next question'}
        </button>
      </div>
    </section>
  );
}
