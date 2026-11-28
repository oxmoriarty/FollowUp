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
import { pathToStep, syncUrlToStep } from './services/router';
import type {
  AppointmentSlot,
  AppStep,
  Booking,
  Enquiry,
  PhotographyReason,
  VariationKey,
} from './types/booking';

function resolveInitialStep(initialEnquiry: Enquiry | null): AppStep {
  if (typeof window === 'undefined') {
    return initialEnquiry ? 'inbox' : 'landing';
  }
  const urlStep = pathToStep(window.location.pathname);
  if (!initialEnquiry) {
    return urlStep === 'enquiry' ? 'enquiry' : 'landing';
  }
  if (urlStep === 'landing' || urlStep === 'enquiry') {
    return 'inbox';
  }
  return urlStep;
}

export function App() {
  const [enquiry, setEnquiry] = useState<Enquiry | null>(() => loadPersistedEnquiry());
  const [step, setStep] = useState<AppStep>(() =>
    resolveInitialStep(loadPersistedEnquiry())
  );

  const goToStep = useCallback(
    (nextStep: AppStep, mode: 'push' | 'replace' = 'push') => {
      syncUrlToStep(nextStep, mode);
      setStep(nextStep);
    },
    []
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

  // Keep browser URL synced on initial mount and handle browser Back/Forward buttons.
  useEffect(() => {
    syncUrlToStep(step, 'replace');
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const urlStep = pathToStep(window.location.pathname);
      if (!enquiry && urlStep !== 'landing' && urlStep !== 'enquiry') {
        syncUrlToStep('enquiry', 'replace');
        setStep('enquiry');
        return;
      }
      if (urlStep === 'confirmed' && !booking) {
        syncUrlToStep(enquiry ? 'slots' : 'enquiry', 'replace');
        setStep(enquiry ? 'slots' : 'enquiry');
        return;
      }
      setStep(urlStep);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [enquiry, booking]);

  // Restore confirmed booking if the user reloads after booking.
  useEffect(() => {
    if (!enquiry) return;
    let cancelled = false;
    fetchExistingBooking(enquiry.id)
      .then((existing) => {
        if (!cancelled && existing) {
          setBooking(existing);
          goToStep('confirmed', 'replace');
        }
      })
      .catch(() => {
        // Non-blocking check; user can still continue normally.
      });
    return () => {
      cancelled = true;
    };
  }, [enquiry, goToStep]);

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
    goToStep('inbox');
  };

  const handleGoToSlots = () => {
    if (enquiry) {
      trackBookingStarted(enquiry.id);
    }
    setSubmitError(null);
    goToStep('slots');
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
      goToStep('confirmed');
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
    goToStep('enquiry');
  };

  if (step === 'landing') {
    return (
      <LandingPage
        onStartEnquiry={() => goToStep('enquiry')}
        onExploreSession={() => goToStep('enquiry')}
      />
    );
  }

  return (
    <div className="app-shell">
      <Header
        showReset={enquiry !== null}
        onReset={handleReset}
        onGoHome={() => {
          goToStep('landing');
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
              onContinue={() => goToStep('service')}
            />
          )}

          {step === 'service' && (
            <ServiceDetails
              onBack={() => goToStep('inbox')}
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
              onBack={() => goToStep('service')}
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
