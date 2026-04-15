import { useBookingStore } from '../../store/bookingStore';
import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Booking Confirm Karein', confirm: '✅ Pakka Karein', cancel: 'Rehne Do', summary: 'Aapki FD ki jaankaari', bank: 'Bank', amount: 'Rashi', tenor: 'Avdhi', rate: 'Dar', maturity: 'Pakvayan Raashi' },
  en: { title: 'Confirm Your Booking', confirm: '✅ Confirm', cancel: 'Cancel', summary: 'Your FD Summary', bank: 'Bank', amount: 'Amount', tenor: 'Tenure', rate: 'Rate', maturity: 'Maturity Amount' },
  bho: { title: 'Booking Pakka Karin', confirm: '✅ Pakka Karin', cancel: 'Chhorin', summary: 'Raura FD ke jaankari', bank: 'Bank', amount: 'Paisa', tenor: 'Samay', rate: 'Dar', maturity: 'Pakka Paisa' },
};

export default function Step5Confirm() {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const { bookingData, confirmBooking, isLoading } = useBookingStore();
  const t = i18n[lang] || i18n['hi'];

  return (
    <div className="booking-step-panel confirm-panel" role="form" aria-label="Booking confirmation">
      <h3>{t.title}</h3>

      <div className="booking-summary-card">
        <h4>{t.summary}</h4>
        <div className="summary-row">
          <span>{t.bank}</span>
          <strong>{bookingData?.bankName || '—'}</strong>
        </div>
        <div className="summary-row">
          <span>{t.amount}</span>
          <strong>₹{bookingData?.amount?.toLocaleString('en-IN') || '—'}</strong>
        </div>
        <div className="summary-row">
          <span>{t.tenor}</span>
          <strong>{bookingData?.tenorMonths || '—'} {lang === 'en' ? 'months' : 'mahine'}</strong>
        </div>
        <div className="summary-row">
          <span>{t.rate}</span>
          <strong>{bookingData?.ratePercent || '—'}% p.a.</strong>
        </div>
        <div className="summary-row highlight">
          <span>{t.maturity}</span>
          <strong className="maturity-amount">₹{bookingData?.maturityAmount?.toLocaleString('en-IN') || '—'}</strong>
        </div>
      </div>

      <div className="confirm-disclaimer">
        <p>⚠️ {lang === 'en' ? 'This is a guided booking. Please visit the nearest branch to finalize.' : 'Yeh guided booking hai. Final karne ke liye najdeeki branch jaayein.'}</p>
      </div>

      <button
        onClick={confirmBooking}
        className="step-confirm-btn"
        disabled={isLoading}
        aria-label={t.confirm}
      >
        {isLoading ? '...' : t.confirm}
      </button>
    </div>
  );
}
