import type { VariationKey } from '../types/booking';

export interface ExperimentAssignmentResult {
  variation: VariationKey;
  isLiveExperiment: boolean;
  fixtureNotice: string;
}

const TRACKED_STARTED_KEY = 'followup_started_enquiries_v1';
const TRACKED_CONFIRMED_KEY = 'followup_confirmed_enquiries_v1';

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

/**
 * Phase 3 explicit non-experiment development fixture.
 * Never performs random A/B assignment and never emits Flagsmith exposures
 * or conversions. Replaced by live @flagsmith/flagsmith integration in Phase 5.
 */
export async function getDevFixtureAssignment(): Promise<ExperimentAssignmentResult> {
  return {
    variation: 'control',
    isLiveExperiment: false,
    fixtureNotice:
      'Non-experiment development fixture active (Flagsmith not yet wired). No exposures or conversions are sent.',
  };
}

export function hasTrackedBookingStarted(enquiryId: string): boolean {
  return readTrackedSet(TRACKED_STARTED_KEY).has(enquiryId);
}

export function markBookingStartedLocal(enquiryId: string): boolean {
  if (hasTrackedBookingStarted(enquiryId)) return false;
  addToTrackedSet(TRACKED_STARTED_KEY, enquiryId);
  return true;
}

export function hasTrackedBookingConfirmed(enquiryId: string): boolean {
  return readTrackedSet(TRACKED_CONFIRMED_KEY).has(enquiryId);
}

export function markBookingConfirmedLocal(enquiryId: string): boolean {
  if (hasTrackedBookingConfirmed(enquiryId)) return false;
  addToTrackedSet(TRACKED_CONFIRMED_KEY, enquiryId);
  return true;
}

export function clearTrackedGuards(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TRACKED_STARTED_KEY);
  window.localStorage.removeItem(TRACKED_CONFIRMED_KEY);
}
