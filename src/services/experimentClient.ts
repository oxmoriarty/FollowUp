import flagsmith from '@flagsmith/flagsmith';
import type { IFlagsmithFeature } from '@flagsmith/flagsmith/types';
import type { VariationKey } from '../types/booking';

export const EXPERIMENT_FLAG_NAME = 'followup_message_experiment';
export const EVENT_BOOKING_STARTED = 'booking_started';
export const EVENT_BOOKING_CONFIRMED = 'booking_confirmed';

export interface ExperimentAssignmentResult {
  variation: VariationKey;
  inExperiment: boolean;
}

const TRACKED_STARTED_KEY = 'followup_started_enquiries_v1';
const TRACKED_CONFIRMED_KEY = 'followup_confirmed_enquiries_v1';

let initPromise: Promise<void> | null = null;
let lastIdentifiedEnquiryId: string | null = null;

function readTrackedSet(storageKey: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function addToTrackedSet(storageKey: string, enquiryId: string): void {
  if (typeof window === 'undefined') return;
  const set = readTrackedSet(storageKey);
  set.add(enquiryId);
  window.localStorage.setItem(storageKey, JSON.stringify([...set]));
}

function getEnvironmentKey(): string {
  const key = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;
  if (!key || typeof key !== 'string' || !key.trim()) {
    throw new Error(
      'Flagsmith environment key is missing. Set VITE_FLAGSMITH_ENVIRONMENT_KEY in your .env file.'
    );
  }
  return key.trim();
}

async function ensureFlagsmithInitialised(): Promise<void> {
  if (flagsmith.initialised) return;
  if (!initPromise) {
    const environmentID = getEnvironmentKey();
    initPromise = flagsmith
      .init({
        environmentID,
        enableEvents: true,
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  await initPromise;
}

function parseVariation(feature: IFlagsmithFeature | null): VariationKey {
  if (!feature || !feature.enabled) {
    throw new Error(
      `Flagsmith flag "${EXPERIMENT_FLAG_NAME}" is disabled or unavailable.`
    );
  }
  const value = feature.value;
  if (value === 'control' || value === 'personalised') {
    return value;
  }
  throw new Error(
    `Flagsmith returned an invalid variation value: ${String(value)}`
  );
}

/**
 * Establishes the opaque enquiry identity in Flagsmith and evaluates
 * `followup_message_experiment` via `getExperimentFlag`, which records
 * `$flag_exposure` when the identity is enrolled in a running experiment.
 * Must only be called when the Simulated Inbox is actually displayed.
 */
export async function identifyAndGetExperimentVariation(
  enquiryId: string
): Promise<ExperimentAssignmentResult> {
  await ensureFlagsmithInitialised();

  if (lastIdentifiedEnquiryId !== enquiryId || flagsmith.identity !== enquiryId) {
    await flagsmith.identify(enquiryId);
    lastIdentifiedEnquiryId = enquiryId;
  }

  const feature = flagsmith.getExperimentFlag(EXPERIMENT_FLAG_NAME);
  const variation = parseVariation(feature);

  return {
    variation,
    inExperiment: Boolean(feature?.experiment?.inExperiment),
  };
}

export function hasTrackedBookingStarted(enquiryId: string): boolean {
  return readTrackedSet(TRACKED_STARTED_KEY).has(enquiryId);
}

export function trackBookingStarted(enquiryId: string): boolean {
  if (hasTrackedBookingStarted(enquiryId)) return false;
  if (!flagsmith.initialised || !flagsmith.eventsEnabled) return false;

  flagsmith.trackEvent(EVENT_BOOKING_STARTED, { identifier: enquiryId });
  addToTrackedSet(TRACKED_STARTED_KEY, enquiryId);
  return true;
}

export function hasTrackedBookingConfirmed(enquiryId: string): boolean {
  return readTrackedSet(TRACKED_CONFIRMED_KEY).has(enquiryId);
}

/**
 * Tracks the primary `booking_confirmed` conversion event and flushes buffered
 * SDK events. Only call after booking persistence has succeeded.
 */
export async function trackBookingConfirmed(enquiryId: string): Promise<{
  sent: boolean;
  warning?: string;
}> {
  if (hasTrackedBookingConfirmed(enquiryId)) {
    return { sent: true };
  }

  if (!flagsmith.initialised || !flagsmith.eventsEnabled) {
    return {
      sent: false,
      warning:
        'Your booking is confirmed, but Flagsmith event tracking was not initialised. The conversion event could not be sent.',
    };
  }

  try {
    flagsmith.trackEvent(EVENT_BOOKING_CONFIRMED, { identifier: enquiryId });
    await flagsmith.flushEvents();
    addToTrackedSet(TRACKED_CONFIRMED_KEY, enquiryId);
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      warning:
        err instanceof Error
          ? `Your booking is confirmed, but flushing the conversion event to Flagsmith failed: ${err.message}`
          : 'Your booking is confirmed, but flushing the conversion event to Flagsmith failed.',
    };
  }
}

export function clearTrackedGuards(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TRACKED_STARTED_KEY);
  window.localStorage.removeItem(TRACKED_CONFIRMED_KEY);
  lastIdentifiedEnquiryId = null;
}

export function resetFlagsmithClientForTests(): void {
  initPromise = null;
  lastIdentifiedEnquiryId = null;
}
