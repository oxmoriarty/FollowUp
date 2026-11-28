import { ArrowLeft, Calendar, RefreshCw } from 'lucide-react';
import { FIXED_PRICE_USD, SERVICE_NAME } from '../config/studio';
import type { AppointmentSlot } from '../types/booking';

interface SlotSelectorProps {
  slots: AppointmentSlot[];
  loading: boolean;
  loadError: string | null;
  selectedSlotId: string | null;
  submitting: boolean;
  submitError: string | null;
  onSelectSlot: (slotId: string) => void;
  onRetryLoad: () => void;
  onResetSlots: () => void;
  onBack: () => void;
  onConfirm: () => void;
}

export function SlotSelector({
  slots,
  loading,
  loadError,
  selectedSlotId,
  submitting,
  submitError,
  onSelectSlot,
  onRetryLoad,
  onResetSlots,
  onBack,
  onConfirm,
}: SlotSelectorProps) {
  const availableSlots = slots.filter((s) => s.available);

  return (
    <section className="card" aria-labelledby="slots-heading">
      <div className="card-header">
        <span className="eyebrow-badge">
          <Calendar size={13} aria-hidden="true" />
          {SERVICE_NAME} — ${FIXED_PRICE_USD}
        </span>
        <h2 id="slots-heading" className="card-title">
          Choose an appointment slot
        </h2>
        <p className="card-subtitle">
          Select an available studio time below to confirm your booking.
        </p>
      </div>

      {loading && <p>Loading available appointment slots…</p>}

      {!loading && loadError && (
        <div className="alert alert-error" role="alert">
          <p style={{ margin: '0 0 0.75rem' }}>{loadError}</p>
          <button type="button" className="pill-btn pill-btn-light pill-btn-sm" onClick={onRetryLoad}>
            <RefreshCw size={14} aria-hidden="true" />
            Retry Loading Slots
          </button>
        </div>
      )}

      {!loading && !loadError && availableSlots.length === 0 && (
        <div className="alert alert-error" role="status">
          <p style={{ margin: '0 0 0.75rem' }}>
            All current appointment slots are booked. Refresh availability to view open times.
          </p>
          <button type="button" className="pill-btn pill-btn-light pill-btn-sm" onClick={onResetSlots}>
            <RefreshCw size={14} aria-hidden="true" />
            Refresh Availability
          </button>
        </div>
      )}

      {!loading && !loadError && slots.length > 0 && (
        <div className="slots-grid" role="radiogroup" aria-label="Available appointment slots">
          {slots.map((slot) => {
            const isSelected = selectedSlotId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!slot.available || submitting}
                className={`slot-button ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectSlot(slot.id)}
              >
                <span className="slot-date">{slot.dateLabel}</span>
                <span className="slot-time">
                  {slot.available ? slot.timeLabel : `${slot.timeLabel} (Booked)`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="actions-row">
        <button
          type="button"
          className="pill-btn pill-btn-light"
          onClick={onBack}
          disabled={submitting}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Session
        </button>

        <button
          type="button"
          className="pill-btn pill-btn-dark"
          disabled={!selectedSlotId || submitting || loading || availableSlots.length === 0}
          onClick={onConfirm}
        >
          {submitting ? 'Confirming Booking…' : 'Confirm Booking'}
        </button>
      </div>
    </section>
  );
}
