import { useSessionStore } from '../../store/sessionStore';

interface WhatsAppShareCardProps {
  shareText: string;
  bankName: string;
  amount: string;
  maturityAmount: string;
}

const i18n: Record<string, Record<string, string>> = {
  hi: { title: '📱 Apne Parivaar Ko Bataayein', desc: 'WhatsApp pe share karein — doston aur parivaar ko bhi faayda ho!', btn: 'WhatsApp pe Share Karein', copied: 'Copy ho gaya!' },
  en: { title: '📱 Share With Family', desc: 'Share on WhatsApp — help your friends and family benefit too!', btn: 'Share on WhatsApp', copied: 'Copied!' },
  bho: { title: '📱 Gharwalon Ke Batayin', desc: 'WhatsApp pe share karin — dost aur parivaar ke bhi faida ho!', btn: 'WhatsApp pe Share Karin', copied: 'Copy ho gail!' },
};

export default function WhatsAppShareCard({ shareText }: WhatsAppShareCardProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const t = i18n[lang] || i18n['hi'];

  const handleShare = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText + '\n\nhttps://gramindhan.ai')}`;
    window.open(waUrl, '_blank');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Fallback: select + copy
      const el = document.createElement('textarea');
      el.value = shareText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
  };

  return (
    <div className="ui-card whatsapp-share-card" role="region" aria-label="WhatsApp Share">
      <h4>{t.title}</h4>
      <p>{t.desc}</p>

      <div className="share-preview">
        <p className="share-text">{shareText}</p>
      </div>

      <div className="share-actions">
        <button onClick={handleShare} className="whatsapp-btn" aria-label={t.btn}>
          <span className="wa-icon">📱</span> {t.btn}
        </button>
        <button onClick={handleCopy} className="copy-btn" aria-label="Copy text">
          📋 Copy
        </button>
      </div>
    </div>
  );
}
