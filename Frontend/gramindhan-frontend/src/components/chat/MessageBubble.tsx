import { PlayCircle } from 'lucide-react';
import type { Message } from '../../types/chat';
import { useFeatureStore } from '../../store/featureStore';
import { speakText } from '../../services/api';

import BankComparatorCard from '../cards/BankComparatorCard';
import EarningsSlider from '../calculator/EarningsSlider';
import DICGCTrustBadge from '../cards/DICGCTrustBadge';
import SeniorCitizenCard from '../cards/SeniorCitizenCard';
import BookingFlowCard from '../cards/BookingFlowCard';
import MaturityCalculatorCard from '../cards/MaturityCalculatorCard';
import FDQuizCard from '../cards/FDQuizCard';
import TaxSaverFDCard from '../cards/TaxSaverFDCard';
import RBITimingCard from '../cards/RBITimingCard';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

const MessageBubble = ({ message, isStreaming }: MessageBubbleProps) => {
  const isUser = message.role === 'user';
  const voiceMode = useFeatureStore((state) => state.voiceMode);

  const handleListenClick = () => {
    speakText(message.content, message.languageCode);
  };

  const renderCards = () => {
    if (!message.intent) return null;
    // Map both backend intents and demo intents to UI cards
    const intent = message.intent;
    return (
      <div className="w-full mt-2 space-y-2">
        {/* Backend intent mappings (original) */}
        {intent === 'BANK_COMPARISON' && <BankComparatorCard />}
        {intent === 'EARNINGS_DISCUSSED' && <EarningsSlider />}
        {intent === 'SAFETY_CONCERN' && <DICGCTrustBadge />}
        {intent === 'SENIOR_RATE' && <SeniorCitizenCard />}
        {intent === 'BOOKING_INTENT' && <BookingFlowCard />}

        {/* Demo mode intent mappings */}
        {intent === 'fd_comparison' && (
          <>
            <BankComparatorCard />
            <DICGCTrustBadge />
          </>
        )}
        {intent === 'fd_calculator' && (
          <>
            <MaturityCalculatorCard initialAmount={50000} initialRate={8.5} bankName="Suryoday SFB" />
            <SeniorCitizenCard />
          </>
        )}
        {intent === 'fd_explainer' && (
          <>
            <MaturityCalculatorCard initialAmount={50000} initialRate={8.5} bankName="Suryoday SFB" />
            <DICGCTrustBadge />
          </>
        )}
        {intent === 'fd_booking' && <BookingFlowCard />}
        {intent === 'senior_citizen' && (
          <>
            <SeniorCitizenCard />
            <MaturityCalculatorCard initialAmount={100000} initialRate={8.5} bankName="Suryoday SFB" />
          </>
        )}
        {intent === 'trust_safety' && <DICGCTrustBadge />}
        {intent === 'tax_saver' && (
          <>
            <TaxSaverFDCard />
            <DICGCTrustBadge />
          </>
        )}
        {intent === 'fd_quiz' && <FDQuizCard />}
        {intent === 'rbi_timing' && <RBITimingCard />}
        {intent === 'whatsapp_share' && <BankComparatorCard />}
      </div>
    );
  };

  return (
    <div className={`flex flex-col w-full my-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <div 
        className={`max-w-[85%] p-3 shadow-sm ${
          isUser 
            ? 'bg-primary text-white rounded-2xl rounded-br-sm' 
            : 'bg-white border text-textPrimary rounded-2xl rounded-bl-sm border-l-4 border-l-primary'
        }`}
      >
        <p className="text-[17px] leading-snug whitespace-pre-wrap">
          {message.content}
          {isStreaming && <span className="inline-block w-2.5 h-4 bg-primaryLight animate-pulse ml-1 align-middle" />}
        </p>
        
        {!isUser && voiceMode && !isStreaming && (
          <div 
            className="mt-3 flex items-center gap-2 border-t pt-2 border-gray-100 cursor-pointer text-primaryLight hover:text-primary transition-colors"
            onClick={handleListenClick}
          >
             <PlayCircle size={20} />
             <span className="text-sm font-medium">Boliye (Listen)</span>
          </div>
        )}
      </div>

      {/* Cards rendered below the message bubble */}
      {!isUser && !isStreaming && renderCards()}
    </div>
  );
};

export default MessageBubble;
