import { useState, useEffect } from 'react';
import { calculateMaturity } from '../../utils/maturityCalculator';

const EarningsSlider = () => {
  const [amount, setAmount] = useState(50000);
  const [tenor, setTenor] = useState(12);
  // We should ideally read it from user store, mock for now
  const [isSenior] = useState(false);

  const [result, setResult] = useState(() => calculateMaturity(amount, 8.5, tenor, isSenior));

  useEffect(() => {
    const handler = setTimeout(() => {
      setResult(calculateMaturity(amount, 8.5, tenor, isSenior));
    }, 100);
    return () => clearTimeout(handler);
  }, [amount, tenor, isSenior]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 w-full max-w-md mx-auto my-3">
      <h3 className="font-heading font-bold text-lg text-primary mb-4">Earnings Calculator</h3>
      
      <div className="mb-4">
        <label htmlFor="amount-slider" className="text-sm font-medium text-textSecondary flex justify-between">
          Amount (₹)
          <span className="font-bold text-primary">₹{amount.toLocaleString('en-IN')}</span>
        </label>
        <input 
          id="amount-slider"
          type="range" 
          min="1000" 
          max="1000000" 
          step="1000"
          value={amount} 
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full accent-primary h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mt-2"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>₹10K</span>
          <span>₹1L</span>
          <span>₹10L</span>
        </div>
      </div>

      <div className="mb-6">
        <label className="text-sm font-medium text-textSecondary mb-2 block">
          Duration (Tenor)
        </label>
        <div className="flex gap-2">
          {[3, 6, 12, 24, 36].map(t => (
            <button
              key={t}
              onClick={() => setTenor(t)}
              className={`flex-1 py-1.5 rounded text-sm font-medium transition-colors ${tenor === t ? 'bg-primary text-white' : 'bg-gray-100 text-textSecondary hover:bg-gray-200'}`}
            >
              {t}M
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#f0f9f4] p-4 rounded-lg flex flex-col items-center justify-center text-center">
        <span className="text-sm text-primary font-medium">Maturity Amount</span>
        <div className="text-3xl font-heading font-bold text-primary mt-1">
          <div>
            ₹{result.maturityAmount.toLocaleString('en-IN')}
          </div>
        </div>
        
        <div className="text-sm text-textSecondary mt-2">
          Interest Earned: <span className="font-bold text-success">+₹{result.interestEarned.toLocaleString('en-IN')}</span>
        </div>

        {result.riceBags > 0 && (
          <div className="mt-3 bg-white px-3 py-1.5 rounded-full shadow-sm text-sm font-medium text-accent border border-accentLight flex items-center gap-2">
            🌾 ~{result.riceBags} bori chawal ke barabar
          </div>
        )}
      </div>

    </div>
  );
};

export default EarningsSlider;
