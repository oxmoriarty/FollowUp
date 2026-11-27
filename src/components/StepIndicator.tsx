import { Check } from 'lucide-react';
import type { AppStep } from '../types/booking';

const STEPS: { key: AppStep; label: string }[] = [
  { key: 'enquiry', label: '1. Enquiry' },
  { key: 'inbox', label: '2. Follow-up' },
  { key: 'service', label: '3. Session' },
  { key: 'slots', label: '4. Slot' },
  { key: 'confirmed', label: '5. Confirmed' },
];

interface StepIndicatorProps {
  currentStep: AppStep;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <nav className="stepper" aria-label="Booking progress">
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isActive = index === currentIndex;
        const className = [
          'step-pill',
          isActive ? 'active' : '',
          isDone ? 'done' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <span
            key={step.key}
            className={className}
            aria-current={isActive ? 'step' : undefined}
          >
            {isDone && <Check size={13} aria-hidden="true" />}
            {step.label}
          </span>
        );
      })}
    </nav>
  );
}
