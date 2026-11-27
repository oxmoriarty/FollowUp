import { BRAND_NAME, SERVICE_NAME } from '../config/studio';
import type { Enquiry, VariationKey } from '../types/booking';

export interface FollowUpMessage {
  subject: string;
  sender: string;
  bodyParagraphs: string[];
  ctaLabel: string;
}

/**
 * Generates the follow-up message copy for a given variation.
 * Layout, sender, subject structure, and CTA remain identical across variants;
 * only the message text differs. Personalised copy uses only facts supplied
 * by the customer in their enquiry.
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
      `${detailSentence} You can review the session details and choose a convenient appointment slot below.`,
    ],
    ctaLabel: 'Review Session & Available Slots',
  };
}
