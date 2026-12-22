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
  version: 1;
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
  version: 1,
  themeId: 'gold',
  studentName: '',
  audio: { muted: true, volume: 0.6 },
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
  return {
    ...DEFAULT_SETTINGS,
    ...state,
    audio: { ...DEFAULT_SETTINGS.audio, ...(state.audio ?? {}) },
    version: 1,
  };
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
