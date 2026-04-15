import type { ReactNode } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { useBookingStore } from '../../store/bookingStore';

interface BookingStepWrapperProps {
  children?: ReactNode;
}

const stepLabels: Record<string, Record<number, string>> = {
  hi: { 1: 'Rashi', 2: 'Avdhi', 3: 'Byaaj', 4: 'KYC', 5: 'Confirm' },
  en: { 1: 'Amount', 2: 'Tenure', 3: 'Payout', 4: 'KYC', 5: 'Confirm' },
  bho: { 1: 'Paisa', 2: 'Samay', 3: 'Byaaj', 4: 'KYC', 5: 'Pakka' },
};

export default function BookingStepWrapper({ children }: BookingStepWrapperProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const currentStep = useBookingStore((s) => s.currentStep);
  const labels = stepLabels[lang] || stepLabels['hi'];

  return (
    <div className="booking-wizard" role="navigation" aria-label="Booking progress">
      {/* Step progress bar */}
      <div className="booking-steps">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`booking-step ${step <= currentStep ? 'active' : ''} ${step < currentStep ? 'completed' : ''}`}
            aria-current={step === currentStep ? 'step' : undefined}
          >
            <div className="step-circle">
              {step < currentStep ? '✓' : step}
            </div>
            <span className="step-label">{labels[step]}</span>
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="booking-step-content" role="main">
        {children}
      </div>
    </div>
  );
}
