import { useSessionStore } from '../../store/sessionStore';

interface MaturityDisplayProps {
  principal: number;
  ratePercent: number;
  tenorMonths: number;
  maturityAmount: number;
  interestEarned: number;
  tdsAmount?: number;
  netMaturityAmount?: number;
  localEquivalents?: {
    riceBagsKg50?: number;
    fertilizerBagsKg50?: number;
    monthsOfKhadBeej?: number;
  };
  isSeniorCitizen?: boolean;
}

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Aapka FD Fayda', principal: 'Rashi', rate: 'Dar', tenor: 'Avdhi', maturity: 'Pakvayan', interest: 'Byaaj', tds: 'TDS Katauti', net: 'Haath Aayega', rice: 'bori chawal ke barabar', fertilizer: 'bori khad ke barabar', khad: 'mahine ka khad-beej' },
  en: { title: 'Your FD Returns', principal: 'Principal', rate: 'Rate', tenor: 'Tenure', maturity: 'Maturity', interest: 'Interest', tds: 'TDS Deduction', net: 'Net Amount', rice: 'bags of rice equivalent', fertilizer: 'bags fertilizer equivalent', khad: 'months of farm inputs' },
  bho: { title: 'Raura FD Faida', principal: 'Paisa', rate: 'Dar', tenor: 'Samay', maturity: 'Pakka', interest: 'Byaaj', tds: 'TDS Katauti', net: 'Haath Aai', rice: 'bori chawal ke barabar', fertilizer: 'bori khad ke barabar', khad: 'mahina ke khad-beej' },
};

export default function MaturityDisplay({
  principal, ratePercent, tenorMonths, maturityAmount, interestEarned,
  tdsAmount, netMaturityAmount, localEquivalents, isSeniorCitizen
}: MaturityDisplayProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const t = i18n[lang] || i18n['hi'];

  const fmt = (n: number) => n?.toLocaleString('en-IN');

  return (
    <div className="maturity-display" role="region" aria-label={t.title}>
      <h4>{t.title}</h4>

      {isSeniorCitizen && <div className="senior-badge">👴 Senior Citizen Bonus Applied</div>}

      <div className="maturity-grid">
        <div className="maturity-item">
          <span className="label">{t.principal}</span>
          <span className="value">₹{fmt(principal)}</span>
        </div>
        <div className="maturity-item">
          <span className="label">{t.rate}</span>
          <span className="value">{ratePercent}% p.a.</span>
        </div>
        <div className="maturity-item">
          <span className="label">{t.tenor}</span>
          <span className="value">{tenorMonths} {lang === 'en' ? 'months' : 'mahine'}</span>
        </div>
        <div className="maturity-item highlight">
          <span className="label">{t.interest}</span>
          <span className="value interest">₹{fmt(interestEarned)}</span>
        </div>
        {tdsAmount && tdsAmount > 0 && (
          <div className="maturity-item tds">
            <span className="label">{t.tds}</span>
            <span className="value">-₹{fmt(tdsAmount)}</span>
          </div>
        )}
        <div className="maturity-item total">
          <span className="label">{netMaturityAmount ? t.net : t.maturity}</span>
          <span className="value total-amount">₹{fmt(netMaturityAmount || maturityAmount)}</span>
        </div>
      </div>

      {/* Local equivalents — agricultural context */}
      {localEquivalents && (
        <div className="local-equivalents">
          <h5>🌾 {lang === 'en' ? 'What this means:' : 'Matlab:'}</h5>
          <div className="equiv-items">
            {localEquivalents.riceBagsKg50 && localEquivalents.riceBagsKg50 > 0 && (
              <span>🍚 {localEquivalents.riceBagsKg50} {t.rice}</span>
            )}
            {localEquivalents.fertilizerBagsKg50 && localEquivalents.fertilizerBagsKg50 > 0 && (
              <span>🌱 {localEquivalents.fertilizerBagsKg50} {t.fertilizer}</span>
            )}
            {localEquivalents.monthsOfKhadBeej && localEquivalents.monthsOfKhadBeej > 0 && (
              <span>🚜 {localEquivalents.monthsOfKhadBeej} {t.khad}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
