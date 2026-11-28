import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { BRAND_NAME, SERVICE_NAME, TAGLINE } from '../config/studio';
import {
  clearTrackedGuards,
  resetFlagsmithClientForTests,
} from '../services/experimentClient';
import { createEnquiryRecord, loadPersistedEnquiry } from '../services/identity';
import { buildFollowUpMessage } from '../services/messageCopy';

const mockFlagsmith = vi.hoisted(() => ({
  initialised: false,
  eventsEnabled: true,
  identity: undefined as string | undefined,
  init: vi.fn(async () => {
    mockFlagsmith.initialised = true;
  }),
  identify: vi.fn(async (id: string) => {
    mockFlagsmith.identity = id;
  }),
  getExperimentFlag: vi.fn(() => ({
    enabled: true,
    value: 'personalised',
    variant: 'personalised',
    experiment: { id: 1, name: 'FollowUp Personalised Messaging Experiment', inExperiment: true },
  })),
  trackEvent: vi.fn(),
  flushEvents: vi.fn(async () => {}),
}));

vi.mock('@flagsmith/flagsmith', () => ({
  default: mockFlagsmith,
}));

describe('identity persistence', () => {
  it('creates an opaque enquiry ID without PII (name or email) and persists across reload', () => {
    const enquiry = createEnquiryRecord({
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@example.com',
      reason: 'LinkedIn & Personal Branding',
      optionalNote: 'Natural light headshots',
    });

    expect(enquiry.id).toMatch(/^enq_/);
    expect(enquiry.id.toLowerCase()).not.toContain('sarah');
    expect(enquiry.id.toLowerCase()).not.toContain('jenkins');
    expect(enquiry.id.toLowerCase()).not.toContain('example');

    const loaded = loadPersistedEnquiry();
    expect(loaded).toEqual(enquiry);
  });
});

describe('follow-up message copy', () => {
  const sampleEnquiry = {
    id: 'enq_123',
    name: 'Sarah',
    email: 'sarah@example.com',
    reason: 'LinkedIn & Personal Branding' as const,
    optionalNote: 'Polished headshots for my profile',
    createdAt: '2026-11-27T19:00:00.000Z',
  };

  it('keeps control generic without session-reason personalisation or portfolio sample', () => {
    const msg = buildFollowUpMessage('control', sampleEnquiry);
    expect(msg.bodyParagraphs.join(' ')).toContain(BRAND_NAME);
    expect(msg.bodyParagraphs.join(' ')).toContain(SERVICE_NAME);
    expect(msg.bodyParagraphs.join(' ')).not.toContain('LinkedIn & Personal Branding');
    expect(msg.bodyParagraphs.join(' ')).not.toContain('Polished headshots');
    expect(msg.portfolioSamples).toBeUndefined();
  });

  it('personalises treatment using supplied enquiry details and 3-photo portfolio gallery', () => {
    const msg = buildFollowUpMessage('personalised', sampleEnquiry);
    expect(msg.subject).toContain('LinkedIn & Personal Branding');
    expect(msg.bodyParagraphs.join(' ')).toContain('Polished headshots for my profile');
    expect(msg.portfolioSamples).toHaveLength(3);
    expect(msg.portfolioSamples?.[0]?.src).toBe('/samples/linkedin.jpg');
  });
});

describe('Flagsmith-integrated customer booking journey (mocked SDK)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/');
    vi.stubEnv('VITE_FLAGSMITH_ENVIRONMENT_KEY', 'test_client_env_key');
    mockFlagsmith.initialised = false;
    mockFlagsmith.eventsEnabled = true;
    mockFlagsmith.identity = undefined;
    mockFlagsmith.getExperimentFlag.mockReturnValue({
      enabled: true,
      value: 'personalised',
      variant: 'personalised',
      experiment: { id: 1, name: 'FollowUp Personalised Messaging Experiment', inExperiment: true },
    });
    clearTrackedGuards();
    resetFlagsmithClientForTests();
  });

  it('navigates landing -> enquiry -> inbox -> service -> slot -> confirmation', async () => {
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
              enquiryId: mockFlagsmith.identity ?? 'enq_1',
              customerName: 'Sarah',
              serviceName: SERVICE_NAME,
              priceUsd: 150,
              slotId: 'slot-tue-1000',
              slotDateLabel: 'Tue, Dec 1',
              slotTimeLabel: '10:00 AM',
              confirmedAt: '2026-11-28T06:00:00.000Z',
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

    // Landing page visible
    expect(screen.getByText(BRAND_NAME)).toBeInTheDocument();
    expect(screen.getByText(/Timeless\./i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(TAGLINE))).toBeInTheDocument();

    // Flagsmith must NOT evaluate the experiment on landing or before enquiry submission
    expect(mockFlagsmith.getExperimentFlag).not.toHaveBeenCalled();

    // Navigate to Enquiry page
    fireEvent.click(screen.getAllByRole('button', { name: /Make an Enquiry/i })[0]!);
    expect(window.location.pathname).toBe('/enquiry');

    fireEvent.click(screen.getByRole('button', { name: /Quick-Fill Sample/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Prime Studio Inbox/i)).toBeInTheDocument();
    });
    expect(window.location.pathname).toBe('/message');

    expect(mockFlagsmith.init).toHaveBeenCalledWith(
      expect.objectContaining({
        environmentID: 'test_client_env_key',
        enableEvents: true,
      })
    );
    expect(mockFlagsmith.identify).toHaveBeenCalledTimes(1);
    const enquiryId = mockFlagsmith.identify.mock.calls[0]?.[0] as string;
    expect(enquiryId).toMatch(/^enq_/);
    expect(mockFlagsmith.getExperimentFlag).toHaveBeenCalledWith('followup_message_experiment');

    // Personalised copy rendered
    expect(screen.getByText(/Your LinkedIn & Personal Branding session at Prime Studio/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Review Session & Available Slots/i }));
    expect(screen.getByText('$150')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Choose a Slot/i }));
    expect(mockFlagsmith.trackEvent).toHaveBeenCalledWith('booking_started', {
      identifier: enquiryId,
    });
    expect(mockFlagsmith.trackEvent).not.toHaveBeenCalledWith(
      'booking_confirmed',
      expect.anything()
    );

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /Tue, Dec 1/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /Tue, Dec 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/You're booked with Prime Studio/i)).toBeInTheDocument();
    });

    expect(mockFlagsmith.trackEvent).toHaveBeenCalledWith('booking_confirmed', {
      identifier: enquiryId,
    });
    expect(mockFlagsmith.flushEvents).toHaveBeenCalledTimes(1);
  });

  it('shows controlled retry screen and does not fall back to random split when Flagsmith fails', async () => {
    mockFlagsmith.getExperimentFlag.mockReturnValue(null as never);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ booking: null }), { status: 200 }))
    );

    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Make an Enquiry/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Quick-Fill Sample/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Unable to load follow-up message/i);
    });
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });

  it('does not send booking_confirmed when booking persistence fails', async () => {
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
    fireEvent.click(screen.getAllByRole('button', { name: /Make an Enquiry/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Quick-Fill Sample/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Enquiry/i }));
    await waitFor(() => expect(screen.getByText(/Prime Studio Inbox/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Review Session & Available Slots/i }));
    fireEvent.click(screen.getByRole('button', { name: /Choose a Slot/i }));
    await waitFor(() => expect(screen.getByRole('radio', { name: /Tue, Dec 1/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('radio', { name: /Tue, Dec 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Database unavailable');
    });
    expect(mockFlagsmith.trackEvent).not.toHaveBeenCalledWith(
      'booking_confirmed',
      expect.anything()
    );
  });
});
