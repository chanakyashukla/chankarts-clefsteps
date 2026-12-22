/**
 * services/storage — local persistence for progress and preferences.
 *
 * Everything is stored in localStorage under a versioned namespace so a future
 * backend can replace this module without touching the learning engines.
 */

import type { AttemptRecord } from '@/engines/assessmentEngine';
import type { ClefId } from '@/engines/noteEngine';

const NAMESPACE = 'chankarts-sight-reading';
const STORAGE_KEYS = {
  /** Legacy key (pre-Release 1). Kept intact as the future CMA slot and as a backup. */
  progress: `${NAMESPACE}:progress:v1`,
  /** Standalone demo/preview assessments — kept separate from future CMA student data. */
  demoProgress: `${NAMESPACE}:demo-progress:v1`,
  settings: `${NAMESPACE}:settings:v1`,
} as const;

export interface ProgressState {
  version: 1;
  attempts: AttemptRecord[];
}

export interface SettingsState {
  /** Schema version — 2 introduced the shipped background score (default: on). */
  version: number;
  themeId: string;
  studentName: string;
  audio: {
    muted: boolean;
    volume: number; // 0..1
  };
  /** Clef journey the student used most recently (for smart navigation). */
  lastClefId?: ClefId;
}

export const EMPTY_PROGRESS: ProgressState = { version: 1, attempts: [] };

export const DEFAULT_SETTINGS: SettingsState = {
  version: 3,
  themeId: 'gold',
  studentName: '',
  audio: { muted: false, volume: 0.35 },
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    // Private browsing / disabled storage: run in memory instead.
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / privacy errors — the app still works for this session.
  }
}

export function loadProgress(): ProgressState {
  const state = read<ProgressState>(STORAGE_KEYS.progress, EMPTY_PROGRESS);
  return { ...state, attempts: Array.isArray(state.attempts) ? state.attempts : [] };
}

export function saveProgress(state: ProgressState): void {
  write(STORAGE_KEYS.progress, state);
}

/**
 * Standalone demo assessments live under their own key so they can never mix
 * with future CMA student data. Pre-Release 1 attempts (all standalone) are
 * migrated once into the demo namespace; the legacy key is left untouched as a
 * backup and as the future CMA slot.
 */
export function loadDemoProgress(): ProgressState {
  const existing = read<ProgressState | null>(STORAGE_KEYS.demoProgress, null);
  if (existing && Array.isArray(existing.attempts)) return existing;

  const legacy = loadProgress();
  const migrated: ProgressState = {
    version: 1,
    attempts: legacy.attempts.map((attempt) => ({ ...attempt, mode: attempt.mode ?? 'demo' })),
  };
  saveDemoProgress(migrated);
  return migrated;
}

export function saveDemoProgress(state: ProgressState): void {
  write(STORAGE_KEYS.demoProgress, state);
}

export function loadSettings(): SettingsState {
  const state = read<Partial<SettingsState>>(STORAGE_KEYS.settings, {});
  const migrated: SettingsState = {
    ...DEFAULT_SETTINGS,
    ...state,
    audio: { ...DEFAULT_SETTINGS.audio, ...(state.audio ?? {}) },
    version: 3,
  };
  // Schema v1 predates the shipped score — "muted" then meant "no music exists",
  // not a user's choice. From v2 the background score is ON by default and the
  // student's own choice (once made) is respected.
  if ((state.version ?? 1) < 2) {
    migrated.audio.muted = false;
  }
  // v3 made the default listening level gentle: the v2 auto-saved default (0.6)
  // was too loud for background music, so pre-v3 volumes are capped once at the
  // new default — anything the student chose below it is kept.
  if ((state.version ?? 1) < 3) {
    migrated.audio.volume = Math.min(migrated.audio.volume, 0.35);
  }
  return migrated;
}

export function saveSettings(state: SettingsState): void {
  write(STORAGE_KEYS.settings, state);
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.progress);
    window.localStorage.removeItem(STORAGE_KEYS.demoProgress);
  } catch {
    /* ignore */
  }
}
