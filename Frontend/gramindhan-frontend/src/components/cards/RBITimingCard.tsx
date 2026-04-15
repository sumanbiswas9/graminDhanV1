import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: '📊 RBI Rate Cycle', desc: 'RBI ne repo rate mein badlav kiya hai. Iska matlab FD rates jaldi badal sakte hain.', advice_cut: '📉 Rate ghatne ki ummeed hai — abhi FD locking achha hai!', advice_hold: '⏸️ Rate sthir hain — apna time lein, jaldi nahi', advice_hike: '📈 Rate badhne ki sambhavna — thoda ruk ke FD lein to aur achha milega', cta: 'Rate Cycle Samjhein' },
  en: { title: '📊 RBI Rate Cycle', desc: 'RBI has adjusted the repo rate. FD rates may change soon.', advice_cut: '📉 Rates expected to drop — lock in your FD now!', advice_hold: '⏸️ Rates are stable — take your time', advice_hike: '📈 Rates may rise — wait a bit for better returns', cta: 'Understand Rate Cycle' },
  bho: { title: '📊 RBI Rate Cycle', desc: 'RBI repo rate badal dihlas baa. FD rate jaldi badle ke ba.', advice_cut: '📉 Rate ghatat ba — abhi FD le leehin!', advice_hold: '⏸️ Rate sthir ba — samay leehin', advice_hike: '📈 Rate badhhe ke ba — thoda rukin', cta: 'Rate Cycle Samjhin' },
};

interface RBITimingCardProps {
  stance?: 'cut' | 'hold' | 'hike';
}

export default function RBITimingCard({ stance = 'hold' }: RBITimingCardProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const t = i18n[lang] || i18n['hi'];

  const adviceKey = `advice_${stance}` as keyof typeof t;
  const advice = t[adviceKey] || t.advice_hold;

  return (
    <div className="ui-card rbi-timing-card" role="region" aria-label="RBI Rate Cycle Advisor">
      <h4>{t.title}</h4>
      <p>{t.desc}</p>
      <div className={`rbi-advice rbi-${stance}`}>
        {advice}
      </div>
      <button className="card-cta-btn" aria-label={t.cta}>{t.cta}</button>
    </div>
  );
}
