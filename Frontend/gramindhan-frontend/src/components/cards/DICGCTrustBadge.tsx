import React from 'react';
import { ShieldCheck } from 'lucide-react';

const DICGCTrustBadge: React.FC = () => {
  return (
    <div className="bg-[#EBF5FB] border border-[#d6eaf8] p-3 rounded-lg flex items-center gap-3 my-2 shadow-sm w-full max-w-md mx-auto">
      <div className="bg-dicgcBadge text-white p-2 rounded-full flex-shrink-0 shadow-inner">
        <ShieldCheck size={24} />
      </div>
      <div>
        <h4 className="font-bold text-dicgcBadge text-sm font-heading">RBI/DICGC Protected</h4>
        <p className="text-xs text-[#2874A6] leading-tight mt-0.5">
          Sarkar ki guarantee — Aapka ₹5 lakh tak ka paisa bank band hone par bhi surakshit hai.
        </p>
      </div>
    </div>
  );
};

export default DICGCTrustBadge;
