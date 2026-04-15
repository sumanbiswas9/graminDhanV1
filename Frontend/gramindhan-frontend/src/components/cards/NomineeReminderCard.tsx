import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: '👤 Nominee Yaad Dilaayi', desc: 'Apne FD mein nominee zaroor daalein. Agar kuch ho jaaye toh paisa seedha ghar waalon ko milega.', tip: 'Apne pati/patni ya baalak ka naam daalein', cta: 'Nominee Kaise Daalein?' },
  en: { title: '👤 Nominee Reminder', desc: 'Always add a nominee to your FD. In case of emergency, the money goes directly to your family.', tip: 'Add your spouse or child as nominee', cta: 'How to Add Nominee?' },
  bho: { title: '👤 Nominee Yaad Karaayi', desc: 'FD mein nominee zaroor lagaayin. Kuch ho jaay toh paisa seedha gharwalon ke milat ba.', tip: 'Ghar walon ke naam lagaayin', cta: 'Nominee Kaise Lagaayin?' },
};

export default function NomineeReminderCard() {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const t = i18n[lang] || i18n['hi'];

  return (
    <div className="ui-card nominee-card" role="region" aria-label="Nominee Reminder">
      <h4>{t.title}</h4>
      <p>{t.desc}</p>
      <div className="card-tip">💡 {t.tip}</div>
      <button className="card-cta-btn" aria-label={t.cta}>{t.cta}</button>
    </div>
  );
}
