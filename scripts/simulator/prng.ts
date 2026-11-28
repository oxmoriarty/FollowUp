import { createHash } from 'node:crypto';

/**
 * Deterministic, domain-separated PRNG stream.
 * Derives a 32-bit initial state from SHA-256(seed + ":" + domain)
 * and advances via Mulberry32.
 */
export function createDomainSeededPrng(seed: string, domain: string): () => number {
  const hash = createHash('sha256').update(`${seed}:${domain}`).digest();
  let state = hash.readUInt32LE(0) >>> 0;

  return function nextUniform(): number {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PRNG_METHOD = 'sha256-domain-mulberry32-v1';
