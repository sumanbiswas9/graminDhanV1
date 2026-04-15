import React from 'react';
import ChatWindow from '../components/chat/ChatWindow';
import ChatInput from '../components/chat/ChatInput';
import { useChatStore } from '../store/chatStore';
import { useTranslation } from 'react-i18next';

const ChatPage: React.FC = () => {
  const { sendMessage, isStreaming } = useChatStore();
  const { i18n } = useTranslation();

  const handleSendMessage = (text: string) => {
    sendMessage(text, i18n.language);
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex-1 overflow-hidden">
        <ChatWindow />
      </div>
      <div className="p-4 bg-surface border-t border-gray-200">
        <ChatInput onSendMessage={handleSendMessage} disabled={isStreaming} />
      </div>
    </div>
  );
};

export default ChatPage;
