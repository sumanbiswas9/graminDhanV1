import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { useFeatureStore } from '../../store/featureStore';
import VoiceButton from '../voice/VoiceButton';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled }) => {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const voiceMode = useFeatureStore((state) => state.voiceMode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-center w-full">
      <div className="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-1 border border-transparent focus-within:border-primaryLight focus-within:bg-white transition-all shadow-inner">
        <input 
          type="text" 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('chat.placeholder')}
          className="flex-1 bg-transparent border-none py-2 focus:outline-none text-textPrimary"
          disabled={disabled}
        />
        {voiceMode && (
          <VoiceButton 
            onSpeak={(transcript) => setText(transcript)}
            disabled={disabled}
          />
        )}
      </div>
      
      {(text.trim() || !voiceMode) && (
        <button 
          type="submit"
          className="p-3 bg-primary text-white rounded-full shadow-md hover:bg-primaryLight transition-colors transform hover:scale-105 active:scale-95 disabled:opacity-50"
          disabled={disabled || !text.trim()}
        >
          <Send size={20} className="ml-0.5" />
        </button>
      )}
    </form>
  );
};

export default ChatInput;
