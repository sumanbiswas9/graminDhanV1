import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: '🏛️ Tax Bachat FD', desc: '80C ke tahat ₹1.5 lakh tak tax bachao! 5 saal ki FD mein lagao.', lock: '🔒 5 saal lock-in', benefit: '💰 Tax deduction Section 80C', note: 'Purana regime mein hi available hai', cta: 'Tax Saver FD Dekhein' },
  en: { title: '🏛️ Tax Saver FD', desc: 'Save up to ₹1.5L in taxes under Section 80C with a 5-year FD!', lock: '🔒 5-year lock-in', benefit: '💰 Tax deduction under Section 80C', note: 'Available only under old tax regime', cta: 'View Tax Saver FDs' },
  bho: { title: '🏛️ Tax Bachat FD', desc: '80C se ₹1.5 lakh tak tax bachaayin! 5 saal ke FD mein lagaayin.', lock: '🔒 5 saal band', benefit: '💰 Section 80C mein tax chhoot', note: 'Purana system mein hi ba', cta: 'Tax Saver FD Dekhin' },
};

export default function TaxSaverFDCard() {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const t = i18n[lang] || i18n['hi'];

  return (
    <div className="ui-card tax-saver-card" role="region" aria-label="Tax Saver FD Information">
      <h4>{t.title}</h4>
      <p>{t.desc}</p>
      <div className="card-details">
        <div className="detail-item">{t.lock}</div>
        <div className="detail-item">{t.benefit}</div>
      </div>
      <p className="card-note">{t.note}</p>
      <button className="card-cta-btn" aria-label={t.cta}>{t.cta}</button>
    </div>
  );
}
