import React, { useState, useMemo } from 'react';
import { Calculator, TrendingUp } from 'lucide-react';
import { calculateMaturity } from '../../utils/maturityCalculator';
import { formatCurrency } from '../../utils/numberFormat';
import { getTopEquivalent } from '../../utils/localEquivalents';
import { useSessionStore } from '../../store/sessionStore';

interface MaturityCalculatorCardProps {
  initialAmount?: number;
  initialRate?: number;
  bankName?: string;
  onDismiss?: () => void;
}

const MaturityCalculatorCard: React.FC<MaturityCalculatorCardProps> = ({
  initialAmount = 50000,
  initialRate = 7.5,
  bankName,
  onDismiss,
}) => {
  const language = useSessionStore((s) => s.detectedLanguage);
  const [amount, setAmount] = useState(initialAmount);
  const [tenor, setTenor] = useState(12);
  const [isSenior, setIsSenior] = useState(false);

  const result = useMemo(
    () => calculateMaturity(amount, initialRate, tenor, isSenior),
    [amount, initialRate, tenor, isSenior]
  );

  const topEquivalent = useMemo(
    () => getTopEquivalent(result.interestEarned, language),
    [result.interestEarned, language]
  );

  const tenors = [3, 6, 12, 18, 24, 36, 60];

  return (
    <div
      className="bg-gradient-to-br from-emerald-50 to-amber-50 rounded-2xl border border-emerald-200 p-5 shadow-md animate-fade-in"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-700" />
          <h3 className="font-bold text-emerald-900 text-lg">
            {language === 'en' ? 'FD Calculator' : 'FD Calculator'}
          </h3>
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
        )}
      </div>

      {bankName && (
        <p className="text-sm text-gray-600 mb-3">
          {bankName} — {initialRate}% p.a.
        </p>
      )}

      {/* Amount Slider */}
      <div className="mb-4">
        <label htmlFor="amount-slider" className="block text-sm font-medium text-gray-700 mb-1">
          {language === 'en' ? 'Amount' : 'Rashi'}: {formatCurrency(amount)}
        </label>
        <input
          id="amount-slider"
          type="range"
          min={5000}
          max={1000000}
          step={5000}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-700"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>₹5,000</span>
          <span>₹10,00,000</span>
        </div>
      </div>

      {/* Tenor Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'en' ? 'Duration' : 'Samay'}
        </label>
        <div className="flex flex-wrap gap-2">
          {tenors.map((t) => (
            <button
              key={t}
              onClick={() => setTenor(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                tenor === t
                  ? 'bg-emerald-700 text-white shadow-md'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-emerald-300'
              }`}
            >
              {t >= 12 ? `${t / 12}Y` : `${t}M`}
            </button>
          ))}
        </div>
      </div>

      {/* Senior Citizen Toggle */}
      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={isSenior}
          onChange={(e) => setIsSenior(e.target.checked)}
          className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
        />
        <span className="text-sm text-gray-700">
          {language === 'en' ? 'Senior Citizen (60+)' : 'Buzurg (60+)'}
        </span>
      </label>

      {/* Results */}
      <div className="bg-white rounded-xl p-4 border border-emerald-100">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span className="text-sm font-semibold text-emerald-800">
            {language === 'en' ? 'You will earn' : 'Aapko milega'}
          </span>
        </div>
        <div className="text-2xl font-bold text-emerald-900 mb-1">
          {formatCurrency(result.maturityAmount)}
        </div>
        <div className="text-sm text-gray-600 mb-2">
          {language === 'en' ? 'Interest earned' : 'Byaaj kamayi'}: {formatCurrency(result.interestEarned)}
          {result.seniorBonus > 0 && (
            <span className="text-emerald-600 ml-1">
              (+{formatCurrency(result.seniorBonus)} {language === 'en' ? 'senior bonus' : 'buzurg bonus'})
            </span>
          )}
        </div>
        <div className="text-sm font-medium text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
          {topEquivalent}
        </div>
      </div>
    </div>
  );
};

export default MaturityCalculatorCard;
