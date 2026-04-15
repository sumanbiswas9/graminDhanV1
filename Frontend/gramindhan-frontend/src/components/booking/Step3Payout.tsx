import { useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { useSessionStore } from '../../store/sessionStore';

const payoutOptions = [
  { value: 'monthly', iconHi: '📅 Mahine — har mahine byaaj', iconEn: '📅 Monthly — interest every month' },
  { value: 'quarterly', iconHi: '📆 Tirmaahi — 3 mahine mein', iconEn: '📆 Quarterly — every 3 months' },
  { value: 'at_maturity', iconHi: '🏦 Ek saath — poora jama hone pe', iconEn: '🏦 At Maturity — all at the end' },
];

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Byaaj kab chahiye?', next: 'Aage badhein' },
  en: { title: 'When do you want your interest?', next: 'Continue' },
  bho: { title: 'Byaaj kab chaheen?', next: 'Aage chalaa' },
};

export default function Step3Payout() {
  const [selected, setSelected] = useState<string | null>(null);
  const lang = useSessionStore((s) => s.detectedLanguage);
  const submitStep = useBookingStore((s) => s.submitStep);
  const t = i18n[lang] || i18n['hi'];

  const handleSubmit = () => {
    if (!selected) return;
    submitStep(3, { payoutType: selected });
  };

  return (
    <div className="booking-step-panel" role="form" aria-label="Payout type selection">
      <h3>{t.title}</h3>

      <div className="payout-options">
        {payoutOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setSelected(option.value)}
            className={`payout-btn ${selected === option.value ? 'selected' : ''}`}
            aria-pressed={selected === option.value ? 'true' : 'false'}
          >
            {lang === 'en' ? option.iconEn : option.iconHi}
          </button>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="step-next-btn"
        disabled={!selected}
        aria-label={t.next}
      >
        {t.next} →
      </button>
    </div>
  );
}
