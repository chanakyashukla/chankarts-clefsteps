import { NotationStaff } from '@/components/notation/NotationStaff';
import { parsePitch, type ClefId } from '@/engines/noteEngine';
import type { AttemptRecord } from '@/engines/assessmentEngine';

interface AttemptReviewProps {
  attempt: AttemptRecord;
}

/**
 * Question-wise answer review (blueprint §9):
 * the note displayed, the student's answer, the correct answer, and the status.
 */
export function AttemptReview({ attempt }: AttemptReviewProps) {
  return (
    <div className="card">
      <h3>Answer review</h3>
      <p className="faint">Every question from this attempt — mistakes are learning material.</p>
      <div>
        {attempt.answers.map((answer, index) => (
          <div className="review-row" key={answer.questionId}>
            <div>
              <NotationStaff
                clefId={attempt.clefId as ClefId}
                pitch={parsePitch(answer.displayedNote)}
                unit={5}
                staffWidth={120}
                showClef={false}
              />
            </div>
            <div>
              <div className="faint" style={{ marginBottom: 2 }}>
                Question {index + 1} · note displayed
              </div>
              <div className="serif" style={{ fontSize: '1.25rem' }}>
                {answer.displayedNote}
              </div>
              <div className="faint">
                Your answer: <strong>{answer.studentAnswer}</strong> · Correct answer:{' '}
                <strong>{answer.correctAnswer}</strong>
              </div>
            </div>
            <div className="review-status">
              {answer.isCorrect ? (
                <span className="chip chip-success">Correct</span>
              ) : (
                <span className="chip chip-caution">Learning</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
