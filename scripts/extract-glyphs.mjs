/**
 * One-off extractor: turns the public-domain clef outlines from Wikimedia Commons
 * into calibrated glyph data for the notation engine.
 *
 * Source files (kept in scripts/glyph-source/):
 *   treble.svg — File:Treble clef with ref.svg  (staff lines + G-clef, labelled G4 on line 2)
 *   bass.svg   — File:Bass clef.svg             (staff lines + F-clef, dots straddling line 4)
 *   alto.svg   — File:Alto clef.svg             (staff lines + C-clef, notch on the middle line)
 *
 * Run with: node scripts/extract-glyphs.mjs
 * Output:   src/components/notation/glyphPaths.ts
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'scripts', 'glyph-source');
const outFile = join(root, 'src', 'components', 'notation', 'glyphPaths.ts');

/**
 * Per-file calibration.
 *  staffTranslate  : translate() applied to the group holding the staff lines
 *  glyphTransform  : matrix() applied to the group holding the clef path (null = identity)
 *  anchorLineIndex : index of the anchor line in the sorted (top → bottom) staff lines
 *  anchorPos       : staff position of that line (half-spaces from the bottom line)
 */
const FILES = [
  {
    id: 'treble',
    file: 'treble.svg',
    source: 'File:Treble clef with ref.svg (Wikimedia Commons, public domain)',
    staffTranslate: [5.0000057, 191.4673],
    glyphTransform: null,
    anchorLineIndex: 3,
    anchorPos: 2,
  },
  {
    id: 'bass',
    file: 'bass.svg',
    source: 'File:Bass clef.svg (Wikimedia Commons, public domain)',
    staffTranslate: [0, 0],
    glyphTransform: [4.588483, 0, 0, 4.575039, -4898.431, -28736.72],
    anchorLineIndex: 1,
    anchorPos: 6,
  },
  {
    id: 'alto',
    file: 'alto.svg',
    source: 'File:Alto clef.svg (Wikimedia Commons, public domain)',
    staffTranslate: [0, 0],
    glyphTransform: [4.590815, 0, 0, 4.575039, -21198.12, -23425.1],
    anchorLineIndex: 2,
    anchorPos: 4,
  },
];

const identity = [1, 0, 0, 1, 0, 0];

function applyMatrix(matrix, x, y) {
  const [a, b, c, d, e, f] = matrix;
  return [a * x + c * y + e, b * x + d * y + f];
}

function compose(outer, inner) {
  const [a1, b1, c1, d1, e1, f1] = outer;
  const [a2, b2, c2, d2, e2, f2] = inner;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
}

function parseMatrix(transform) {
  if (!transform) return identity;
  const match = /matrix\(([^)]+)\)/.exec(transform);
  if (!match) return identity;
  return match[1].split(',').map((value) => Number.parseFloat(value));
}

function pathBBox(d, matrix) {
  const numbers = d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi)?.map(Number) ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    const [x, y] = applyMatrix(matrix, numbers[i], numbers[i + 1]);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return { minX, maxX, minY, maxY };
}

const generated = [];

for (const config of FILES) {
  const svg = readFileSync(join(sourceDir, config.file), 'utf8');

  // All path data strings in document order.
  const pathMatches = [...svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"[^>]*?>/gs)];
  if (pathMatches.length === 0) throw new Error(`No paths found in ${config.file}`);

  // Staff lines: horizontal segments "M x,y L x2,y" with identical y.
  const staffYs = [];
  for (const [, d] of pathMatches) {
    const line = /^M\s*(-?[\d.]+),(-?[\d.]+)\s+L\s*(-?[\d.]+),(-?[\d.]+)\s*$/.exec(d.trim());
    if (line && Math.abs(Number(line[2]) - Number(line[4])) < 0.01) {
      staffYs.push(Number(line[2]) + config.staffTranslate[1]);
    }
  }
  const lines = staffYs.sort((a, b) => a - b);
  if (lines.length !== 5) {
    throw new Error(`Expected 5 staff lines in ${config.file}, found ${lines.length}`);
  }
  const spacings = lines.slice(1).map((y, index) => y - lines[index]);
  const unitsPerSpace =
    spacings.reduce((sum, value) => sum + value, 0) / spacings.length;
  const maxDeviation = Math.max(...spacings.map((value) => Math.abs(value - unitsPerSpace)));
  if (maxDeviation > 2) throw new Error(`Irregular staff spacing in ${config.file}`);

  // The glyph is the longest path in the file.
  const glyph = pathMatches
    .map((match) => ({ d: match[1], tag: match[0] }))
    .sort((a, b) => b.d.length - a.d.length)[0];

  // Transform chain of the glyph: its own matrix (rarely) composed with its group's.
  const ownTransform = /transform="([^"]+)"/.exec(glyph.tag);
  const groupTransform = config.glyphTransform
    ? `matrix(${config.glyphTransform.join(',')})`
    : null;
  const localMatrix = ownTransform ? parseMatrix(ownTransform[1]) : identity;
  const glyphMatrix = compose(parseMatrix(groupTransform), localMatrix);

  // Anchor line, expressed in the glyph path's own coordinate space:
  //  - bass/alto glyph paths live inside the transformed group, so they share the
  //    staff lines' raw coordinates;
  //  - the treble glyph path lives in document space, so the staff group's
  //    translate must be applied to the raw line coordinates.
  const anchorYLocal =
    lines[config.anchorLineIndex] - config.staffTranslate[1] + (config.glyphTransform ? 0 : config.staffTranslate[1]);
  const [, anchorY] = applyMatrix(glyphMatrix, 0, anchorYLocal);
  const yScale = Math.hypot(glyphMatrix[1], glyphMatrix[3]) || 1;
  const bbox = pathBBox(glyph.d, glyphMatrix);

  generated.push({
    id: config.id,
    source: config.source,
    d: glyph.d.trim(),
    transform: groupTransform,
    anchorY: Number(anchorY.toFixed(3)),
    anchorPos: config.anchorPos,
    unitsPerSpace: Number((unitsPerSpace * yScale).toFixed(3)),
    minX: Number(bbox.minX.toFixed(3)),
    maxX: Number(bbox.maxX.toFixed(3)),
    minY: Number(bbox.minY.toFixed(3)),
    maxY: Number(bbox.maxY.toFixed(3)),
  });

  console.log(
    `${config.id}: anchorY=${anchorY.toFixed(1)} unitsPerSpace=${(unitsPerSpace * yScale).toFixed(1)} bbox=(${bbox.minX.toFixed(0)}..${bbox.maxX.toFixed(0)}, ${bbox.minY.toFixed(0)}..${bbox.maxY.toFixed(0)})`,
  );
}

const ts = `/**
 * AUTO-GENERATED by scripts/extract-glyphs.mjs — do not edit by hand.
 *
 * Clef outlines are public-domain SVGs from Wikimedia Commons, calibrated here
 * against the staff lines that ship with those files:
 *
${generated.map((glyph) => ` *   ${glyph.id.padEnd(6)} — ${glyph.source}`).join('\n')}
 *
 * anchorY        : y coordinate (after \`transform\`) of the anchor staff position
 * anchorPos      : staff position of that anchor (half-spaces from the bottom line)
 * unitsPerSpace  : glyph units per staff space (after \`transform\`)
 */

export interface GlyphPathData {
  /** Path data in glyph-local coordinates. */
  d: string;
  /** SVG transform applied to \`d\`, or null for identity. */
  transform: string | null;
  anchorY: number;
  anchorPos: number;
  unitsPerSpace: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const CLEF_GLYPHS = {
${generated
  .map(
    (glyph) => `  ${glyph.id}: {
    d: '${glyph.d}',
    transform: ${glyph.transform ? `'${glyph.transform}'` : 'null'},
    anchorY: ${glyph.anchorY},
    anchorPos: ${glyph.anchorPos},
    unitsPerSpace: ${glyph.unitsPerSpace},
    minX: ${glyph.minX},
    maxX: ${glyph.maxX},
    minY: ${glyph.minY},
    maxY: ${glyph.maxY},
  },`,
  )
  .join('\n')}
} as const satisfies Record<string, GlyphPathData>;
`;

writeFileSync(outFile, ts);
console.log(`Wrote ${outFile}`);
