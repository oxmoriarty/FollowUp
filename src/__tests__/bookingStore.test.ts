import { beforeEach, describe, expect, it } from 'vitest';
import { createBooking, getBookingByEnquiry, listSlots, resetDemoBookings } from '../../api/_store';

describe('booking store (local fallback)', () => {
  beforeEach(async () => {
    await resetDemoBookings();
  });

  it('lists available demo slots and marks booked slots unavailable', async () => {
    const initial = await listSlots();
    expect(initial.length).toBeGreaterThan(0);
    expect(initial.every((s) => s.available)).toBe(true);

    const targetSlot = initial[0]!;
    const result = await createBooking({
      enquiryId: 'enq_test_1',
      customerName: 'Sarah',
      slotId: targetSlot.id,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.alreadyConfirmed).toBe(false);
      expect(result.booking.priceUsd).toBe(150);
    }

    const after = await listSlots();
    const updatedSlot = after.find((s) => s.id === targetSlot.id);
    expect(updatedSlot?.available).toBe(false);
  });

  it('prevents duplicate bookings for the same enquiryId (idempotent)', async () => {
    const first = await createBooking({
      enquiryId: 'enq_same',
      customerName: 'Sarah',
      slotId: 'slot-tue-1000',
    });
    const second = await createBooking({
      enquiryId: 'enq_same',
      customerName: 'Sarah',
      slotId: 'slot-tue-1400',
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(second.alreadyConfirmed).toBe(true);
      expect(second.booking.id).toBe(first.booking.id);
      expect(second.booking.slotId).toBe('slot-tue-1000');
    }

    const stored = await getBookingByEnquiry('enq_same');
    expect(stored?.slotId).toBe('slot-tue-1000');
  });

  it('rejects booking an already taken slot for a different enquiry', async () => {
    await createBooking({
      enquiryId: 'enq_first',
      customerName: 'Sarah',
      slotId: 'slot-tue-1000',
    });

    const conflict = await createBooking({
      enquiryId: 'enq_second',
      customerName: 'Alex',
      slotId: 'slot-tue-1000',
    });

    expect(conflict.ok).toBe(false);
    if (!conflict.ok) {
      expect(conflict.status).toBe(409);
    }
  });
});
