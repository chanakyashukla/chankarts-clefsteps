/**
 * services/share — native sharing with graceful fallbacks.
 *
 * 1. If the device supports sharing files, share the report card PNG.
 * 2. Otherwise share a text summary via the Web Share API.
 * 3. Otherwise download the PNG (the printable report card stays available
 *    for "Download Report Card → Save as PDF" through the browser's print dialog).
 */

import type { AttemptRecord } from '@/engines/assessmentEngine';
import { formatDate } from '@/utils/format';
import type { ThemeDefinition } from '@/components/themes/themes';
import { renderReportCardPng } from './reportImage';

export type ShareOutcome = 'shared' | 'shared-text' | 'downloaded';

export function reportFileName(attempt: AttemptRecord): string {
  const name = (attempt.studentName || 'student').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return `clefsteps-report-card-${name}-${attempt.id}.png`;
}

export function reportSummaryText(attempt: AttemptRecord): string {
  return [
    'ClefSteps — Sight Reading Practice',
    ...(attempt.mode !== 'cma' ? ['DEMO TEST — practice assessment (not a CMA academy record)'] : []),
    `Student: ${attempt.studentName || '—'}`,
    `Assessment: ${attempt.id}`,
    `Date: ${formatDate(attempt.completedAt)}`,
    `Clef: ${attempt.clefName} · Level ${attempt.level} (${attempt.levelTitle})`,
    `Score: ${attempt.score}/${attempt.total} (${attempt.percentage}%)`,
    attempt.remark,
    'Learning never stops. Practise, improve and enjoy music.',
    '© 2026 Chanakya Shukla',
  ].join('\n');
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoke after the browser has had a chance to start the download.
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareReportCard(
  attempt: AttemptRecord,
  theme: ThemeDefinition,
): Promise<ShareOutcome> {
  const text = reportSummaryText(attempt);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    let file: File | null = null;
    try {
      const blob = await renderReportCardPng(attempt, theme);
      file = new File([blob], reportFileName(attempt), { type: 'image/png' });
    } catch {
      file = null;
    }

    if (file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'ClefSteps Report Card', text });
        return 'shared';
      } catch (error) {
        if ((error as DOMException)?.name === 'AbortError') throw error; // student cancelled
        // fall through to text sharing / download
      }
    }

    try {
      await navigator.share({ title: 'ClefSteps Report Card', text });
      return 'shared-text';
    } catch (error) {
      if ((error as DOMException)?.name === 'AbortError') throw error;
    }
  }

  // Fallback: download the PNG report card.
  const blob = await renderReportCardPng(attempt, theme);
  downloadBlob(blob, reportFileName(attempt));
  return 'downloaded';
}
