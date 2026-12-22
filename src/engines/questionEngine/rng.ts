/** Small deterministic random helpers (mulberry32) so assessments can be reproduced in tests. */

export type Rng = () => number;

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

/** mulberry32 — fast, decent quality, deterministic for a given seed. */
export function createRng(seed: number = randomSeed()): Rng {
  let state = seed >>> 0;
  return function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRandom<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('Cannot pick from an empty list');
  return items[Math.floor(rng() * items.length)];
}

/** Fisher–Yates copy — never mutates the input. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function pickWeighted<T extends { weight: number }>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('Cannot pick from an empty list');
  const total = items.reduce((sum, item) => sum + Math.max(0, item.weight), 0);
  if (total <= 0) return pickRandom(rng, items);
  let ticket = rng() * total;
  for (const item of items) {
    ticket -= Math.max(0, item.weight);
    if (ticket <= 0) return item;
  }
  return items[items.length - 1];
}

/** Weighted sampling without replacement, returned in draw order. */
export function sampleWeighted<T extends { weight: number }>(
  rng: Rng,
  items: readonly T[],
  count: number,
): T[] {
  const available = items.slice();
  const picked: T[] = [];
  while (picked.length < count && available.length > 0) {
    const item = pickWeighted(rng, available);
    available.splice(available.indexOf(item), 1);
    picked.push(item);
  }
  return picked;
}
