import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEMO_SLOTS, FIXED_PRICE_USD, SERVICE_NAME } from '../../src/config/studio';
import { buildNeutralCohort, type SyntheticCohortMember } from './neutralModel';
import { PRNG_METHOD } from './prng';

export const EXPERIMENT_FLAG_NAME = 'followup_message_experiment';
export const EVENT_BOOKING_STARTED = 'booking_started';
export const EVENT_BOOKING_CONFIRMED = 'booking_confirmed';

export interface PreRunManifest {
  runId: string;
  seed: string;
  sampleSize: number;
  baselineProbability: number;
  prngMethod: string;
  simulatorVersion: string;
  flagsmithProject: string;
  flagsmithEnvironment: string;
  experimentFlag: string;
  approved: boolean;
  approvedAt: string;
  label: 'SYNTHETIC';
}

export interface SimulatorFlagEvaluation {
  enabled: boolean;
  value: string | number | boolean | null | undefined;
  inExperiment: boolean;
}

export interface SimulatorFlagsmithClient {
  getExperimentFlag(
    featureName: string,
    identifier: string
  ): Promise<SimulatorFlagEvaluation>;
  trackEvent(
    event: string,
    opts: { identifier: string }
  ): void;
  close(): Promise<void>;
}

export interface SyntheticBookingRecord {
  id: string;
  enquiryId: string;
  serviceName: string;
  priceUsd: number;
  slotId: string;
  confirmedAt: string;
  isSynthetic: true;
  label: 'SYNTHETIC';
}

export type BookingPersister = (
  member: SyntheticCohortMember
) => Promise<SyntheticBookingRecord>;

export interface SimulationDiagnostics {
  label: 'SYNTHETIC';
  runId: string;
  seed: string;
  plannedEnquiries: number;
  processedEnquiries: number;
  failedEnquiries: number;
  flagsmithAssignments: {
    control: number;
    personalised: number;
    otherOrInvalid: number;
  };
  enrolledInExperimentCount: number;
  preGeneratedBookingOutcomes: number;
  persistedSyntheticBookings: number;
  conversionEventsQueued: number;
  flushedAndClosed: boolean;
  failures: Array<{ identity: string; reason: string }>;
  note: string;
}

export function validateManifest(manifest: PreRunManifest): void {
  if (manifest.label !== 'SYNTHETIC') {
    throw new Error('Manifest must be labelled SYNTHETIC.');
  }
  if (!manifest.approved || !manifest.approvedAt.trim()) {
    throw new Error(
      'Simulation manifest is not approved. Explicit user approval of sampleSize, seed, and baselineProbability is required before running.'
    );
  }
  if (!manifest.runId.trim() || !manifest.seed.trim()) {
    throw new Error('Manifest runId and seed are required.');
  }
  if (!Number.isInteger(manifest.sampleSize) || manifest.sampleSize <= 0) {
    throw new Error('Manifest sampleSize must be a positive integer.');
  }
  if (
    typeof manifest.baselineProbability !== 'number' ||
    Number.isNaN(manifest.baselineProbability) ||
    manifest.baselineProbability <= 0 ||
    manifest.baselineProbability >= 1
  ) {
    throw new Error('Manifest baselineProbability must be strictly between 0 and 1.');
  }
}

export async function runNeutralSimulation(params: {
  manifest: PreRunManifest;
  flagsmithClient: SimulatorFlagsmithClient;
  persistBooking: BookingPersister;
  outputDir?: string;
  trackBookingStartedEvent?: boolean;
}): Promise<{
  diagnostics: SimulationDiagnostics;
  bookings: SyntheticBookingRecord[];
}> {
  const { manifest, flagsmithClient, persistBooking } = params;
  validateManifest(manifest);

  // Step 1: Pre-generate ALL synthetic identities and neutral booking outcomes
  // BEFORE any Flagsmith assignment call is made.
  const cohort = buildNeutralCohort({
    count: manifest.sampleSize,
    runId: manifest.runId,
    seed: manifest.seed,
    baselineProbability: manifest.baselineProbability,
  });

  const bookings: SyntheticBookingRecord[] = [];
  const failures: Array<{ identity: string; reason: string }> = [];

  let processedEnquiries = 0;
  let controlCount = 0;
  let personalisedCount = 0;
  let otherOrInvalidCount = 0;
  let enrolledCount = 0;
  let conversionEventsQueued = 0;

  try {
    for (const member of cohort) {
      let evaluation: SimulatorFlagEvaluation;
      try {
        // Step 2: Query Flagsmith for actual variation & record exposure at simulated display.
        evaluation = await flagsmithClient.getExperimentFlag(
          manifest.experimentFlag,
          member.identity
        );
      } catch (err) {
        failures.push({
          identity: member.identity,
          reason: err instanceof Error ? err.message : 'Flagsmith assignment failed',
        });
        continue;
      }

      if (!evaluation.enabled || (evaluation.value !== 'control' && evaluation.value !== 'personalised')) {
        otherOrInvalidCount += 1;
        failures.push({
          identity: member.identity,
          reason: `Invalid or disabled variation returned: ${String(evaluation.value)}`,
        });
        continue;
      }

      processedEnquiries += 1;
      if (evaluation.value === 'control') {
        controlCount += 1;
      } else {
        personalisedCount += 1;
      }
      if (evaluation.inExperiment) {
        enrolledCount += 1;
      }

      if (params.trackBookingStartedEvent) {
        flagsmithClient.trackEvent(EVENT_BOOKING_STARTED, {
          identifier: member.identity,
        });
      }

      // Step 3: Execute pre-generated neutral outcome AFTER exposure.
      if (member.willBook) {
        try {
          const booking = await persistBooking(member);
          bookings.push(booking);
          flagsmithClient.trackEvent(EVENT_BOOKING_CONFIRMED, {
            identifier: member.identity,
          });
          conversionEventsQueued += 1;
        } catch (err) {
          failures.push({
            identity: member.identity,
            reason: err instanceof Error ? err.message : 'Synthetic booking persistence failed',
          });
        }
      }
    }
  } finally {
    await flagsmithClient.close();
  }

  const diagnostics: SimulationDiagnostics = {
    label: 'SYNTHETIC',
    runId: manifest.runId,
    seed: manifest.seed,
    plannedEnquiries: manifest.sampleSize,
    processedEnquiries,
    failedEnquiries: failures.length,
    flagsmithAssignments: {
      control: controlCount,
      personalised: personalisedCount,
      otherOrInvalid: otherOrInvalidCount,
    },
    enrolledInExperimentCount: enrolledCount,
    preGeneratedBookingOutcomes: cohort.filter((m) => m.willBook).length,
    persistedSyntheticBookings: bookings.length,
    conversionEventsQueued,
    flushedAndClosed: true,
    failures,
    note:
      'SYNTHETIC diagnostics only. Neutral null-effect model assumes no treatment effect; Flagsmith owns authoritative experiment results.',
  };

  if (params.outputDir) {
    mkdirSync(params.outputDir, { recursive: true });
    writeFileSync(
      join(params.outputDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2),
      'utf8'
    );
    writeFileSync(
      join(params.outputDir, 'bookings.json'),
      JSON.stringify(bookings, null, 2),
      'utf8'
    );
    writeFileSync(
      join(params.outputDir, 'diagnostics.json'),
      JSON.stringify(diagnostics, null, 2),
      'utf8'
    );
  }

  return { diagnostics, bookings };
}

export function createLocalSyntheticPersister(): BookingPersister {
  return async (member: SyntheticCohortMember): Promise<SyntheticBookingRecord> => {
    const slot = DEMO_SLOTS[(member.index - 1) % DEMO_SLOTS.length]!;
    return {
      id: `syn_bk_${member.identity}`,
      enquiryId: member.identity,
      serviceName: SERVICE_NAME,
      priceUsd: FIXED_PRICE_USD,
      slotId: slot.id,
      confirmedAt: new Date().toISOString(),
      isSynthetic: true,
      label: 'SYNTHETIC',
    };
  };
}

export function createDefaultManifestTemplate(): PreRunManifest {
  return {
    runId: `run_${new Date().toISOString().replace(/[:.]/g, '-')}`,
    seed: '',
    sampleSize: 0,
    baselineProbability: 0,
    prngMethod: PRNG_METHOD,
    simulatorVersion: '1.0.0',
    flagsmithProject: 'FollowUp',
    flagsmithEnvironment: 'Development',
    experimentFlag: EXPERIMENT_FLAG_NAME,
    approved: false,
    approvedAt: '',
    label: 'SYNTHETIC',
  };
}
