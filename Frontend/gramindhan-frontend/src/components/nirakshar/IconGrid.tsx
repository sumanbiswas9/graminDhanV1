import { useSessionStore } from '../../store/sessionStore';

const icons = [
  { id: 'fd_info', icon: '🏦', hi: 'FD Jaankari', en: 'FD Info', action: 'fd kya hai' },
  { id: 'rates', icon: '📊', hi: 'Byaaj Dar', en: 'Rates', action: 'sabse zyada byaaj kahan milega' },
  { id: 'book', icon: '📝', hi: 'Book Karo', en: 'Book FD', action: 'FD book karna chahta hoon' },
  { id: 'compare', icon: '⚖️', hi: 'Tulanaa', en: 'Compare', action: 'bank compare karo' },
  { id: 'safety', icon: '🛡️', hi: 'Suraksha', en: 'Safety', action: 'kya mera paisa safe hai' },
  { id: 'tax', icon: '🏛️', hi: 'Tax Bachat', en: 'Tax Save', action: 'tax saving FD batao' },
  { id: 'help', icon: '❓', hi: 'Madad', en: 'Help', action: 'mujhe madad chahiye' },
  { id: 'voice', icon: '🎤', hi: 'Bolo', en: 'Speak', action: '__voice__' },
];

interface IconGridProps {
  onAction: (action: string) => void;
}

export default function IconGrid({ onAction }: IconGridProps) {
  const lang = useSessionStore((s) => s.detectedLanguage);

  return (
    <div className="icon-grid" role="navigation" aria-label="Quick actions">
      {icons.map((item) => (
        <button
          key={item.id}
          onClick={() => onAction(item.action)}
          className="icon-grid-item"
          aria-label={lang === 'en' ? item.en : item.hi}
        >
          <span className="icon-emoji">{item.icon}</span>
          <span className="icon-label">{lang === 'en' ? item.en : item.hi}</span>
        </button>
      ))}
    </div>
  );
}
