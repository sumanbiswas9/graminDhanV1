import { useSessionStore } from '../../store/sessionStore';

const i18n: Record<string, string> = {
  hi: '📶 Aap offline hain — purane data se kaam chal raha hai',
  en: '📶 You are offline — using cached data',
  bho: '📶 Internet naikhe — purana data se kaam chali raha ba',
};

export default function OfflineBanner() {
  const isOnline = useSessionStore((s) => s.isOnline);
  const lang = useSessionStore((s) => s.detectedLanguage);

  if (isOnline) return null;

  return (
    <div className="offline-banner" role="alert" aria-live="polite">
      <span>{i18n[lang] || i18n['hi']}</span>
    </div>
  );
}
