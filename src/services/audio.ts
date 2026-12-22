/**
 * services/audio — background music management.
 *
 * The founder composes the original score for this app and will supply the
 * audio files later. Until then the track list is empty and every control
 * degrades gracefully. Design notes:
 *   - background music is always optional;
 *   - mute + volume are persisted and reusable across ChankArts products;
 *   - nothing ever autoplays before the browser's required user interaction;
 *   - this module is completely separate from assessment logic.
 */

export interface AudioTrack {
  id: string;
  title: string;
  /** Path under src/assets/audio, e.g. 'gold-morning-loop.mp3'. */
  src: string;
  loop?: boolean;
}

/**
 * Original background score — populated when the founder supplies the files.
 * Example:
 *   { id: 'menu', title: 'ChankArts Menu Loop', src: 'menu-loop.mp3', loop: true }
 */
export const AUDIO_TRACKS: AudioTrack[] = [];

export interface AudioState {
  available: boolean;
  playing: boolean;
  muted: boolean;
  volume: number;
}

type Listener = (state: AudioState) => void;

export class AudioService {
  private audio: HTMLAudioElement | null = null;
  private track: AudioTrack | null = null;
  private unlocked = false;
  private listeners = new Set<Listener>();

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlocked = true;
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { once: true });
      window.addEventListener('keydown', unlock, { once: true });
    }
  }

  getState(): AudioState {
    return {
      available: this.track !== null,
      playing: Boolean(this.audio && !this.audio.paused),
      muted: this.audio?.muted ?? true,
      volume: this.audio?.volume ?? 0.6,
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

  /** Load the first track of the supplied score, if any. */
  load(track: AudioTrack = AUDIO_TRACKS[0]): boolean {
    if (!track) {
      this.track = null;
      this.emit();
      return false;
    }
    this.track = track;
    this.audio = new Audio(track.src);
    this.audio.loop = track.loop ?? true;
    this.audio.preload = 'none';
    this.audio.addEventListener('play', () => this.emit());
    this.audio.addEventListener('pause', () => this.emit());
    this.emit();
    return true;
  }

  /** Never called before a user gesture (browser autoplay policy). */
  async play(): Promise<void> {
    if (!this.audio) {
      if (!this.load()) return;
    }
    if (!this.audio || !this.unlocked) return;
    try {
      await this.audio.play();
    } catch {
      // Autoplay blocked — the UI keeps showing "paused"; the user can retry.
    }
    this.emit();
  }

  pause(): void {
    this.audio?.pause();
    this.emit();
  }

  setMuted(muted: boolean): void {
    if (this.audio) this.audio.muted = muted;
    this.emit();
  }

  setVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0, volume));
    if (this.audio) this.audio.volume = clamped;
    this.emit();
  }
}

export const audioService = new AudioService();
