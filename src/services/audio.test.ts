import { describe, expect, it } from 'vitest';
import { AUDIO_TRACKS, nextTrackIndex } from './audio';

describe('background score — alternating loop', () => {
  it('ships the two-part original score', () => {
    expect(AUDIO_TRACKS).toHaveLength(2);
    expect(AUDIO_TRACKS[0].id).toBe('bgm-1');
    expect(AUDIO_TRACKS[1].id).toBe('bgm-2');
    expect(AUDIO_TRACKS.every((track) => track.src.length > 0)).toBe(true);
  });

  it('alternates 1 → 2 → 1 → 2 …', () => {
    let index = 0;
    const order = [index];
    for (let step = 0; step < 5; step += 1) {
      index = nextTrackIndex(index, AUDIO_TRACKS.length);
      order.push(index);
    }
    expect(order).toEqual([0, 1, 0, 1, 0, 1]);
  });

  it('wraps around for any track count', () => {
    expect(nextTrackIndex(2, 3)).toBe(0);
    expect(nextTrackIndex(0, 1)).toBe(0);
    expect(nextTrackIndex(0, 0)).toBe(0);
  });
});
