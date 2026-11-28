import type { Enquiry, PhotographyReason } from '../types/booking';

const ENQUIRY_STORAGE_KEY = 'followup_active_enquiry_v1';

export function generateOpaqueEnquiryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `enq_${crypto.randomUUID()}`;
  }
  return `enq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createEnquiryRecord(input: {
  name: string;
  email: string;
  reason: PhotographyReason;
  optionalNote?: string;
}): Enquiry {
  const enquiry: Enquiry = {
    id: generateOpaqueEnquiryId(),
    name: input.name.trim(),
    email: input.email.trim(),
    reason: input.reason,
    optionalNote: (input.optionalNote ?? '').trim(),
    createdAt: new Date().toISOString(),
  };

  persistEnquiry(enquiry);
  return enquiry;
}

export function persistEnquiry(enquiry: Enquiry): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiry));
}

export function loadPersistedEnquiry(): Enquiry | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<Enquiry>;
    if (!parsed.id || !parsed.name || !parsed.reason) {
      return null;
    }
    return {
      id: parsed.id,
      name: parsed.name,
      email: parsed.email ?? '',
      reason: parsed.reason,
      optionalNote: parsed.optionalNote ?? '',
      createdAt: parsed.createdAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearPersistedEnquiry(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ENQUIRY_STORAGE_KEY);
}
