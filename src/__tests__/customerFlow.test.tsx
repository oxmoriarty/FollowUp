import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { BRAND_NAME, SERVICE_NAME, TAGLINE } from '../config/studio';
import { createEnquiryRecord, loadPersistedEnquiry } from '../services/identity';
import { buildFollowUpMessage } from '../services/messageCopy';

describe('identity persistence', () => {
  it('creates an opaque enquiry ID without PII and persists across reload', () => {
    const enquiry = createEnquiryRecord({
      name: 'Sarah Jenkins',
      reason: 'LinkedIn & Personal Branding',
      optionalNote: 'Natural light headshots',
    });

    expect(enquiry.id).toMatch(/^enq_/);
    expect(enquiry.id.toLowerCase()).not.toContain('sarah');
    expect(enquiry.id.toLowerCase()).not.toContain('jenkins');

    const loaded = loadPersistedEnquiry();
    expect(loaded).toEqual(enquiry);
  });
});

describe('follow-up message copy', () => {
  const sampleEnquiry = {
    id: 'enq_123',
    name: 'Sarah',
    reason: 'LinkedIn & Personal Branding' as const,
    optionalNote: 'Polished headshots for my profile',
    createdAt: '2026-11-27T19:00:00.000Z',
  };

  it('keeps control generic without session-reason personalisation', () => {
    const msg = buildFollowUpMessage('control', sampleEnquiry);
    expect(msg.bodyParagraphs.join(' ')).toContain(BRAND_NAME);
    expect(msg.bodyParagraphs.join(' ')).toContain(SERVICE_NAME);
    expect(msg.bodyParagraphs.join(' ')).not.toContain('LinkedIn & Personal Branding');
    expect(msg.bodyParagraphs.join(' ')).not.toContain('Polished headshots');
  });

  it('personalises treatment using only supplied enquiry details', () => {
    const msg = buildFollowUpMessage('personalised', sampleEnquiry);
    expect(msg.subject).toContain('LinkedIn & Personal Branding');
    expect(msg.bodyParagraphs.join(' ')).toContain('Polished headshots for my profile');
  });
});

describe('customer booking journey', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('completes enquiry -> inbox -> service -> slot -> confirmation', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith('/api/bookings?enquiryId=')) {
        return new Response(JSON.stringify({ booking: null }), { status: 200 });
      }
      if (url === '/api/slots') {
        return new Response(
          JSON.stringify({
            slots: [
              { id: 'slot-tue-1000', dateLabel: 'Tue, Dec 1', timeLabel: '10:00 AM', available: true },
            ],
          }),
          { status: 200 }
        );
      }
      if (url === '/api/bookings' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({
            booking: {
              id: 'bk_demo_1',
              enquiryId: 'enq_1',
              customerName: 'Sarah',
              serviceName: SERVICE_NAME,
              priceUsd: 150,
              slotId: 'slot-tue-1000',
              slotDateLabel: 'Tue, Dec 1',
              slotTimeLabel: '10:00 AM',
              confirmedAt: '2026-11-27T20:00:00.000Z',
              isSynthetic: false,
            },
            alreadyConfirmed: false,
          }),
          { status: 201 }
        );
      }
      return new Response(JSON.stringify({ error: 'Unexpected request' }), { status: 500 });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(screen.getByText(BRAND_NAME)).toBeInTheDocument();
    expect(screen.getByText(TAGLINE)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Use Sample Enquiry/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Simulated Inbox/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Non-experiment development fixture active/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Review Session & Available Slots/i }));
    expect(screen.getByText('$150')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Choose a Slot/i }));
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /Tue, Dec 1/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /Tue, Dec 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/You're booked with Prime Studio/i)).toBeInTheDocument();
    });
    expect(screen.getByText('bk_demo_1')).toBeInTheDocument();
  });

  it('does not transition to confirmation when booking persistence fails', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith('/api/bookings?enquiryId=')) {
        return new Response(JSON.stringify({ booking: null }), { status: 200 });
      }
      if (url === '/api/slots') {
        return new Response(
          JSON.stringify({
            slots: [
              { id: 'slot-tue-1000', dateLabel: 'Tue, Dec 1', timeLabel: '10:00 AM', available: true },
            ],
          }),
          { status: 200 }
        );
      }
      if (url === '/api/bookings' && init?.method === 'POST') {
        return new Response(JSON.stringify({ error: 'Database unavailable' }), { status: 503 });
      }
      return new Response(JSON.stringify({ error: 'Unexpected' }), { status: 500 });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Use Sample Enquiry/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Enquiry/i }));
    await waitFor(() => expect(screen.getByText(/Simulated Inbox/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Review Session & Available Slots/i }));
    fireEvent.click(screen.getByRole('button', { name: /Choose a Slot/i }));
    await waitFor(() => expect(screen.getByRole('radio', { name: /Tue, Dec 1/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('radio', { name: /Tue, Dec 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Database unavailable');
    });
    expect(screen.queryByText(/You're booked with Prime Studio/i)).not.toBeInTheDocument();
  });
});
