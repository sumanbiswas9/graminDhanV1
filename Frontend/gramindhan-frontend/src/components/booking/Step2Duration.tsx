import { useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { useSessionStore } from '../../store/sessionStore';

const tenorOptions = [
  { months: 3, labelHi: '3 Mahine', labelEn: '3 Months' },
  { months: 6, labelHi: '6 Mahine', labelEn: '6 Months' },
  { months: 12, labelHi: '1 Saal', labelEn: '1 Year' },
  { months: 24, labelHi: '2 Saal', labelEn: '2 Years' },
  { months: 36, labelHi: '3 Saal', labelEn: '3 Years' },
  { months: 60, labelHi: '5 Saal (Tax Saver)', labelEn: '5 Years (Tax Saver)' },
];

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Kitne time ke liye lagana hai?', next: 'Aage badhein' },
  en: { title: 'For how long do you want to invest?', next: 'Continue' },
  bho: { title: 'Ketna samay ke liye lagaayeb?', next: 'Aage chalaa' },
};

export default function Step2Duration() {
  const [selectedTenor, setSelectedTenor] = useState<number | null>(null);
  const lang = useSessionStore((s) => s.detectedLanguage);
  const submitStep = useBookingStore((s) => s.submitStep);
  const t = i18n[lang] || i18n['hi'];

  const handleSubmit = () => {
    if (selectedTenor === null) return;
    submitStep(2, { tenorMonths: selectedTenor });
  };

  return (
    <div className="booking-step-panel" role="form" aria-label="Duration selection">
      <h3>{t.title}</h3>

      <div className="tenor-grid">
        {tenorOptions.map((option) => (
          <button
            key={option.months}
            onClick={() => setSelectedTenor(option.months)}
            className={`tenor-btn ${selectedTenor === option.months ? 'selected' : ''}`}
            aria-label={lang === 'en' ? option.labelEn : option.labelHi}
            aria-pressed={selectedTenor === option.months ? 'true' : 'false'}
          >
            <span className="tenor-months">{option.months}M</span>
            <span className="tenor-label">{lang === 'en' ? option.labelEn : option.labelHi}</span>
          </button>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="step-next-btn"
        disabled={selectedTenor === null}
        aria-label={t.next}
      >
        {t.next} →
      </button>
    </div>
  );
}
