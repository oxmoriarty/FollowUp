export type PhotographyReason =
  | 'LinkedIn & Personal Branding'
  | 'Family & Milestone Portrait'
  | 'Creative & Editorial Portfolio'
  | 'Event & Celebration Coverage';

export type VariationKey = 'control' | 'personalised';

export type AppStep = 'landing' | 'enquiry' | 'inbox' | 'service' | 'slots' | 'confirmed';

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  reason: PhotographyReason;
  optionalNote: string;
  createdAt: string;
}

export interface AppointmentSlot {
  id: string;
  dateLabel: string;
  timeLabel: string;
  available: boolean;
}

export interface Booking {
  id: string;
  enquiryId: string;
  customerName: string;
  serviceName: string;
  priceUsd: number;
  slotId: string;
  slotDateLabel: string;
  slotTimeLabel: string;
  confirmedAt: string;
  isSynthetic: boolean;
}
