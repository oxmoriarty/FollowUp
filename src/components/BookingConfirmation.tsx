import { CheckCircle2 } from 'lucide-react';
import { BRAND_NAME, TAGLINE } from '../config/studio';
import type { Booking } from '../types/booking';

interface BookingConfirmationProps {
  booking: Booking;
  eventWarning?: string | null;
}

export function BookingConfirmation({
  booking,
  eventWarning,
}: BookingConfirmationProps) {
  return (
    <section className="card" aria-labelledby="confirmed-heading">
      <div className="card-header">
        <span className="badge" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }}>
          <CheckCircle2 size={14} aria-hidden="true" />
          Booking Confirmed
        </span>
        <h2 id="confirmed-heading" className="card-title" style={{ marginTop: '0.75rem' }}>
          You&apos;re booked with {BRAND_NAME}
        </h2>
        <p className="card-subtitle">
          {TAGLINE} Thank you, {booking.customerName}. Your session reservation is saved.
        </p>
      </div>

      <ul className="summary-list">
        <li>
          <span className="summary-label">Service</span>
          <span className="summary-value">{booking.serviceName}</span>
        </li>
        <li>
          <span className="summary-label">Date &amp; Time</span>
          <span className="summary-value">
            {booking.slotDateLabel} at {booking.slotTimeLabel}
          </span>
        </li>
        <li>
          <span className="summary-label">Session Fee</span>
          <span className="summary-value">${booking.priceUsd} (demo — no payment collected)</span>
        </li>
        <li>
          <span className="summary-label">Booking Reference</span>
          <span className="summary-value">{booking.id}</span>
        </li>
      </ul>

      {eventWarning && (
        <div className="alert alert-error" role="status">
          {eventWarning}
        </div>
      )}
    </section>
  );
}
