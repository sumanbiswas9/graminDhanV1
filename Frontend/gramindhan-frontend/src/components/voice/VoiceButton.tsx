import { Mic, X, Loader2 } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useTranslation } from 'react-i18next';

interface VoiceButtonProps {
  onSpeak: (transcript: string) => void;
  disabled?: boolean;
}

const VoiceButton = ({ onSpeak, disabled }: VoiceButtonProps) => {
  const { i18n } = useTranslation();
  const { isRecording, isProcessing, startRecording, stopRecording } = useVoiceInput(i18n.language);

  const toggleListening = async () => {
    if (disabled || isProcessing) return;
    
    if (isRecording) {
      const transcript = await stopRecording();
      if (transcript) {
         onSpeak(transcript);
      }
    } else {
      await startRecording();
    }
  };

  return (
    <div className="relative flex justify-center items-center">
      {isRecording && (
        <div
          className="absolute inset-0 bg-red-400 rounded-full animate-ping"
        />
      )}
      <button
        onClick={toggleListening}
        className={`z-10 p-2 rounded-full transition-transform ${
          isRecording ? 'bg-error text-white scale-110' : 'text-primary hover:bg-gray-200'
        } ${(disabled || isProcessing) ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={disabled || isProcessing}
      >
        {isRecording ? <X size={22} /> : isProcessing ? <Loader2 size={22} className="animate-spin" /> : <Mic size={22} />}
      </button>
    </div>
  );
};
export default VoiceButton;
