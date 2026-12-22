/**
 * NotationStaff — SVG musical notation.
 *
 * Every element is positioned mathematically from the note engine:
 * the notehead, stem, ledger lines and accidental all derive from the same
 * `Pitch`, and the clef glyph is calibrated to the anchor pitch of its clef
 * (G4 on line 2 / F3 on line 4 / C4 on the middle line).
 */

import { useMemo } from 'react';
import {
  ledgerLinePositions,
  staffPosition,
  stemGeometry,
  type ClefId,
  type Pitch,
} from '@/engines/noteEngine';
import { CLEF_GLYPHS } from './glyphPaths';
import {
  FLAT_BOWL_PATH,
  FLAT_EXTENT,
  FLAT_STEM_PATH,
  SHARP_EXTENT,
  SHARP_PATH,
} from './accidentals';
import { describeNote } from '@/utils/musicDescription';

export type NoteTone = 'default' | 'correct' | 'incorrect';

export interface NotationStaffProps {
  clefId: ClefId;
  pitch: Pitch;
  /** Height of half a staff space in SVG units (a staff space = 2 units). */
  unit?: number;
  /** Width of the staff lines in SVG units. */
  staffWidth?: number;
  showClef?: boolean;
  className?: string;
  /** Accessible description; generated automatically when omitted. */
  label?: string;
  /** Colour emphasis used in answer reviews. */
  noteTone?: NoteTone;
  /**
   * How far the SVG may upscale beyond its natural size (1 = never enlarge).
   * Keeps thumbnails crisp while letting question screens grow large.
   */
  maxScale?: number;
}

const STAFF_LINE_THICKNESS = 0.2; // in half-space units (0.1 staff space)
const NOTEHEAD_RX = 1.05;
const NOTEHEAD_RY = 0.72;
const NOTEHEAD_TILT = -20; // degrees
const STEM_WIDTH = 0.24;

export function NotationStaff({
  clefId,
  pitch,
  unit = 10,
  staffWidth = 250,
  showClef = true,
  className,
  label,
  noteTone = 'default',
  maxScale = 1.4,
}: NotationStaffProps) {
  const geometry = useMemo(() => {
    const u = unit;
    const yOf = (position: number) => -(position - 4) * u;

    // --- clef glyph placement ---------------------------------------------
    const glyph = CLEF_GLYPHS[clefId];
    const scale = (2 * u) / glyph.unitsPerSpace;
    const glyphWidth = (glyph.maxX - glyph.minX) * scale;
    const glyphCx = 0.7 * u + glyphWidth / 2;
    const glyphTx = glyphCx - scale * ((glyph.minX + glyph.maxX) / 2);
    const glyphTy = yOf(glyph.anchorPos) - scale * glyph.anchorY;
    const glyphTop = glyphTy + scale * glyph.minY;
    const glyphBottom = glyphTy + scale * glyph.maxY;

    // --- note placement ---------------------------------------------------
    const position = staffPosition(pitch, clefId);
    const noteX = showClef ? glyphCx + glyphWidth / 2 + 3.9 * u : staffWidth / 2;
    const noteY = yOf(position);
    const stem = stemGeometry(position);
    const stemEndY = yOf(stem.endPosition);

    // --- ledger lines -----------------------------------------------------
    const ledgers = ledgerLinePositions(position).map((line) => ({
      y: yOf(line),
    }));

    // --- accidental -------------------------------------------------------
    const hasAccidental = pitch.accidental !== 'natural';
    const accidentalExtent =
      pitch.accidental === 'flat'
        ? { above: FLAT_EXTENT.above, below: FLAT_EXTENT.below }
        : { above: SHARP_EXTENT, below: SHARP_EXTENT };
    const accidentalX = noteX - 2.55 * u;

    // --- vertical extents for the viewBox ---------------------------------
    let minY = Math.min(-4 * u - 0.7 * u, noteY - NOTEHEAD_RY * u);
    let maxY = Math.max(4 * u + 0.7 * u, noteY + NOTEHEAD_RY * u);
    if (showClef) {
      minY = Math.min(minY, glyphTop);
      maxY = Math.max(maxY, glyphBottom);
    }
    minY = Math.min(minY, stemEndY, ...ledgers.map((ledger) => ledger.y - 0.4 * u));
    maxY = Math.max(maxY, stemEndY, ...ledgers.map((ledger) => ledger.y + 0.4 * u));
    if (hasAccidental) {
      minY = Math.min(minY, noteY - accidentalExtent.above * u);
      maxY = Math.max(maxY, noteY + accidentalExtent.below * u);
    }

    const pad = 0.9 * u;
    const viewBoxWidth = staffWidth + 2 * pad;
    return {
      u,
      yOf,
      glyph,
      scale,
      glyphTx,
      glyphTy,
      noteX,
      noteY,
      position,
      stem,
      stemEndY,
      ledgers,
      hasAccidental,
      accidentalX,
      viewBoxWidth,
      viewBox: `${-pad} ${minY - pad} ${viewBoxWidth} ${maxY - minY + 2 * pad}`,
    };
  }, [clefId, pitch, showClef, staffWidth, unit]);

  const {
    u,
    glyph,
    scale,
    glyphTx,
    glyphTy,
    noteX,
    noteY,
    stem,
    stemEndY,
    ledgers,
    hasAccidental,
    accidentalX,
    viewBoxWidth,
    viewBox,
  } = geometry;

  const stemX = stem.direction === 'up' ? noteX + 0.72 * u : noteX - 0.96 * u;
  const stemY = stem.direction === 'up' ? stemEndY : noteY - 0.25 * u;
  const stemHeight =
    stem.direction === 'up' ? noteY + 0.25 * u - stemEndY : stemEndY - (noteY - 0.25 * u);

  const noteInk = noteTone === 'incorrect' ? 'var(--notation-wrong)' : 'var(--notation-ink)';

  return (
    <svg
      className={className ? `notation-staff ${className}` : 'notation-staff'}
      viewBox={viewBox}
      role="img"
      aria-label={label ?? describeNote(pitch, clefId)}
      preserveAspectRatio="xMidYMid meet"
      style={{ maxWidth: `${Math.round(viewBoxWidth * maxScale)}px` }}
    >
      {/* staff lines */}
      {[0, 2, 4, 6, 8].map((position) => (
        <line
          key={`staff-${position}`}
          x1={0}
          x2={staffWidth}
          y1={-(position - 4) * u}
          y2={-(position - 4) * u}
          stroke="var(--staff-ink)"
          strokeWidth={STAFF_LINE_THICKNESS * u}
          strokeLinecap="square"
        />
      ))}

      {/* clef glyph */}
      {showClef && (
        <g transform={`translate(${glyphTx}, ${glyphTy}) scale(${scale})`}>
          <path d={glyph.d} transform={glyph.transform ?? undefined} fill="var(--notation-ink)" fillRule="evenodd" />
        </g>
      )}

      {/* ledger lines */}
      {ledgers.map((ledger) => (
        <line
          key={`ledger-${ledger.y}`}
          x1={noteX - 2.6 * u}
          x2={noteX + 2.6 * u}
          y1={ledger.y}
          y2={ledger.y}
          stroke="var(--staff-ink)"
          strokeWidth={STAFF_LINE_THICKNESS * u}
          strokeLinecap="square"
        />
      ))}

      {/* stem */}
      <rect
        x={stemX}
        y={stemY}
        width={STEM_WIDTH * u}
        height={Math.max(stemHeight, 0.1 * u)}
        fill={noteInk}
      />

      {/* notehead */}
      <ellipse
        cx={noteX}
        cy={noteY}
        rx={NOTEHEAD_RX * u}
        ry={NOTEHEAD_RY * u}
        fill={noteInk}
        transform={`rotate(${NOTEHEAD_TILT} ${noteX} ${noteY})`}
      />

      {/* accidental */}
      {hasAccidental && (
        <g transform={`translate(${accidentalX}, ${noteY}) scale(${u})`} fill="var(--notation-ink)">
          {pitch.accidental === 'sharp' && <path d={SHARP_PATH} />}
          {pitch.accidental === 'flat' && (
            <>
              <path d={FLAT_STEM_PATH} />
              <path d={FLAT_BOWL_PATH} />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
