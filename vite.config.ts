import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createBooking, getBookingByEnquiry, listSlots, resetDemoBookings } from './api/_store';

function localBookingApiPlugin(): Plugin {
  return {
    name: 'followup-local-booking-api',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const url = req.url ?? '';
        if (!url.startsWith('/api/')) {
          next();
          return;
        }

        const parsedUrl = new URL(url, 'http://localhost');
        res.setHeader('Content-Type', 'application/json');

        try {
          if (parsedUrl.pathname === '/api/slots' && req.method === 'GET') {
            const slots = await listSlots();
            res.statusCode = 200;
            res.end(JSON.stringify({ slots }));
            return;
          }

          if (parsedUrl.pathname === '/api/bookings') {
            if (req.method === 'GET') {
              const enquiryId = parsedUrl.searchParams.get('enquiryId') ?? '';
              if (!enquiryId) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'enquiryId query parameter is required.' }));
                return;
              }
              const booking = await getBookingByEnquiry(enquiryId);
              res.statusCode = 200;
              res.end(JSON.stringify({ booking }));
              return;
            }

            if (req.method === 'POST') {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              }
              const raw = Buffer.concat(chunks).toString('utf8');
              const body = raw ? JSON.parse(raw) : {};
              const result = await createBooking({
                enquiryId: String(body.enquiryId ?? ''),
                customerName: String(body.customerName ?? ''),
                slotId: String(body.slotId ?? ''),
                isSynthetic: Boolean(body.isSynthetic),
              });

              if (!result.ok) {
                res.statusCode = result.status;
                res.end(JSON.stringify({ error: result.error }));
                return;
              }

              res.statusCode = result.alreadyConfirmed ? 200 : 201;
              res.end(
                JSON.stringify({
                  booking: result.booking,
                  alreadyConfirmed: result.alreadyConfirmed,
                })
              );
              return;
            }

            if (req.method === 'DELETE') {
              await resetDemoBookings();
              res.statusCode = 200;
              res.end(JSON.stringify({ reset: true }));
              return;
            }
          }

          res.statusCode = 404;
          res.end(JSON.stringify({ error: 'Not found' }));
        } catch (error) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: error instanceof Error ? error.message : 'Local API error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localBookingApiPlugin()],
});
