# Musical Conventions & Curriculum

This document records the musical rules used by ClefSteps (Sight Reading Practice),
as required by the product blueprint ("document the note-mapping conventions", "confirm
the octave numbering convention", "define the fifteen-level curriculum"). Nothing here is
left to chance: every rule below is implemented in `src/engines/noteEngine` and verified by
automated tests in `src/engines/noteEngine/noteEngine.test.ts`.

---

## 1. Octave numbering

**Scientific pitch notation.** C4 is Middle C (MIDI 60), and octave numbers change at C.

| Pitch | MIDI | Where it sits (treble) |
|-------|------|------------------------|
| C4 (Middle C) | 60 | first ledger line below the staff |
| A4 | 69 (concert A) | second space |
| C5 | 72 | third space |
| C6 | 84 | second ledger line above the staff |

B3 is immediately below C4. This matches the scientific convention used by the blueprint
("C4 is Middle C") and by modern music notation.

## 2. Pitch model

A pitch is spelled as **(letter, octave, accidental)**:

- `Letter`: C D E F G A B (diatonic steps).
- `Accidental`: `natural`, `sharp`, `flat` (the model is extensible to double sharps/flats).
- The **spelling is part of the pitch**. C♯4 and D♭4 sound the same (MIDI 61) but are
  different spellings.

`diatonicIndex = octave × 7 + letterIndex` — one diatonic step per line/space of the staff.

## 3. Clef anchors

A clef names one pitch on one staff position. Staff positions are half-spaces from the
bottom line (0 = bottom line, 8 = top line, even = line, odd = space):

| Clef | Symbol name | Anchor | Staff position |
|------|-------------|--------|----------------|
| Treble | G-clef | **G4 on the second line** | 2 |
| Bass | F-clef | **F3 on the fourth line** | 6 |
| Alto | C-clef | **C4 on the middle line** | 4 |

`staffPosition(pitch, clef) = anchorPosition + (diatonicIndex(pitch) − anchorDiatonic)`

Consequences verified by tests: Middle C is one ledger line below the treble staff and one
ledger line above the bass staff; in the alto clef the five staff lines are
F3 – A3 – C4 – E4 – G4; the viola's low C3 hangs below the first ledger line under the
alto staff.

## 4. Engraving rules (SVG renderer)

- **Notehead**: filled ellipse, 1.05 half-spaces wide × 0.72 high, tilted −20°.
- **Stems**: 3.5 staff spaces long, up below the middle line and down on/above it, and
  always reaching at least the middle line for distant notes.
- **Ledger lines**: drawn through the note and every even position between the note and
  the staff — never for notes inside or touching the staff.
- **Accidentals**: centred vertically on their notehead, placed to the left of it.
  Sharps/flat outlines are drawn as SVG paths in `components/notation/accidentals.ts`.
- **Clef glyphs**: public-domain Wikimedia Commons outlines (G, F and C clefs with
  reference staves), calibrated to their anchor pitches by `scripts/extract-glyphs.mjs`,
  which emits `components/notation/glyphPaths.ts`. Regenerate with
  `node scripts/extract-glyphs.mjs`.

Questions are generated from structured `Pitch` data; the notation, the correct answer and
the options all derive from the same pitch object. Note graphics are never randomly moved.

## 5. Enharmonic policy

C♯4 and D♭4 are the same equal-tempered pitch but different spellings. In this app:

- a question always has exactly one spelling on display;
- answer options never contain two spellings of the same pitch (so a question never has
  both "C♯4" and "D♭4" as choices, and the other spelling is never offered as a "wrong"
  answer);
- the level data controls which spellings exist (sharps are spelled C♯ D♯ F♯ G♯ A♯, flats
  B♭ E♭ A♭ D♭ G♭ — E♯, B♯, F♭ and C♭ are not used in this curriculum).

## 6. The fifteen-level curriculum

Five levels per clef, three clef journeys. Ranges are written as letter+octave windows;
difficulty tiers inside each level (1 = core, 2 = wider, 3 = extended window) make
questions progressively harder, then shuffle inside each tier.

### Treble journey (window G3 – C6)

| Level | Title | Notes covered | Questions |
|-------|-------|---------------|-----------|
| 1 | Basic Note Recognition | C4 – C5 naturals | 10 |
| 2 | Introduction to Sharps | C4 – C5 naturals + sharps | 10 |
| 3 | Extended Octave Range | tiers: C4–C5, A3–A5, G3–C6 | 10 |
| 4 | Advanced Sharp Recognition | G3 – C6 naturals + sharps, close distractors | 10 |
| 5 | Sharps and Flats | G3 – C6 naturals + sharps + flats | 12 |

### Bass journey (window C2 – E4)

| Level | Title | Notes covered | Questions |
|-------|-------|---------------|-----------|
| 1 | Basic Note Recognition | G2 – G3 naturals | 10 |
| 2 | Introduction to Sharps | G2 – G3 naturals + sharps | 10 |
| 3 | Extended Octave Range | tiers: G2–G3, E2–C4, C2–E4 | 10 |
| 4 | Advanced Sharp Recognition | G2 – E4 naturals + sharps, close distractors | 10 |
| 5 | Sharps and Flats | G2 – E4 naturals + sharps + flats | 12 |

### Alto journey (window C3 – E5)

| Level | Title | Notes covered | Questions |
|-------|-------|---------------|-----------|
| 1 | Middle C and Its Neighbours | G3 – F4 naturals | 10 |
| 2 | Introduction to Sharps | G3 – F4 naturals + sharps | 10 |
| 3 | Extended Octave Range | tiers: G3–F4, E3–A4, C3–E5 | 10 |
| 4 | Advanced Sharp Recognition | G3 – E5 naturals + sharps, close distractors | 10 |
| 5 | Sharps and Flats | G3 – E5 naturals + sharps + flats | 12 |

All of this lives in `src/data/levels/levels.ts` and is fully configurable — question
counts, ranges, accidentals, distractor profiles and mastery thresholds are data, not code.

## 7. Documented assumptions (where the brief was open)

1. **Extended ranges.** The blueprint names "C2 to C6" for Level 3. That window is applied
   verbatim to the treble journey (G3 – C6 is used as the practical outer edge, because a
   C2 on a treble staff would need eight ledger lines). The bass journey extends
   C2 – E4 and the alto journey C3 – E5 — idiomatic windows for those clefs. Every window
   is configurable per band in the level data if a broader range is wanted.
2. **Assessment length.** 10 questions × 1 mark is the default; the fifth level of each
   journey uses 12 questions (the blueprint allows more for advanced levels and requires
   the count to be configurable).
3. **Performance remarks.** The blueprint's table is written out of ten. The same bands are
   applied as percentages so longer levels keep the same tone:
   100% → "Excellent! Perfect Score!", 70–99% → "Very Good! Keep it up!",
   50–69% → "Good! Keep practising!", 0–49% → "Nice Try! Every attempt makes you better!".
4. **Mastery suggestion.** After two consecutive attempts at/above the level's mastery
   threshold (80% for levels 1–3, 85% for levels 4–5) the app suggests moving on. It is a
   recommendation only — levels are never locked.
5. **PDF export.** "Download Report Card (PDF)" opens the browser's print dialog with a
   print-optimised report card (choose "Save as PDF"). This keeps the product free of
   external services and works offline. Native sharing sends a theme-matched PNG report
   card through the device share sheet where supported, falling back to downloading it.
6. **Audio.** The founder's original score ships as two pieces (`src/assets/audio/`)
   that alternate in a continuous loop — Part 1 → Part 2 → Part 1 → … Music begins when
   the student presses Start Learning on the welcome screen (never before an
   interaction) and defaults to ON per user; mute and volume controls switch it off,
   and that choice is remembered per user.
7. **Persistence.** Progress and preferences are stored in `localStorage` under a
   versioned namespace. Every attempt is kept; retakes never overwrite earlier records.

## 8. Future-proofing

The engines (`noteEngine`, `questionEngine`, `assessmentEngine`, `scoringEngine`) are
framework-free TypeScript with no storage or network dependencies, so a future FastAPI
backend / LMS can reuse them unchanged behind a different persistence layer.
