import { useCallback, useEffect, useState } from 'react';
import { BookingConfirmation } from './components/BookingConfirmation';
import { EnquiryForm } from './components/EnquiryForm';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { ServiceDetails } from './components/ServiceDetails';
import { SimulatedInbox } from './components/SimulatedInbox';
import { SlotSelector } from './components/SlotSelector';
import { StepIndicator } from './components/StepIndicator';
import {
  fetchAvailableSlots,
  fetchExistingBooking,
  persistBooking,
  resetDemoSlots,
} from './services/bookingApi';
import {
  clearTrackedGuards,
  identifyAndGetExperimentVariation,
  trackBookingConfirmed,
  trackBookingStarted,
} from './services/experimentClient';
import {
  clearPersistedEnquiry,
  createEnquiryRecord,
  loadPersistedEnquiry,
} from './services/identity';
import type {
  AppointmentSlot,
  AppStep,
  Booking,
  Enquiry,
  PhotographyReason,
  VariationKey,
} from './types/booking';

export function App() {
  const [enquiry, setEnquiry] = useState<Enquiry | null>(() => loadPersistedEnquiry());
  const [step, setStep] = useState<AppStep>(() =>
    loadPersistedEnquiry() ? 'inbox' : 'landing'
  );

  const [variation, setVariation] = useState<VariationKey | null>(null);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);

  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [eventWarning, setEventWarning] = useState<string | null>(null);

  const loadAssignment = useCallback(async (enquiryId: string) => {
    setInboxLoading(true);
    setInboxError(null);
    try {
      const assignment = await identifyAndGetExperimentVariation(enquiryId);
      setVariation(assignment.variation);
    } catch (err) {
      setVariation(null);
      setInboxError(
        err instanceof Error
          ? err.message
          : 'Unable to retrieve your follow-up message.'
      );
    } finally {
      setInboxLoading(false);
    }
  }, []);

  const loadSlots = useCallback(async () => {
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const data = await fetchAvailableSlots();
      setSlots(data);
    } catch (err) {
      setSlotsError(
        err instanceof Error ? err.message : 'Unable to load appointment slots.'
      );
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  // Restore confirmed booking if the user reloads after booking.
  useEffect(() => {
    if (!enquiry) return;
    let cancelled = false;
    fetchExistingBooking(enquiry.id)
      .then((existing) => {
        if (!cancelled && existing) {
          setBooking(existing);
          setStep('confirmed');
        }
      })
      .catch(() => {
        // Non-blocking check; user can still continue normally.
      });
    return () => {
      cancelled = true;
    };
  }, [enquiry]);

  // Evaluate experiment flag & record exposure only when the Inbox step is displayed.
  useEffect(() => {
    if (step === 'inbox' && enquiry && !variation && !inboxLoading && !inboxError) {
      void loadAssignment(enquiry.id);
    }
  }, [step, enquiry, variation, inboxLoading, inboxError, loadAssignment]);

  useEffect(() => {
    if (step === 'slots') {
      void loadSlots();
    }
  }, [step, loadSlots]);

  const handleEnquirySubmit = (values: {
    name: string;
    email: string;
    reason: PhotographyReason;
    optionalNote: string;
  }) => {
    const record = createEnquiryRecord(values);
    setEnquiry(record);
    setVariation(null);
    setInboxError(null);
    setBooking(null);
    setEventWarning(null);
    setSelectedSlotId(null);
    setSubmitError(null);
    setStep('inbox');
  };

  const handleGoToSlots = () => {
    if (enquiry) {
      trackBookingStarted(enquiry.id);
    }
    setSubmitError(null);
    setStep('slots');
  };

  const handleConfirmBooking = async () => {
    if (!enquiry || !selectedSlotId || submitting) return;

    setSubmitting(true);
    setSubmitError(null);
    setEventWarning(null);

    try {
      const result = await persistBooking({
        enquiryId: enquiry.id,
        customerName: enquiry.name,
        slotId: selectedSlotId,
      });

      const eventResult = await trackBookingConfirmed(enquiry.id);
      if (!eventResult.sent && eventResult.warning) {
        setEventWarning(eventResult.warning);
      }

      setBooking(result.booking);
      setStep('confirmed');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not confirm your booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSlots = async () => {
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      await resetDemoSlots();
      setSelectedSlotId(null);
      await loadSlots();
    } catch (err) {
      setSlotsError(
        err instanceof Error ? err.message : 'Unable to refresh appointment slots.'
      );
      setSlotsLoading(false);
    }
  };

  const handleReset = () => {
    clearPersistedEnquiry();
    clearTrackedGuards();
    setEnquiry(null);
    setVariation(null);
    setBooking(null);
    setEventWarning(null);
    setSelectedSlotId(null);
    setInboxError(null);
    setSlotsError(null);
    setSubmitError(null);
    setStep('enquiry');
  };

  if (step === 'landing') {
    return (
      <LandingPage
        onStartEnquiry={() => setStep('enquiry')}
        onExploreSession={() => setStep('enquiry')}
      />
    );
  }

  return (
    <div className="app-shell">
      <Header
        showReset={enquiry !== null}
        onReset={handleReset}
        onGoHome={() => {
          if (!enquiry) setStep('landing');
        }}
      />

      <main className="main-content">
        <div className="container">
          <StepIndicator currentStep={step} />

          {step === 'enquiry' && <EnquiryForm onSubmit={handleEnquirySubmit} />}

          {step === 'inbox' && enquiry && (
            <SimulatedInbox
              enquiry={enquiry}
              variation={variation}
              loading={inboxLoading}
              error={inboxError}
              onRetry={() => void loadAssignment(enquiry.id)}
              onContinue={() => setStep('service')}
            />
          )}

          {step === 'service' && (
            <ServiceDetails
              onBack={() => setStep('inbox')}
              onContinue={handleGoToSlots}
            />
          )}

          {step === 'slots' && (
            <SlotSelector
              slots={slots}
              loading={slotsLoading}
              loadError={slotsError}
              selectedSlotId={selectedSlotId}
              submitting={submitting}
              submitError={submitError}
              onSelectSlot={setSelectedSlotId}
              onRetryLoad={() => void loadSlots()}
              onResetSlots={() => void handleResetSlots()}
              onBack={() => setStep('service')}
              onConfirm={() => void handleConfirmBooking()}
            />
          )}

          {step === 'confirmed' && booking && (
            <BookingConfirmation booking={booking} eventWarning={eventWarning} />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
