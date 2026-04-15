import { useState } from 'react';

const MOCK_BANKS = [
  { id: 'suryoday', name: 'Suryoday SFB', rate: 8.5, minAmount: 1000, branchHover: true, badge: 'Highest Rate' },
  { id: 'jana', name: 'Jana SFB', rate: 8.25, minAmount: 1000, branchHover: true, badge: '' },
  { id: 'sbi', name: 'State Bank of India', rate: 6.8, minAmount: 1000, branchHover: true, badge: 'Most Trusted' },
];

const BankComparatorCard = () => {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 w-full max-w-md mx-auto my-3">
      <h3 className="font-heading font-bold text-lg text-primary mb-3">Padosi Bank Comparator</h3>
      
      <div className="flex flex-col gap-3">
        {MOCK_BANKS.map((bank) => (
          <div 
            key={bank.id} 
            className="border border-gray-100 rounded-lg p-3 cursor-pointer hover:border-primaryLight transition-colors"
            onClick={() => setExpanded(expanded === bank.id ? null : bank.id)}
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="font-bold text-textPrimary">{bank.name}</div>
                {bank.badge && (
                  <span className={`text-[10px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded text-white ${bank.badge === 'Highest Rate' ? 'bg-success' : 'bg-dicgcBadge'}`}>
                    {bank.badge}
                  </span>
                )}
              </div>
              <div className="text-right">
                <div className="text-xl font-heading font-bold text-success">{bank.rate}%</div>
                <div className="text-xs text-textSecondary">for 12 Months</div>
              </div>
            </div>
            
            {expanded === bank.id && (
              <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-sm">
                <div className="flex justify-between mb-1">
                  <span className="text-textSecondary">Min Amount:</span>
                  <span className="font-medium">₹{bank.minAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between mb-3">
                  <span className="text-textSecondary">Branch Nearby:</span>
                  <span className="font-medium text-success">Yes ✓</span>
                </div>
                <button className="w-full py-2 bg-primary text-white rounded font-medium shadow-sm hover:bg-primaryLight">
                  Chunein (Select)
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BankComparatorCard;
