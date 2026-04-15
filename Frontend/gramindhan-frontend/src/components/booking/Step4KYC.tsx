import { useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'KYC Documents Ready Hain?', desc: 'FD kholne ke liye Aadhaar aur PAN chahiye', confirm: 'Haan, mere paas hai', skip: 'Baad mein karunga', next: 'Aage badhein' },
  en: { title: 'Are your KYC documents ready?', desc: 'You need Aadhaar and PAN to open an FD', confirm: 'Yes, I have them', skip: 'I\'ll arrange later', next: 'Continue' },
  bho: { title: 'KYC Documents Tayaar Baa?', desc: 'FD ke liye Aadhaar aur PAN chaheen', confirm: 'Haan, hamra paas ba', skip: 'Baad mein karab', next: 'Aage chalaa' },
};

export default function Step4KYC() {
  const [kycReady, setKycReady] = useState<boolean | null>(null);
  const lang = useSessionStore((s) => s.detectedLanguage);
  const submitStep = useBookingStore((s) => s.submitStep);
  const t = i18n[lang] || i18n['hi'];

  const handleSubmit = () => {
    submitStep(4, { kycConfirmed: kycReady === true });
  };

  return (
    <div className="booking-step-panel" role="form" aria-label="KYC verification">
      <h3>{t.title}</h3>
      <p className="step-description">{t.desc}</p>

      <div className="kyc-docs-checklist">
        <div className="kyc-doc">
          <span className="doc-icon">🆔</span>
          <span>Aadhaar Card</span>
        </div>
        <div className="kyc-doc">
          <span className="doc-icon">💳</span>
          <span>PAN Card</span>
        </div>
      </div>

      <div className="kyc-choice">
        <button
          onClick={() => setKycReady(true)}
          className={`kyc-btn confirm ${kycReady === true ? 'selected' : ''}`}
          aria-pressed={kycReady === true ? 'true' : 'false'}
        >
          ✅ {t.confirm}
        </button>
        <button
          onClick={() => setKycReady(false)}
          className={`kyc-btn skip ${kycReady === false ? 'selected' : ''}`}
          aria-pressed={kycReady === false ? 'true' : 'false'}
        >
          ⏭️ {t.skip}
        </button>
      </div>

      <button
        onClick={handleSubmit}
        className="step-next-btn"
        disabled={kycReady === null}
        aria-label={t.next}
      >
        {t.next} →
      </button>
    </div>
  );
}
