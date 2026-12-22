/**
 * Accidental glyphs, drawn as SVG outlines in "half-space" units:
 * one staff space = 2 units, the origin is the centre of the notehead the
 * accidental belongs to (standard engraving: the accidental is centred on its note).
 *
 * Proportions follow the classic Bravura-style accidentals:
 *   sharp — 2.6 spaces tall, two leaning uprights and two raised crossbars;
 *   flat  — 2.5 spaces tall, upright stem with a bowl hanging below centre.
 */

/** Half-height of the sharp above/below the note centre, in half-space units. */
export const SHARP_EXTENT = 2.75;
/** Above/below extents of the flat (the bowl hangs lower than the stem rises). */
export const FLAT_EXTENT = { above: 2.7, below: 2.1 };

export const SHARP_PATH = [
  // left upright (leans slightly right at the top)
  'M -0.82,2.55 L -0.52,2.55 L -0.16,-2.55 L -0.46,-2.55 Z',
  // right upright
  'M 0.52,2.55 L 0.82,2.55 L 1.18,-2.55 L 0.88,-2.55 Z',
  // upper crossbar (slants up to the right)
  'M -1.3,-0.4 L 1.26,-1.36 L 1.26,-1.84 L -1.3,-0.88 Z',
  // lower crossbar
  'M -1.3,1.28 L 1.26,0.32 L 1.26,-0.16 L -1.3,0.8 Z',
].join(' ');

export const FLAT_STEM_PATH = 'M -0.74,-2.55 L -0.44,-2.55 L -0.44,1.66 L -0.74,1.66 Z';

export const FLAT_BOWL_PATH = [
  'M -0.44,-0.42',
  'C 0.6,-1.02 1.48,-0.42 1.48,0.52',
  'C 1.48,1.36 0.6,1.86 -0.44,1.66',
  'L -0.44,1.14',
  'C 0.38,1.3 0.94,1.04 0.94,0.52',
  'C 0.94,0.08 0.38,-0.12 -0.44,0.14',
  'Z',
].join(' ');
