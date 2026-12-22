/**
 * ReportCard — the shareable, printable progress report.
 * Branded as ClefSteps (a ChankArts product); the ChankArts Digital Labs logo
 * is reserved for the welcome screen and does not appear here.
 */

import { ClefStepsMark } from '@/components/common/ClefStepsMark';
import type { AttemptRecord } from '@/engines/assessmentEngine';
import { formatDate } from '@/utils/format';

export function ReportCard({ attempt }: { attempt: AttemptRecord }) {
  return (
    <article className="report-card">
      <header className="report-header">
        <ClefStepsMark size={58} badgeFill="#9a6b1d" glyphFill="#fffdf8" title="ClefSteps" />
        <div>
          <div className="report-product">ClefSteps</div>
          <div className="report-category">Sight Reading Practice</div>
          <div className="report-attribution">A ChankArts product</div>
        </div>
      </header>

      <div className="report-heading">
        <h1 className="report-title">Progress Report Card</h1>
        {attempt.mode !== 'cma' && <span className="report-demo">Demo Test</span>}
      </div>

      <dl className="report-meta">
        <div>
          <dt>Student</dt>
          <dd>{attempt.studentName || '—'}</dd>
        </div>
        <div>
          <dt>Assessment ID</dt>
          <dd>{attempt.id}</dd>
        </div>
        <div>
          <dt>Date of completion</dt>
          <dd>{formatDate(attempt.completedAt)}</dd>
        </div>
        <div>
          <dt>Clef</dt>
          <dd>{attempt.clefName}</dd>
        </div>
        <div>
          <dt>Level</dt>
          <dd>
            Level {attempt.level} · {attempt.levelTitle}
          </dd>
        </div>
      </dl>

      <div className="report-score">
        <div className="report-score-main">
          {attempt.score} <span>/ {attempt.total}</span>
        </div>
        <div className="report-score-stats">
          <div>
            <strong>{attempt.correct}</strong> correct answers
          </div>
          <div>
            <strong>{attempt.incorrect}</strong> answers to practise
          </div>
          <div>
            <strong>{attempt.percentage}%</strong> score
          </div>
        </div>
        <p className="report-remark">{attempt.remark}</p>
      </div>

      <section className="report-review">
        <h2>Review Answers</h2>
        <p className="report-review-note">
          Every question from this assessment — mistakes are learning material.
        </p>
        <table className="report-review-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Note displayed</th>
              <th>Your answer</th>
              <th>Correct answer</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {attempt.answers.map((answer, index) => (
              <tr key={answer.questionId}>
                <td>{index + 1}</td>
                <td className="report-note-cell">{answer.displayedNote}</td>
                <td>{answer.studentAnswer}</td>
                <td className="report-note-cell">{answer.correctAnswer}</td>
                <td>
                  <span className={answer.isCorrect ? 'report-status-correct' : 'report-status-practise'}>
                    {answer.isCorrect ? 'Correct' : 'Keep practising'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="report-closing">Learning never stops. Practise, improve and enjoy music.</p>

      <footer className="report-footer">
        <span>Read the notes. Learn the clefs. Master the music.</span>
        <span>© 2026 Chanakya Shukla</span>
        <span>
          Assessment {attempt.id} · {formatDate(attempt.completedAt)}
        </span>
      </footer>
    </article>
  );
}
