# ClefSteps — Sight Reading Practice

**ClefSteps** — *One clef at a time. One note at a time.*
A ChankArts product · © 2026 Chanakya Shukla

ClefSteps is a polished, browser-based music education application that teaches students to
read musical notation confidently across the **treble**, **bass** and **alto** clefs. Each
clef is an independent learning journey of five progressively challenging levels (15 levels
in total), with multiple-choice assessments, kind explanatory feedback, retake-friendly
progress tracking and shareable report cards.

---

## Production deployment (chankarts.com/clefsteps/)

ClefSteps is published under the main ChankArts website while remaining fully
independent in this repository:

- **Source of truth:** https://github.com/chanakyashukla/chankarts-clefsteps (this repo)
- **Production:** https://chankarts.com/clefsteps/ — served by the ChankArts website's
  Cloudflare Pages project from `chankarts-site/clefsteps/`
- **Preview:** https://chanakyashukla.github.io/chankarts-clefsteps/ (GitHub Pages, dev/review)

### Releasing an update

```bash
node scripts/publish-to-chankarts-site.mjs     # tests + build + publish + validate
cd ../chankarts-site
git add clefsteps && git commit -m "Update ClefSteps production build" && git push
```

The script runs the TypeScript check and the full test suite, builds the production
bundle, copies only the publishable files into `chankarts-site/clefsteps/` (QA fixtures
such as `qa-report-seed.html` are excluded), and validates the output (required files,
canonical URL, relative asset paths, manifest). The website repository's Cloudflare
Pages integration deploys automatically on push — no manual publishing steps.

Set `CHANKARTS_SITE_DIR` if the website repository is cloned elsewhere.

### Application notes for production

- Asset paths are relative (`base: './'`) and routing is hash-based, so the app works at
  any path — `/clefsteps/`, the GitHub Pages preview, or `file://`.
- `index.html` carries the canonical URL `https://chankarts.com/clefsteps/` and matching
  Open Graph metadata.
- "Back to ChankArts" links in the navigation and footer return to https://chankarts.com/.

## Release 1 notes

- **Student identity step.** Every standalone assessment begins with "Who is taking this
  test?" — a validated display name (2–80 characters) that is retained and printed on the
  Progress Snapshot, the PDF report card and the shared report image. No unverified CMA
  identifiers are accepted.
- **Demo classification.** Standalone assessments are demo/preview practice and carry a
  **DEMO TEST** label on the Progress Snapshot, report screen, PDF export and share image.
  A display name personalises a report but never implies ChankArts Music Academy enrolment.
- **Demo data separation.** Demo attempts are stored under
  `chankarts-sight-reading:demo-progress:v1`. Pre-Release 1 attempts are migrated there once
  (stamped `mode: 'demo'`); the legacy `progress:v1` key is left untouched as a backup and as
  the future CMA data slot. All previously saved assessments remain accessible.
- **Report card.** "A ChankArts product" now sits under the SIGHT READING PRACTICE descriptor
  in the brand lockup; the footer carries only the closing tagline, © 2026 Chanakya Shukla
  and the assessment reference.
- **Demo access limits.** Demo practice is currently unlimited and configurable (question
  counts per level in `data/levels/levels.ts`). Any numerical limits require product-owner
  approval before application.

## Getting started

```bash
npm install
npm run dev        # start the development server (Vite)
npm test           # run the automated engine tests (Vitest)
npm run build      # type-check and build the production bundle into dist/
npm run preview    # preview the production build
```

The app is a standalone static bundle: no backend, no student accounts. Progress and
preferences persist in the browser (`localStorage`). `dist/` can be hosted at any path or
opened directly — routing uses URL hashes so it works everywhere.

## What's inside

| Area | Route | Notes |
|------|-------|-------|
| Home | `/` | Hero, how-to-play, learning-first pitch |
| Choose Your Clef | `/clefs` | Three journeys, each with its anchor note engraved |
| Learning Journey | `/journey/:clefId` | Five level cards, best scores, mastery suggestions |
| Assessment | `/assessment/:clefId/:level` | Timed-free multiple choice with instant feedback |
| Progress Snapshot | `/progress`, `/progress/:attemptId` | Score ring, answer review, attempt history |
| Report Card | `/report/:attemptId` | Print → "Save as PDF", or share a themed PNG |
| Theme Settings | `/settings` | 5 themes, student name, audio controls, reset |
| About | `/about` | Philosophy, curriculum, assumptions, credits |
| Notation Lab | `/notation-lab` | Visual audit sheet for the notation engine |

## Architecture

```
src/
  engines/            framework-free learning logic
    noteEngine/       pitch model, staff positions, ledger lines, stems
    questionEngine/   deterministic question generation + distractor strategy
    assessmentEngine/ attempt records, unique assessment IDs
    scoringEngine/    scoring, encouraging remarks, mastery suggestions
  data/
    clefs/            clef terminology + teaching copy (treble / bass / alto)
    levels/           the fifteen-level curriculum (ranges, accidentals, counts)
  components/
    notation/         SVG engraving (staff, clefs, noteheads, stems, accidentals)
    assessment/       AssessmentRunner (question flow)
    progress/         answer review, attempt history + trend
    report/           printable report card
    navigation/ themes/ common/
  services/           storage (localStorage), audio, report PNG, native sharing
  state/              AppContext (settings + progress)
  pages/              one file per screen
  styles/             tokens (5 themes), global UI, print styles
```

### Design rules

- **Musical accuracy first.** Notes are positioned mathematically from
  `engines/noteEngine`; the notation, correct answer and options always derive from the
  same pitch. See `docs/MUSICAL-CONVENTIONS.md` for the conventions and assumptions.
- **Learning first.** No timers, no failure language, every mistake explained, retakes
  always allowed, every attempt preserved.
- **Configurable curriculum.** Levels are data (`data/levels/levels.ts`) — ranges,
  accidentals, question counts and mastery thresholds change without touching UI code.
- **Expandable.** Engines have no React/storage dependencies and are ready for a future
  FastAPI + LMS backend.

## Testing

`npm test` runs 61 Vitest tests covering:

1. note positioning in all three clefs (including ledger-line edge cases),
2. octave identification (scientific convention, C4 = Middle C = MIDI 60),
3. ledger-line and stem rules,
4. sharp/flat spelling and enharmonic separation,
5. question generation from level data (all fifteen levels, multiple seeds),
6. answer-option randomisation (uniform across positions, no enharmonic collisions),
7. scoring and performance remarks (including the "never failure language" rule),
8. answer review and attempt records,
9. assessment ID format and result summaries.

Run `npm run dev` and open **`/notation-lab`** for the visual musical-accuracy audit, and
`mobile-preview.html` for phone/tablet layout checks.

## Audio

The founder's original ClefSteps score ships in `src/assets/audio/` as two pieces
(`bgm-01.mp3`, `bgm-02.mp3`) that play in an alternating continuous loop —
Part 1 → Part 2 → Part 1 → …

- **Begins at Start Learning** — the music starts when the student presses Start
  Learning on the welcome screen (never before an interaction), easing in gently.
- **Gentle by default** — a 35 % default volume with a 1.2 s fade-in whenever the music
  starts from silence, so it never bursts in. Track hand-offs do not fade (the score is
  continuous and must not dip).
- **Default ON for every user** — with a music toggle in the header and full mute +
  volume controls in Theme Settings. The on/off choice is remembered per user.
- **Seamless alternation** — both parts are preloaded and the switch happens in the
  final ~90 ms of the outgoing part, so Part 1 → Part 2 → Part 1 never leaves a gap.
  Playback position is remembered per tab, so a reload resumes the music.
- `services/audio.ts` is a standalone module (reusable across ChankArts products) and
  is kept completely separate from the assessment engine.

## Credits

Clef outlines are public-domain SVG engravings from Wikimedia Commons (G, F and C clefs
with reference staves), calibrated programmatically by `scripts/extract-glyphs.mjs`.
Built with React, TypeScript and Vite.
