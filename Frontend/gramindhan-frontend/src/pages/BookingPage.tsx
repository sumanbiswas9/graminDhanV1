import BookingStepWrapper from '../components/booking/BookingStepWrapper';
import Step1Amount from '../components/booking/Step1Amount';
import Step2Duration from '../components/booking/Step2Duration';
import Step3Payout from '../components/booking/Step3Payout';
import Step4KYC from '../components/booking/Step4KYC';
import Step5Confirm from '../components/booking/Step5Confirm';
import WhatsAppShareCard from '../components/cards/WhatsAppShareCard';
import { useBookingStore } from '../store/bookingStore';
import { useSessionStore } from '../store/sessionStore';
import ErrorBanner from '../components/shared/ErrorBanner';

export default function BookingPage() {
  const { currentStep, isConfirmed, confirmationResult, error, resetBooking } = useBookingStore();
  const lang = useSessionStore((s) => s.detectedLanguage);

  if (currentStep === 0) {
    return (
      <div className="booking-empty" role="main" aria-label="Booking page">
        <h2>{lang === 'en' ? 'No active booking' : 'Koi booking active nahi hai'}</h2>
        <p>{lang === 'en' ? 'Start a booking from the chat or comparator.' : 'Chat ya comparator se booking shuru karein.'}</p>
      </div>
    );
  }

  if (isConfirmed && confirmationResult) {
    const summary = confirmationResult.summary as Record<string, unknown> || {};
    const shareText = (confirmationResult.whatsappShareText as string) || '';

    return (
      <div className="booking-confirmed" role="main" aria-label="Booking confirmed">
        <div className="confirm-success">
          <span className="success-icon">🎉</span>
          <h2>{lang === 'en' ? 'Booking Confirmed!' : 'Booking Pakki Ho Gayi!'}</h2>
        </div>
        <WhatsAppShareCard
          shareText={shareText}
          bankName={(summary.bank as string) || ''}
          amount={String(summary.amount || '')}
          maturityAmount={String(summary.maturityAmount || '')}
        />
        <button onClick={resetBooking} className="new-booking-btn" aria-label="Start new booking">
          {lang === 'en' ? 'Start New Booking' : 'Nayi Booking Shuru Karein'}
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page" role="main" aria-label="FD Booking">
      {error && <ErrorBanner message={error} onDismiss={() => {}} />}

      <BookingStepWrapper>
        {currentStep === 1 && <Step1Amount />}
        {currentStep === 2 && <Step2Duration />}
        {currentStep === 3 && <Step3Payout />}
        {currentStep === 4 && <Step4KYC />}
        {currentStep === 5 && <Step5Confirm />}
      </BookingStepWrapper>
    </div>
  );
}
