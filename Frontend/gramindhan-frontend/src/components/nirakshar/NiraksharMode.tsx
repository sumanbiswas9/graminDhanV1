import { useSessionStore } from '../../store/sessionStore';
import IconGrid from './IconGrid';
import { useChatStore } from '../../store/chatStore';

const i18n: Record<string, Record<string, string>> = {
  hi: { title: 'Nirakshar Mode', desc: 'Icon dbaao, baat karo', voice_hint: 'Bol ke pucho' },
  en: { title: 'Simple Mode', desc: 'Tap icons to interact', voice_hint: 'Ask by speaking' },
  bho: { title: 'Nirakshar Mode', desc: 'Icon dabaayin, baat karin', voice_hint: 'Bol ke puchin' },
};

interface NiraksharModeProps {
  onVoiceTrigger?: () => void;
}

export default function NiraksharMode({ onVoiceTrigger }: NiraksharModeProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const t = i18n[lang] || i18n['hi'];

  const handleAction = (action: string) => {
    if (action === '__voice__' && onVoiceTrigger) {
      onVoiceTrigger();
    } else {
      sendMessage(action, lang);
    }
  };

  return (
    <div className="nirakshar-mode" role="region" aria-label={t.title}>
      <div className="nirakshar-header">
        <h3>{t.title}</h3>
        <p>{t.desc}</p>
      </div>
      <IconGrid onAction={handleAction} />
    </div>
  );
}
