import React from 'react';
import { Sparkles } from 'lucide-react';

const SeniorCitizenCard: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-[#FFFBF2] to-[#FFECD2] border border-[#FFD166] p-3 rounded-lg flex items-center gap-3 my-2 shadow-sm w-full max-w-md mx-auto">
      <div className="bg-accent text-white p-2 rounded-full flex-shrink-0 shadow-inner">
        <Sparkles size={20} />
      </div>
      <div>
        <h4 className="font-bold text-accent font-heading text-sm">Buzurgon Ke Liye Special</h4>
        <p className="text-xs text-textSecondary leading-tight mt-0.5">
          Aapko har FD par <b>0.50% extra</b> byaaj milega. Yeh bank ka special offer hai.
        </p>
      </div>
    </div>
  );
};

export default SeniorCitizenCard;
