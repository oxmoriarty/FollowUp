import { BRAND_NAME, SERVICE_NAME } from '../config/studio';
import type { Enquiry, PhotographyReason, VariationKey } from '../types/booking';

export interface PortfolioSample {
  src: string;
  alt: string;
  caption: string;
}

export interface FollowUpMessage {
  subject: string;
  sender: string;
  bodyParagraphs: string[];
  portfolioSample?: PortfolioSample;
  ctaLabel: string;
}

const PORTFOLIO_SAMPLES_BY_REASON: Record<PhotographyReason, PortfolioSample> = {
  'LinkedIn & Personal Branding': {
    src: '/samples/linkedin.jpg',
    alt: 'Prime Studio LinkedIn and personal branding portrait sample',
    caption: 'Recent LinkedIn & Personal Branding session by Prime Studio',
  },
  'Family & Milestone Portrait': {
    src: '/samples/family.jpg',
    alt: 'Prime Studio family and milestone portrait sample',
    caption: 'Recent Family & Milestone Portrait session by Prime Studio',
  },
  'Creative & Editorial Portfolio': {
    src: '/samples/editorial.jpg',
    alt: 'Prime Studio creative and editorial portrait sample',
    caption: 'Recent Creative & Editorial Portfolio session by Prime Studio',
  },
  'Event & Celebration Coverage': {
    src: '/samples/event.jpg',
    alt: 'Prime Studio event and celebration photography sample',
    caption: 'Recent Event & Celebration Coverage by Prime Studio',
  },
};

/**
 * Generates the follow-up message for a given variation.
 * Control delivers a generic text follow-up; Personalised delivers copy
 * referencing customer-supplied enquiry details alongside a matching
 * Prime Studio portfolio sample for their selected session type.
 */
export function buildFollowUpMessage(
  variation: VariationKey,
  enquiry: Enquiry
): FollowUpMessage {
  const customerName = enquiry.name.trim() || 'there';

  if (variation === 'control') {
    return {
      sender: `${BRAND_NAME} Bookings`,
      subject: `Following up on your ${SERVICE_NAME} enquiry`,
      bodyParagraphs: [
        `Hello ${customerName}, thank you for your interest in ${BRAND_NAME}. We're following up on your enquiry about a ${SERVICE_NAME}.`,
        `We'd be happy to help you book a session at a time that works for you. You can review the session details and choose an available appointment slot below.`,
      ],
      ctaLabel: 'Review Session & Available Slots',
    };
  }

  const trimmedNote = enquiry.optionalNote.trim();
  const detailSentence = trimmedNote
    ? `You also shared: "${trimmedNote}" — we'll make sure the session is tailored around what you're looking for.`
    : `We'll tailor the session around your ${enquiry.reason} goals so you get the right shots.`;

  return {
    sender: `${BRAND_NAME} Bookings`,
    subject: `Your ${enquiry.reason} session at ${BRAND_NAME}`,
    bodyParagraphs: [
      `Hello ${customerName}, thanks for enquiring about a ${SERVICE_NAME} for your ${enquiry.reason}.`,
      `${detailSentence} Below is a recent sample from a similar session—you can review the session details and choose a convenient appointment slot whenever you're ready.`,
    ],
    portfolioSample: PORTFOLIO_SAMPLES_BY_REASON[enquiry.reason],
    ctaLabel: 'Review Session & Available Slots',
  };
}
