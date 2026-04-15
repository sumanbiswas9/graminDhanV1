import { useRef, type ReactNode } from 'react';

interface SpeakOnTouchProps {
  text: string;
  languageCode: string;
  children: ReactNode;
}

/**
 * Wrapper component that speaks the provided text when the user long-presses (200ms).
 * Uses Web Speech API for text-to-speech (free, built into browser).
 */
export default function SpeakOnTouch({ text, languageCode, children }: SpeakOnTouchProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const langMap: Record<string, string> = {
    hi: 'hi-IN', en: 'en-IN', bho: 'hi-IN', bn: 'bn-IN', mr: 'mr-IN',
  };

  const speak = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langMap[languageCode] || 'hi-IN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleTouchStart = () => {
    timerRef.current = setTimeout(speak, 200);
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      role="button"
      aria-label={`Press and hold to hear: ${text.slice(0, 30)}`}
      className="speak-on-touch"
    >
      {children}
    </div>
  );
}
