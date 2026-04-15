import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import QuickChips from './QuickChips';
import { useChatStore } from '../../store/chatStore';

const ChatWindow: React.FC = () => {
  const { messages, isStreaming, currentStreamText, sendMessage } = useChatStore();
  const { i18n } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, currentStreamText, isStreaming]);

  const handleQuickChipSelect = (text: string) => {
    sendMessage(text, i18n.language);
  };

  return (
    <div className="flex flex-col h-full w-full relative">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 pb-20 bg-[url('/field-watermark.svg')] bg-opacity-5 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-10 opacity-70">
            <div className="w-20 h-20 bg-primaryLight rounded-full mb-4 flex items-center justify-center text-white text-3xl shadow-md">
              🌾
            </div>
            <p className="text-center text-textSecondary px-6">
              Welcome to GraminDhan. Ask me anything about Fixed Deposits.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isStreaming && (
          <>
            {currentStreamText ? (
               <MessageBubble 
                 message={{ 
                   id: 'streaming', 
                   role: 'assistant', 
                   content: currentStreamText, 
                   languageCode: i18n.language,
                   timestamp: new Date()
                 }} 
                 isStreaming 
               />
            ) : (
               <TypingIndicator />
            )}
          </>
        )}

        {/* Show Quick Chips if no messages yet or conditionally based on idle time */}
        {messages.length === 0 && !isStreaming && (
          <div className="mt-8">
            <QuickChips onSelect={handleQuickChipSelect} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
