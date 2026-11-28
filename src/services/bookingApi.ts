import type { AppointmentSlot, Booking } from '../types/booking';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      response.ok
        ? 'Received an unexpected non-JSON response from the booking service.'
        : `Booking service error (${response.status}): ${text.slice(0, 120)}`
    );
  }
}

export async function fetchAvailableSlots(): Promise<AppointmentSlot[]> {
  const response = await fetch('/api/slots');
  const data = await parseJsonResponse<{ slots?: AppointmentSlot[]; error?: string }>(
    response
  );
  if (!response.ok || !data.slots) {
    throw new Error(data.error || 'Unable to load appointment slots.');
  }
  return data.slots;
}

export async function fetchExistingBooking(enquiryId: string): Promise<Booking | null> {
  const response = await fetch(
    `/api/bookings?enquiryId=${encodeURIComponent(enquiryId)}`
  );
  const data = await parseJsonResponse<{ booking?: Booking | null; error?: string }>(
    response
  );
  if (!response.ok) {
    throw new Error(data.error || 'Unable to check existing booking.');
  }
  return data.booking ?? null;
}

export async function persistBooking(input: {
  enquiryId: string;
  customerName: string;
  slotId: string;
}): Promise<{ booking: Booking; alreadyConfirmed: boolean }> {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{
    booking?: Booking;
    alreadyConfirmed?: boolean;
    error?: string;
  }>(response);
  if (!response.ok || !data.booking) {
    throw new Error(data.error || 'Failed to persist booking.');
  }
  return {
    booking: data.booking,
    alreadyConfirmed: Boolean(data.alreadyConfirmed),
  };
}

export async function resetDemoSlots(): Promise<void> {
  const response = await fetch('/api/bookings', { method: 'DELETE' });
  if (!response.ok) {
    throw new Error('Unable to reset demo slots.');
  }
}
