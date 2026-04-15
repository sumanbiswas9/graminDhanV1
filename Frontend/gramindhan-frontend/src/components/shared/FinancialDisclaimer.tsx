import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useSessionStore } from '../../store/sessionStore';

const disclaimerText: Record<string, string> = {
  hi: 'Yeh platform sirf jaankari ke liye hai. Yeh financial advice nahi hai. FD book karne se pehle apne bank se confirm karein. GraminDhan AI kisi bhi financial nuksan ke liye zimmedar nahi hai.',
  bho: 'E platform sirf jaankari ke khaatir ba. E financial advice naikhe. FD book kare se pehle aapan bank se confirm karin. GraminDhan AI kaunno financial nuksan ke liye zimmedar naikhe.',
  bn: 'Ei platform shudhu tothyo-r jonyo. Eta kono financial poramorsho noy. FD book korar aage apnar bank theke nishchit korun. GraminDhan AI kono arthik xoti-r jonyo dayee noy.',
  mr: 'He platform faqat maahitisaathi aahe. He aarthik salha naahi. FD book karanyaapoorvi tumchya bank-kadoon khaatri kara. GraminDhan AI kontyaahi aarthik nuksan-saathi jabaabaadaar naahi.',
  en: 'This platform is for informational purposes only. This is not financial advice. Please confirm with your bank before booking an FD. GraminDhan AI is not responsible for any financial loss.',
};

interface FinancialDisclaimerProps {
  compact?: boolean;
  className?: string;
}

const FinancialDisclaimer: React.FC<FinancialDisclaimerProps> = ({ compact = false, className = '' }) => {
  const language = useSessionStore((s) => s.detectedLanguage);
  const text = disclaimerText[language] || disclaimerText['hi'];

  if (compact) {
    return (
      <p className={`text-xs text-gray-400 text-center px-4 ${className}`}>
        ⚠️ {text}
      </p>
    );
  }

  return (
    <div className={`flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl ${className}`}>
      <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-amber-800 leading-relaxed">
        {text}
      </p>
    </div>
  );
};

export default FinancialDisclaimer;
