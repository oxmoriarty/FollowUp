import { createDomainSeededPrng } from './prng';

export interface SyntheticCohortMember {
  index: number;
  identity: string;
  willBook: boolean;
}

/**
 * Generates opaque, PII-free synthetic enquiry identities using the
 * "identity" random stream.
 */
export function generateSyntheticIdentities(
  count: number,
  runId: string,
  seed: string
): string[] {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error('Sample size must be a positive integer.');
  }
  if (!seed.trim()) {
    throw new Error('Seed must be non-empty.');
  }

  const nextUniform = createDomainSeededPrng(seed, 'identity');
  const identities: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const suffix = Math.floor(nextUniform() * 0xffffffff)
      .toString(16)
      .padStart(8, '0');
    identities.push(`syn_${runId}_${String(i + 1).padStart(4, '0')}_${suffix}`);
  }

  return identities;
}

/**
 * Neutral null-effect booking outcome generator.
 * Uses the separate "outcome" random stream and one shared baseline
 * booking probability `baselineProbability` for every synthetic identity.
 *
 * By design, this function accepts NO Flagsmith client, variation key,
 * experiment result, exposure count, or arm-level parameter.
 */
export function generateNeutralBookingOutcomes(
  count: number,
  baselineProbability: number,
  seed: string
): boolean[] {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error('Sample size must be a positive integer.');
  }
  if (
    typeof baselineProbability !== 'number' ||
    Number.isNaN(baselineProbability) ||
    baselineProbability <= 0 ||
    baselineProbability >= 1
  ) {
    throw new Error('Baseline booking probability p must be strictly between 0 and 1.');
  }
  if (!seed.trim()) {
    throw new Error('Seed must be non-empty.');
  }

  const nextUniform = createDomainSeededPrng(seed, 'outcome');
  const outcomes: boolean[] = [];

  for (let i = 0; i < count; i += 1) {
    const draw = nextUniform();
    outcomes.push(draw < baselineProbability);
  }

  return outcomes;
}

/**
 * Pre-generates the full synthetic cohort (identities + outcomes) before
 * any Flagsmith variation lookup is performed.
 */
export function buildNeutralCohort(params: {
  count: number;
  runId: string;
  seed: string;
  baselineProbability: number;
}): SyntheticCohortMember[] {
  const identities = generateSyntheticIdentities(
    params.count,
    params.runId,
    params.seed
  );
  const outcomes = generateNeutralBookingOutcomes(
    params.count,
    params.baselineProbability,
    params.seed
  );

  return identities.map((identity, index) => ({
    index: index + 1,
    identity,
    willBook: outcomes[index]!,
  }));
}
