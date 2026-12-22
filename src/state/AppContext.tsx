/**
 * Shared application state: theme + settings + progress history.
 * Persisted locally via services/storage (swap this for an API later).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AttemptRecord } from '@/engines/assessmentEngine';
import type { ClefId } from '@/engines/noteEngine';
import {
  DEFAULT_SETTINGS,
  EMPTY_PROGRESS,
  clearProgress,
  loadDemoProgress,
  loadSettings,
  saveDemoProgress,
  saveSettings,
  type ProgressState,
  type SettingsState,
} from '@/services/storage';
import { audioService } from '@/services/audio';

interface AppContextValue {
  settings: SettingsState;
  attempts: AttemptRecord[];
  setThemeId: (themeId: string) => void;
  setStudentName: (name: string) => void;
  setAudioPref: (pref: Partial<SettingsState['audio']>) => void;
  setLastClefId: (clefId: ClefId) => void;
  recordAttempt: (attempt: AttemptRecord) => void;
  resetProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(
    () => (typeof window === 'undefined' ? DEFAULT_SETTINGS : loadSettings()),
  );
  const [progress, setProgress] = useState<ProgressState>(
    () => (typeof window === 'undefined' ? EMPTY_PROGRESS : loadDemoProgress()),
  );

  // Apply the theme to the document root (and keep it for future visits).
  useEffect(() => {
    document.documentElement.dataset.theme = settings.themeId;
    saveSettings(settings);
  }, [settings]);

  // Background score: apply the saved preference and start the music with the
  // welcome screen (mounted once per app load).
  useEffect(() => {
    audioService.setMuted(settings.audio.muted);
    audioService.setVolume(settings.audio.volume);
    if (!settings.audio.muted) audioService.startWhenAllowed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveDemoProgress(progress);
  }, [progress]);

  const setThemeId = useCallback((themeId: string) => {
    setSettings((current) => ({ ...current, themeId }));
  }, []);

  const setStudentName = useCallback((studentName: string) => {
    setSettings((current) => ({ ...current, studentName }));
  }, []);

  const setAudioPref = useCallback((pref: Partial<SettingsState['audio']>) => {
    setSettings((current) => ({ ...current, audio: { ...current.audio, ...pref } }));
  }, []);

  const setLastClefId = useCallback((lastClefId: ClefId) => {
    setSettings((current) => ({ ...current, lastClefId }));
  }, []);

  const recordAttempt = useCallback((attempt: AttemptRecord) => {
    setProgress((current) => ({
      ...current,
      attempts: [...current.attempts, { ...attempt, mode: attempt.mode ?? 'demo' }],
    }));
  }, []);

  const resetProgress = useCallback(() => {
    clearProgress();
    setProgress(EMPTY_PROGRESS);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      attempts: progress.attempts,
      setThemeId,
      setStudentName,
      setAudioPref,
      setLastClefId,
      recordAttempt,
      resetProgress,
    }),
    [
      settings,
      progress.attempts,
      setThemeId,
      setStudentName,
      setAudioPref,
      setLastClefId,
      recordAttempt,
      resetProgress,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}
