import { useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Kitna paisa lagana chahte ho?', placeholder: 'Rashi darj karein (₹)', min: 'Kam se kam ₹1,000', next: 'Aage badhein' },
  en: { title: 'How much would you like to invest?', placeholder: 'Enter amount (₹)', min: 'Minimum ₹1,000', next: 'Continue' },
  bho: { title: 'Ketna paisa lagaayeb?', placeholder: 'Rashi likhin (₹)', min: 'Ghat se ghat ₹1,000', next: 'Aage chalaa' },
};

export default function Step1Amount() {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const lang = useSessionStore((s) => s.detectedLanguage);
  const submitStep = useBookingStore((s) => s.submitStep);
  const t = i18n[lang] || i18n['hi'];

  const quickAmounts = [10000, 25000, 50000, 100000];

  const handleSubmit = () => {
    const num = parseInt(amount, 10);
    if (!num || num < 1000) {
      setError(t.min);
      return;
    }
    setError('');
    submitStep(1, { amount: num });
  };

  return (
    <div className="booking-step-panel" role="form" aria-label="Amount selection">
      <h3>{t.title}</h3>

      <div className="amount-input-wrapper">
        <span className="currency-symbol">₹</span>
        <input
          id="booking-amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={t.placeholder}
          min={1000}
          aria-label={t.placeholder}
          className="amount-input"
        />
      </div>

      {error && <p className="step-error" role="alert">{error}</p>}

      <div className="quick-amounts">
        {quickAmounts.map((a) => (
          <button
            key={a}
            onClick={() => setAmount(a.toString())}
            className={`quick-amount-btn ${amount === a.toString() ? 'selected' : ''}`}
            aria-label={`₹${a.toLocaleString('en-IN')}`}
          >
            ₹{a >= 100000 ? `${a / 100000}L` : `${a / 1000}K`}
          </button>
        ))}
      </div>

      <button onClick={handleSubmit} className="step-next-btn" aria-label={t.next}>
        {t.next} →
      </button>
    </div>
  );
}
