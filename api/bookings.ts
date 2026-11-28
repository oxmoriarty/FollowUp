import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createBooking, getBookingByEnquiry, resetDemoBookings } from './_store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === 'GET') {
      const enquiryId = typeof req.query.enquiryId === 'string' ? req.query.enquiryId : '';
      if (!enquiryId) {
        res.status(400).json({ error: 'enquiryId query parameter is required.' });
        return;
      }
      const booking = await getBookingByEnquiry(enquiryId);
      res.status(200).json({ booking });
      return;
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {});
      const result = await createBooking({
        enquiryId: String(body.enquiryId ?? ''),
        customerName: String(body.customerName ?? ''),
        slotId: String(body.slotId ?? ''),
        isSynthetic: Boolean(body.isSynthetic),
      });

      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }

      res.status(result.alreadyConfirmed ? 200 : 201).json({
        booking: result.booking,
        alreadyConfirmed: result.alreadyConfirmed,
      });
      return;
    }

    if (req.method === 'DELETE') {
      await resetDemoBookings();
      res.status(200).json({ reset: true });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Booking persistence error.',
    });
  }
}
