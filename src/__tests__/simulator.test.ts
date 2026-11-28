import { describe, expect, it, vi } from 'vitest';
import {
  buildNeutralCohort,
  generateNeutralBookingOutcomes,
  generateSyntheticIdentities,
} from '../../scripts/simulator/neutralModel';
import { createDomainSeededPrng, PRNG_METHOD } from '../../scripts/simulator/prng';
import {
  createLocalSyntheticPersister,
  EVENT_BOOKING_CONFIRMED,
  EXPERIMENT_FLAG_NAME,
  runNeutralSimulation,
  type PreRunManifest,
  type SimulatorFlagsmithClient,
} from '../../scripts/simulator/runner';

function makeApprovedManifest(overrides?: Partial<PreRunManifest>): PreRunManifest {
  return {
    runId: 'test_run_01',
    seed: 'neutral-seed-2026',
    sampleSize: 20,
    baselineProbability: 0.35,
    prngMethod: PRNG_METHOD,
    simulatorVersion: '1.0.0',
    flagsmithProject: 'FollowUp',
    flagsmithEnvironment: 'Development',
    experimentFlag: EXPERIMENT_FLAG_NAME,
    approved: true,
    approvedAt: '2026-11-28T09:00:00.000Z',
    label: 'SYNTHETIC',
    ...overrides,
  };
}

describe('neutral synthetic simulator', () => {
  it('uses separate domain-seeded streams for identities and outcomes', () => {
    const idStream = createDomainSeededPrng('same-seed', 'identity');
    const outcomeStream = createDomainSeededPrng('same-seed', 'outcome');
    expect(idStream()).not.toBe(outcomeStream());
  });

  it('reproduces identical identities and outcomes for the same seed and inputs', () => {
    const a = buildNeutralCohort({
      count: 30,
      runId: 'run_a',
      seed: 'fixed-seed-1',
      baselineProbability: 0.4,
    });
    const b = buildNeutralCohort({
      count: 30,
      runId: 'run_a',
      seed: 'fixed-seed-1',
      baselineProbability: 0.4,
    });
    expect(a).toEqual(b);

    const differentSeed = buildNeutralCohort({
      count: 30,
      runId: 'run_a',
      seed: 'fixed-seed-2',
      baselineProbability: 0.4,
    });
    expect(differentSeed.map((m) => m.identity)).not.toEqual(a.map((m) => m.identity));
  });

  it('generates opaque PII-free synthetic identities', () => {
    const ids = generateSyntheticIdentities(5, 'run_demo', 'seed_x');
    expect(new Set(ids).size).toBe(5);
    for (const id of ids) {
      expect(id).toMatch(/^syn_run_demo_\d{4}_[0-9a-f]{8}$/);
    }
  });

  it('rejects invalid baseline probability values', () => {
    expect(() => generateNeutralBookingOutcomes(10, 0, 'seed')).toThrow();
    expect(() => generateNeutralBookingOutcomes(10, 1, 'seed')).toThrow();
    expect(() => generateNeutralBookingOutcomes(10, -0.2, 'seed')).toThrow();
  });

  it('refuses to run without explicit manifest approval', async () => {
    const unapproved = makeApprovedManifest({ approved: false, approvedAt: '' });
    const mockClient: SimulatorFlagsmithClient = {
      getExperimentFlag: vi.fn(),
      trackEvent: vi.fn(),
      close: vi.fn(async () => {}),
    };

    await expect(
      runNeutralSimulation({
        manifest: unapproved,
        flagsmithClient: mockClient,
        persistBooking: createLocalSyntheticPersister(),
      })
    ).rejects.toThrow(/not approved/i);
    expect(mockClient.getExperimentFlag).not.toHaveBeenCalled();
  });

  it('produces identical booking outcomes regardless of returned Flagsmith variations', async () => {
    const manifest = makeApprovedManifest({ sampleSize: 25 });

    const runWithPattern = async (pattern: 'all-control' | 'all-personalised' | 'alternating') => {
      const bookedIdentities: string[] = [];
      let callCount = 0;

      const client: SimulatorFlagsmithClient = {
        getExperimentFlag: vi.fn(async () => {
          callCount += 1;
          const value =
            pattern === 'all-control'
              ? 'control'
              : pattern === 'all-personalised'
                ? 'personalised'
                : callCount % 2 === 0
                  ? 'personalised'
                  : 'control';
          return { enabled: true, value, inExperiment: true };
        }),
        trackEvent: vi.fn((event, opts) => {
          if (event === EVENT_BOOKING_CONFIRMED) {
            bookedIdentities.push(opts.identifier);
          }
        }),
        close: vi.fn(async () => {}),
      };

      const res = await runNeutralSimulation({
        manifest,
        flagsmithClient: client,
        persistBooking: createLocalSyntheticPersister(),
      });

      expect(client.close).toHaveBeenCalledTimes(1);
      return { bookedIdentities, diagnostics: res.diagnostics };
    };

    const r1 = await runWithPattern('all-control');
    const r2 = await runWithPattern('all-personalised');
    const r3 = await runWithPattern('alternating');

    expect(r1.bookedIdentities).toEqual(r2.bookedIdentities);
    expect(r2.bookedIdentities).toEqual(r3.bookedIdentities);
    expect(r1.diagnostics.label).toBe('SYNTHETIC');
    expect(r1.diagnostics.flushedAndClosed).toBe(true);
  });

  it('does not send booking_confirmed when synthetic booking persistence fails', async () => {
    const manifest = makeApprovedManifest({ sampleSize: 10, baselineProbability: 0.99 });
    const tracked: string[] = [];

    const client: SimulatorFlagsmithClient = {
      getExperimentFlag: vi.fn(async () => ({
        enabled: true,
        value: 'control',
        inExperiment: true,
      })),
      trackEvent: vi.fn((event) => {
        tracked.push(event);
      }),
      close: vi.fn(async () => {}),
    };

    const failingPersister = vi.fn(async () => {
      throw new Error('Disk full');
    });

    const { diagnostics, bookings } = await runNeutralSimulation({
      manifest,
      flagsmithClient: client,
      persistBooking: failingPersister,
    });

    expect(bookings).toHaveLength(0);
    expect(tracked.filter((e) => e === EVENT_BOOKING_CONFIRMED)).toHaveLength(0);
    expect(diagnostics.persistedSyntheticBookings).toBe(0);
    expect(diagnostics.conversionEventsQueued).toBe(0);
    expect(diagnostics.failedEnquiries).toBeGreaterThan(0);
    expect(client.close).toHaveBeenCalledTimes(1);
  });
});
