import { useEffect, useState } from 'react';
import { audioService, type AudioState } from '@/services/audio';

/** Live view of the background-music service (tracks, mute, volume). */
export function useAudioState(): AudioState {
  const [state, setState] = useState<AudioState>(() => audioService.getState());
  useEffect(() => audioService.subscribe(setState), []);
  return state;
}
