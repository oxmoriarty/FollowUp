import type { AppointmentSlot, PhotographyReason } from '../types/booking';

export const BRAND_NAME = 'Prime Studio';
export const PRODUCT_NAME = 'FollowUp';
export const SERVICE_NAME = 'Professional Photography Session';
export const TAGLINE = 'Your world, our lens.';
export const FIXED_PRICE_USD = 150;

export const PHOTOGRAPHY_REASONS: PhotographyReason[] = [
  'LinkedIn & Personal Branding',
  'Family & Milestone Portrait',
  'Creative & Editorial Portfolio',
  'Event & Celebration Coverage',
];

export const SAMPLE_ENQUIRIES = [
  {
    name: 'Sarah',
    email: 'sarah.jenkins@example.com',
    reason: 'LinkedIn & Personal Branding' as PhotographyReason,
    optionalNote:
      'Looking for polished, natural headshots that represent me well for my updated profile.',
  },
  {
    name: 'Marcus',
    email: 'marcus.cole@example.com',
    reason: 'Family & Milestone Portrait' as PhotographyReason,
    optionalNote:
      'Celebrating our parents’ anniversary and hoping for warm, candid studio portraits.',
  },
  {
    name: 'Elena',
    email: 'elena.vance@example.com',
    reason: 'Creative & Editorial Portfolio' as PhotographyReason,
    optionalNote:
      'Building a clean editorial lookbook for my design studio launch.',
  },
  {
    name: 'David',
    email: 'david.okafor@example.com',
    reason: 'Event & Celebration Coverage' as PhotographyReason,
    optionalNote: '',
  },
];

export const SAMPLE_ENQUIRY = SAMPLE_ENQUIRIES[0];

export const DEMO_SLOTS: AppointmentSlot[] = [
  { id: 'slot-tue-1000', dateLabel: 'Tue, Dec 1', timeLabel: '10:00 AM', available: true },
  { id: 'slot-tue-1400', dateLabel: 'Tue, Dec 1', timeLabel: '2:00 PM', available: true },
  { id: 'slot-wed-1100', dateLabel: 'Wed, Dec 2', timeLabel: '11:00 AM', available: true },
  { id: 'slot-thu-1530', dateLabel: 'Thu, Dec 3', timeLabel: '3:30 PM', available: true },
  { id: 'slot-fri-0930', dateLabel: 'Fri, Dec 4', timeLabel: '9:30 AM', available: true },
  { id: 'slot-sat-1300', dateLabel: 'Sat, Dec 5', timeLabel: '1:00 PM', available: true },
];
