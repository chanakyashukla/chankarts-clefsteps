/**
 * services/audio — background music management.
 *
 * The founder's original ClefSteps score ships as two pieces that play in an
 * alternating continuous loop: Part 1 → Part 2 → Part 1 → Part 2 → …
 *
 * Timing design (the score alternates seamlessly, so the hand-off must not
 * leave audible holes):
 *   - both parts are kept as persistent, preloaded audio elements, so switching
 *     never waits on a download;
 *   - the switch happens in the final ~90 ms of the outgoing part (fine-grained
 *     tail monitor), so the incoming part starts the moment the outgoing one
 *     finishes — at most a ~90 ms natural overlap instead of a silence gap;
 *   - playback position is remembered per tab, so a reload during testing
 *     resumes the music instead of restarting it from 0:00.
 *
 * Behaviour:
 *   - music starts on its own with the welcome screen (as soon as the browser
 *     allows sound; the first tap or key press releases any autoplay block);
 *   - default state is ON for every user, with mute + volume controls to turn
 *     it off (the choice is remembered per user);
 *   - audio stays completely separate from the assessment engine;
 *   - the same service is reusable across ChankArts products.
 */

import bgmPart1 from '@/assets/audio/bgm-01.mp3';
import bgmPart2 from '@/assets/audio/bgm-02.mp3';

export interface AudioTrack {
  id: string;
  title: string;
  /** URL of the audio file (bundled asset). */
  src: string;
}

/**
 * The original ChankArts score for ClefSteps — two pieces, played alternately
 * in a continuous loop (1, 2, 1, 2, …).
 */
export const AUDIO_TRACKS: AudioTrack[] = [
  { id: 'bgm-1', title: 'ClefSteps Theme — Part 1', src: bgmPart1 },
  { id: 'bgm-2', title: 'ClefSteps Theme — Part 2', src: bgmPart2 },
];

/**
 * Pure helper (unit-tested): the next track index in the alternating loop.
 * With two tracks this yields 1 → 0 → 1 → 0 …
 */
export function nextTrackIndex(current: number, count: number): number {
  if (count <= 0) return 0;
  return (current + 1) % count;
}

/** Hand-off threshold: start the next part just before the current one ends. */
const HANDOFF_REMAINING_S = 0.09;
/** Only poll finely during the final seconds of a part. */
const TAIL_ARM_REMAINING_S = 3;
const TAIL_POLL_MS = 40;
/** Gentle fade so music never bursts in at full volume. */
const FADE_IN_MS = 1200;
const FADE_STEP_MS = 60;

const POSITION_KEY = 'chankarts-sight-reading:audio-position:v1';

interface SavedPosition {
  index: number;
  time: number;
  savedAt: number;
}

function readPosition(): SavedPosition | null {
  try {
    const raw = window.sessionStorage.getItem(POSITION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedPosition;
    if (
      typeof parsed?.index === 'number' &&
      typeof parsed?.time === 'number' &&
      parsed.index >= 0 &&
      parsed.index < AUDIO_TRACKS.length &&
      parsed.time > 5 // only resume meaningful positions
    ) {
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export interface AudioState {
  available: boolean;
  playing: boolean;
  muted: boolean;
  volume: number;
  currentTrackTitle: string | null;
}

type Listener = (state: AudioState) => void;

export class AudioService {
  private players: HTMLAudioElement[] = [];
  private current = 0;
  /** Playback intent: music is wanted unless the user paused/muted it. */
  private shouldPlay = false;
  private tailMonitor: number | null = null;
  private fadeTimer: number | null = null;
  private targetVolume = 0.35;
  private listeners = new Set<Listener>();

  constructor() {
    if (typeof window === 'undefined' || AUDIO_TRACKS.length === 0) return;

    // Persistent players — one per part — so alternation is instant.
    this.players = AUDIO_TRACKS.map((track, index) => {
      const element = new Audio(track.src);
      element.preload = 'auto';
      element.loop = false; // the playlist alternates instead
      element.volume = this.targetVolume; // never start louder than the target
      element.addEventListener('ended', () => this.handleEnded(index));
      element.addEventListener('timeupdate', () => this.handleTimeUpdate());
      element.addEventListener('play', () => this.emit());
      element.addEventListener('pause', () => this.emit());
      return element;
    });

    // Remember the position so reloads resume instead of restarting.
    window.addEventListener('pagehide', () => this.savePosition());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.savePosition();
    });

    // First user gesture releases any browser autoplay block and retries.
    const unlock = () => {
      if (this.shouldPlay) void this.attemptPlay();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    if (import.meta.env.DEV) {
      // Dev-only QA hook (used to measure hand-off timing; stripped from prod).
      (window as unknown as Record<string, unknown>).__clefstepsAudio = this;
    }
  }

  getState(): AudioState {
    return {
      available: AUDIO_TRACKS.length > 0,
      playing: this.players.some((player) => !player.paused && !player.ended),
      muted: this.players[this.current]?.muted ?? false,
      volume: this.targetVolume,
      currentTrackTitle: AUDIO_TRACKS[this.current]?.title ?? null,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const state = this.getState();
    for (const listener of this.listeners) listener(state);
  }

  // ------------------------------------------------------------- playback

  private async attemptPlay(): Promise<void> {
    const player = this.players[this.current];
    if (!player) return;
    // Every start from silence (initial, resumed, unmuted) fades in gently —
    // music must never burst in at full volume. Track hand-offs do not fade:
    // the score is continuous there and must not dip.
    if (player.paused) this.fadeIn(player);
    try {
      await player.play();
    } catch {
      // Autoplay blocked for now — the one-time gesture listener retries.
    }
    this.emit();
  }

  /** Gentle fade from silence to the target volume over FADE_IN_MS. */
  private fadeIn(player: HTMLAudioElement): void {
    this.clearFade();
    const steps = Math.max(1, Math.round(FADE_IN_MS / FADE_STEP_MS));
    let step = 0;
    player.volume = 0;
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      player.volume = this.targetVolume * (step / steps);
      if (step >= steps) {
        player.volume = this.targetVolume;
        this.clearFade();
      }
    }, FADE_STEP_MS);
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  /** Start the score (called when the app/welcome screen opens). */
  startWhenAllowed(): void {
    if (this.shouldPlay) {
      void this.attemptPlay();
      return;
    }
    this.shouldPlay = true;

    // Resume where this tab left off (testing reloads keep the music flowing).
    const saved = readPosition();
    if (saved) {
      const player = this.players[saved.index];
      if (player) {
        this.current = saved.index;
        try {
          player.currentTime = Math.min(saved.time, (player.duration || saved.time) - 2);
        } catch {
          /* metadata not ready yet — start from the top */
        }
      }
    }
    void this.attemptPlay();
  }

  /** Explicit play (e.g. the Music on toggle). */
  async play(): Promise<void> {
    this.shouldPlay = true;
    await this.attemptPlay();
  }

  pause(): void {
    this.shouldPlay = false;
    this.clearTailMonitor();
    for (const player of this.players) player.pause();
    this.savePosition();
    this.emit();
  }

  setMuted(muted: boolean): void {
    for (const player of this.players) player.muted = muted;
    if (!muted && this.shouldPlay) void this.attemptPlay();
    this.emit();
  }

  setVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0, volume));
    this.targetVolume = clamped;
    this.clearFade();
    for (const player of this.players) player.volume = clamped;
    this.emit();
  }

  // -------------------------------------------------- seamless alternation

  private handleTimeUpdate(): void {
    const player = this.players[this.current];
    if (!player || !Number.isFinite(player.duration) || player.duration <= 0) return;

    this.savePositionThrottled();

    const remaining = player.duration - player.currentTime;
    if (remaining <= TAIL_ARM_REMAINING_S && this.tailMonitor === null) {
      this.tailMonitor = window.setInterval(() => {
        const current = this.players[this.current];
        if (!current || !Number.isFinite(current.duration)) return;
        if (current.duration - current.currentTime <= HANDOFF_REMAINING_S) {
          this.handoff();
        }
      }, TAIL_POLL_MS);
    }
  }

  private handleEnded(from: number): void {
    // Safety net in case the tail monitor did not fire (e.g. after a seek).
    if (from === this.current) this.handoff();
  }

  /** Switch to the next part with no download wait and no silence gap. */
  private handoff(): void {
    this.clearTailMonitor();

    const previous = this.players[this.current];
    const nextIndex = nextTrackIndex(this.current, this.players.length);
    const next = this.players[nextIndex];
    if (!next) return;

    try {
      next.currentTime = 0;
    } catch {
      /* ignore */
    }
    next.muted = previous?.muted ?? next.muted;
    next.volume = previous?.volume ?? next.volume;
    this.current = nextIndex;

    if (this.shouldPlay) void next.play().catch(() => undefined);

    // Let the outgoing part finish its last milliseconds naturally (a soft
    // overlap is smoother than silence), then rewind it for its next turn.
    if (previous && previous !== next) {
      window.setTimeout(() => {
        if (this.players[this.current] !== previous) {
          previous.pause();
          try {
            previous.currentTime = 0;
          } catch {
            /* ignore */
          }
        }
      }, 140);
    }

    this.savePosition();
    this.emit();
  }

  private clearTailMonitor(): void {
    if (this.tailMonitor !== null) {
      window.clearInterval(this.tailMonitor);
      this.tailMonitor = null;
    }
  }

  // -------------------------------------------------------- position memory

  private lastSavedAt = 0;

  private savePositionThrottled(): void {
    const now = Date.now();
    if (now - this.lastSavedAt < 4000) return;
    this.savePosition();
  }

  private savePosition(): void {
    const player = this.players[this.current];
    if (!player) return;
    this.lastSavedAt = Date.now();
    try {
      window.sessionStorage.setItem(
        POSITION_KEY,
        JSON.stringify({ index: this.current, time: player.currentTime, savedAt: Date.now() }),
      );
    } catch {
      /* storage unavailable */
    }
  }
}

export const audioService = new AudioService();
