// Seeded pseudo-random numbers for the search benchmark. Never used by the simulation itself.

// mulberry32: small, fast, deterministic 32-bit generator. Returns a function giving [0, 1).
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Derive an independent sub-seed from a parent seed and a stream number.
// Stream 1 is ACO, stream 2 is the random baseline (see docs/simulation.md).
export function subSeed(parent, stream) {
  let h = (parent ^ Math.imul(stream, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export const STREAM_ACO = 1;
export const STREAM_RANDOM = 2;
