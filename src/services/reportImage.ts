/**
 * services/reportImage — renders the shareable report card as a PNG on canvas.
 *
 * The PNG is what the device's native share sheet receives. The printable HTML
 * report card (for PDF export) lives in components/report and uses the print
 * stylesheet. The colours follow the student's selected theme.
 */

import type { AttemptRecord } from '@/engines/assessmentEngine';
import { formatDate } from '@/utils/format';
import type { ThemeDefinition } from '@/components/themes/themes';

const WIDTH = 1200;
const HEIGHT = 1560;
const MARGIN = 84;

function spaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: 'left' | 'center' = 'center',
): void {
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : x;
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[index] + spacing;
  });
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  const lines: string[] = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  for (const entry of lines) {
    ctx.fillText(entry, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

export function renderReportCardPng(attempt: AttemptRecord, theme: ThemeDefinition): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas is not supported in this browser'));
      return;
    }

    const background = theme.preview.background;
    const surface = theme.preview.surface;
    const accent = theme.preview.accent;
    const text = theme.preview.text;
    const muted = `${text}99`;

    // Background + frame
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(MARGIN / 2, MARGIN / 2, WIDTH - MARGIN, HEIGHT - MARGIN);
    ctx.lineWidth = 1;
    ctx.strokeRect(MARGIN / 2 + 12, MARGIN / 2 + 12, WIDTH - MARGIN - 24, HEIGHT - MARGIN - 24);

    // Product identity — ClefSteps
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.fillStyle = text;
    ctx.font = '600 72px Georgia, "Times New Roman", serif';
    spaced(ctx, 'CLEFSTEPS', WIDTH / 2, 178, 10);

    ctx.fillStyle = accent;
    ctx.font = '600 22px -apple-system, "Segoe UI", sans-serif';
    spaced(ctx, 'SIGHT READING PRACTICE', WIDTH / 2, 222, 9);

    ctx.fillStyle = muted;
    ctx.font = '600 17px -apple-system, "Segoe UI", sans-serif';
    spaced(ctx, 'A CHANKARTS PRODUCT', WIDTH / 2, 258, 6);

    ctx.fillStyle = accent;
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText('Progress Report Card', WIDTH / 2, 316);

    // Demo / preview classification badge (aligned with the report title row)
    if (attempt.mode !== 'cma') {
      const badgeW = 210;
      const badgeX = WIDTH - MARGIN - 60 - badgeW;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(badgeX, 286, badgeW, 52, 26);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = '600 21px -apple-system, "Segoe UI", sans-serif';
      spaced(ctx, 'DEMO TEST', badgeX + badgeW / 2, 319, 6);
    }

    // Divider
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN + 60, 358);
    ctx.lineTo(WIDTH - MARGIN - 60, 358);
    ctx.stroke();

    // Identity rows
    const rows: Array<[string, string]> = [
      ['STUDENT', attempt.studentName || '—'],
      ['ASSESSMENT ID', attempt.id],
      ['DATE OF COMPLETION', formatDate(attempt.completedAt)],
      ['CLEF', attempt.clefName],
      ['LEVEL', `Level ${attempt.level} · ${attempt.levelTitle}`],
    ];
    let rowY = 420;
    for (const [label, value] of rows) {
      ctx.fillStyle = muted;
      ctx.font = '600 21px -apple-system, "Segoe UI", sans-serif';
      spaced(ctx, label, MARGIN + 60, rowY, 4, 'left');
      ctx.fillStyle = text;
      ctx.font = '400 33px -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(value, WIDTH - MARGIN - 60, rowY + 2);
      ctx.textAlign = 'center';
      rowY += 66;
    }

    // Score panel
    const panelY = rowY + 10;
    ctx.fillStyle = surface;
    const panelHeight = 330;
    ctx.beginPath();
    ctx.roundRect(MARGIN + 60, panelY, WIDTH - 2 * MARGIN - 120, panelHeight, 26);
    ctx.fill();
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '600 132px Georgia, serif';
    ctx.fillText(`${attempt.score} / ${attempt.total}`, WIDTH / 2, panelY + 150);

    ctx.fillStyle = text;
    ctx.font = '600 30px -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(
      `${attempt.percentage}%   ·   ${attempt.correct} correct   ·   ${attempt.incorrect} to practise`,
      WIDTH / 2,
      panelY + 212,
    );

    ctx.fillStyle = accent;
    ctx.font = 'italic 34px Georgia, serif';
    wrap(ctx, attempt.remark, WIDTH / 2, panelY + 272, WIDTH - 2 * MARGIN - 200, 42);

    // Closing message
    ctx.fillStyle = text;
    ctx.font = 'italic 32px Georgia, serif';
    wrap(
      ctx,
      'Learning never stops. Practise, improve and enjoy music.',
      WIDTH / 2,
      panelY + panelHeight + 110,
      WIDTH - 2 * MARGIN - 120,
      44,
    );

    // Footer
    ctx.fillStyle = accent;
    ctx.font = '600 20px -apple-system, "Segoe UI", sans-serif';
    spaced(ctx, 'READ THE NOTES · LEARN THE CLEFS · MASTER THE MUSIC', WIDTH / 2, HEIGHT - 140, 4);
    ctx.fillStyle = muted;
    ctx.font = '600 18px -apple-system, "Segoe UI", sans-serif';
    spaced(ctx, '© 2026 CHANAKYA SHUKLA', WIDTH / 2, HEIGHT - 100, 4);

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not render the report card'));
    }, 'image/png');
  });
}
