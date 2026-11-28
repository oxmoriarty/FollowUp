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
  portfolioSamples?: PortfolioSample[];
  ctaLabel: string;
}

const PORTFOLIO_SAMPLES_BY_REASON: Record<PhotographyReason, PortfolioSample[]> = {
  'LinkedIn & Personal Branding': [
    {
      src: '/samples/linkedin.jpg',
      alt: 'Prime Studio LinkedIn and personal branding portrait sample 1',
      caption: 'Studio Headshot — Natural Backdrop',
    },
    {
      src: '/samples/linkedin-2.jpg',
      alt: 'Prime Studio LinkedIn and personal branding portrait sample 2',
      caption: 'Creative Director — Window Light',
    },
    {
      src: '/samples/linkedin-3.jpg',
      alt: 'Prime Studio LinkedIn and personal branding portrait sample 3',
      caption: 'Founder Environmental Portrait',
    },
  ],
  'Family & Milestone Portrait': [
    {
      src: '/samples/family.jpg',
      alt: 'Prime Studio family and milestone portrait sample 1',
      caption: 'Multi-Generational Studio Portrait',
    },
    {
      src: '/samples/family-2.jpg',
      alt: 'Prime Studio family and milestone portrait sample 2',
      caption: 'Candid Daylight Family Session',
    },
    {
      src: '/samples/family-3.jpg',
      alt: 'Prime Studio family and milestone portrait sample 3',
      caption: 'Milestone Anniversary Portrait',
    },
  ],
  'Creative & Editorial Portfolio': [
    {
      src: '/samples/editorial.jpg',
      alt: 'Prime Studio creative and editorial portrait sample 1',
      caption: 'Architectural Studio Lookbook',
    },
    {
      src: '/samples/editorial-2.jpg',
      alt: 'Prime Studio creative and editorial portrait sample 2',
      caption: 'Full-Length Editorial Styling',
    },
    {
      src: '/samples/editorial-3.jpg',
      alt: 'Prime Studio creative and editorial portrait sample 3',
      caption: 'Monochrome Fine-Art Portrait',
    },
  ],
  'Event & Celebration Coverage': [
    {
      src: '/samples/event.jpg',
      alt: 'Prime Studio event and celebration photography sample 1',
      caption: 'Evening Gallery Reception Coverage',
    },
  ],
};

/**
 * Generates the follow-up message for a given variation.
 * Control delivers a generic text follow-up; Personalised delivers copy
 * referencing customer-supplied enquiry details alongside a browsable
 * Prime Studio portfolio gallery for their selected session type.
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
      `${detailSentence} Browse a few recent ${enquiry.reason} sessions from our studio below, then review the session details and choose a convenient slot.`,
    ],
    portfolioSamples: PORTFOLIO_SAMPLES_BY_REASON[enquiry.reason],
    ctaLabel: 'Review Session & Available Slots',
  };
}
