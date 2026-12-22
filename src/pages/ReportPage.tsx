import { Link, useParams } from 'react-router-dom';
import { ReportCard } from '@/components/report/ReportCard';
import { getTheme } from '@/components/themes/themes';
import { shareReportCard } from '@/services/share';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';

export function ReportPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { attempts, settings } = useApp();
  const attempt = attempts.find((entry) => entry.id === attemptId) ?? attempts[attempts.length - 1];

  usePageTitle('Report Card');

  if (!attempt) {
    return (
      <main className="page">
        <div className="container-narrow">
          <h1>Report card</h1>
          <p className="muted">Complete an assessment first and your report card will appear here.</p>
          <Link to="/clefs" className="btn btn-primary">
            Choose your clef
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container-narrow">
        <div className="no-print">
          <p className="eyebrow">Shareable report card</p>
          <h1>Progress Report Card</h1>
          <div className="pill-list" style={{ margin: 'var(--sp-3) 0 var(--sp-4)' }}>
            <span className="chip chip-accent">Demo Test</span>
            <span className="chip">Standalone practice — not a CMA academy record</span>
          </div>
          <p className="lede">
            Print this page and choose <strong>“Save as PDF”</strong> as the destination to download
            the report card, or share it directly from your device.
          </p>
          <div className="btn-row" style={{ marginBottom: 'var(--sp-5)' }}>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
            <button
              type="button"
              className="btn btn-surface"
              onClick={() => shareReportCard(attempt, getTheme(settings.themeId))}
            >
              Share Report
            </button>
            <Link to={`/progress/${attempt.id}`} className="btn btn-ghost">
              Back to Progress Snapshot
            </Link>
          </div>
        </div>

        <ReportCard attempt={attempt} />
      </div>
    </main>
  );
}
