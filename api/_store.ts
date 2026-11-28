import { Redis } from '@upstash/redis';
import { DEMO_SLOTS, FIXED_PRICE_USD, SERVICE_NAME } from '../src/config/studio.js';
import type { AppointmentSlot, Booking } from '../src/types/booking.js';

const BOOKINGS_HASH_KEY = 'followup:bookings:by_enquiry';
const TAKEN_SLOTS_SET_KEY = 'followup:slots:taken';

// Local in-memory fallback for `vite dev` when Upstash env vars are not yet set.
const memoryBookings = new Map<string, Booking>();
const memoryTakenSlots = new Set<string>();

function getRedisClient(): Redis | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.UPSTASH_REDIS_REST_KV_REST_API_URL ||
    process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN ||
    process.env.KV_REST_API_TOKEN;

  if (url && token) {
    return new Redis({ url, token });
  }
  return null;
}

export async function listSlots(): Promise<AppointmentSlot[]> {
  const redis = getRedisClient();
  const taken = redis
    ? new Set(await redis.smembers<string[]>(TAKEN_SLOTS_SET_KEY))
    : memoryTakenSlots;

  return DEMO_SLOTS.map((slot) => ({
    ...slot,
    available: !taken.has(slot.id),
  }));
}

export async function getBookingByEnquiry(enquiryId: string): Promise<Booking | null> {
  const redis = getRedisClient();
  if (redis) {
    const existing = await redis.hget<Booking>(BOOKINGS_HASH_KEY, enquiryId);
    return existing ?? null;
  }
  return memoryBookings.get(enquiryId) ?? null;
}

export interface CreateBookingInput {
  enquiryId: string;
  customerName: string;
  slotId: string;
  isSynthetic?: boolean;
}

export type CreateBookingResult =
  | { ok: true; booking: Booking; alreadyConfirmed: boolean }
  | { ok: false; status: number; error: string };

export async function createBooking(input: CreateBookingInput): Promise<CreateBookingResult> {
  const enquiryId = input.enquiryId.trim();
  const customerName = input.customerName.trim();
  const slotId = input.slotId.trim();

  if (!enquiryId || !customerName || !slotId) {
    return { ok: false, status: 400, error: 'Missing required booking fields.' };
  }

  const slot = DEMO_SLOTS.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, status: 404, error: 'Selected appointment slot does not exist.' };
  }

  // Idempotency guard: return existing booking if this enquiry already confirmed one.
  const existing = await getBookingByEnquiry(enquiryId);
  if (existing) {
    return { ok: true, booking: existing, alreadyConfirmed: true };
  }

  const redis = getRedisClient();
  const isSynthetic = Boolean(input.isSynthetic);

  if (redis) {
    if (!isSynthetic) {
      const added = await redis.sadd(TAKEN_SLOTS_SET_KEY, slotId);
      if (added === 0) {
        return {
          ok: false,
          status: 409,
          error: 'That appointment slot has just been booked. Please choose another slot.',
        };
      }
    }

    const booking: Booking = {
      id: `bk_${crypto.randomUUID()}`,
      enquiryId,
      customerName,
      serviceName: SERVICE_NAME,
      priceUsd: FIXED_PRICE_USD,
      slotId: slot.id,
      slotDateLabel: slot.dateLabel,
      slotTimeLabel: slot.timeLabel,
      confirmedAt: new Date().toISOString(),
      isSynthetic,
    };

    await redis.hset(BOOKINGS_HASH_KEY, { [enquiryId]: booking });
    return { ok: true, booking, alreadyConfirmed: false };
  }

  // Local in-memory dev store
  if (!isSynthetic) {
    if (memoryTakenSlots.has(slotId)) {
      return {
        ok: false,
        status: 409,
        error: 'That appointment slot has just been booked. Please choose another slot.',
      };
    }
    memoryTakenSlots.add(slotId);
  }

  const booking: Booking = {
    id: `bk_${crypto.randomUUID()}`,
    enquiryId,
    customerName,
    serviceName: SERVICE_NAME,
    priceUsd: FIXED_PRICE_USD,
    slotId: slot.id,
    slotDateLabel: slot.dateLabel,
    slotTimeLabel: slot.timeLabel,
    confirmedAt: new Date().toISOString(),
    isSynthetic,
  };

  memoryBookings.set(enquiryId, booking);
  return { ok: true, booking, alreadyConfirmed: false };
}

export async function resetDemoBookings(): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    await redis.del(BOOKINGS_HASH_KEY, TAKEN_SLOTS_SET_KEY);
    return;
  }
  memoryBookings.clear();
  memoryTakenSlots.clear();
}
