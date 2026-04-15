import React, { useRef, useCallback } from 'react';
import { Share2, Download } from 'lucide-react';
import { formatCurrency } from '../../utils/numberFormat';
import { formatDate } from '../../utils/dateFormat';
import { useSessionStore } from '../../store/sessionStore';

interface MaturityShareCardProps {
  bankName: string;
  amount: number;
  tenorMonths: number;
  ratePercent: number;
  maturityAmount: number;
  maturityDate: string;
  onDismiss?: () => void;
}

const MaturityShareCard: React.FC<MaturityShareCardProps> = ({
  bankName,
  amount,
  tenorMonths,
  ratePercent,
  maturityAmount,
  maturityDate,
  onDismiss,
}) => {
  const language = useSessionStore((s) => s.detectedLanguage);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 400);
    gradient.addColorStop(0, '#2D6A4F');
    gradient.addColorStop(1, '#1B4332');
    ctx.fillStyle = gradient;
    ctx.roundRect(0, 0, 600, 400, 20);
    ctx.fill();

    // Decorative pattern
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 600; i += 40) {
      ctx.fillRect(i, 0, 1, 400);
    }

    // Header
    ctx.fillStyle = '#E8B931';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('🌾 GraminDhan AI', 30, 50);

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(language === 'en' ? 'My FD Investment Summary' : 'Meri FD Nivesh Summary', 30, 75);

    // Divider
    ctx.fillStyle = '#E8B931';
    ctx.fillRect(30, 90, 540, 2);

    // Bank name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(bankName, 30, 130);

    // Details grid
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    const labels = language === 'en' 
      ? ['Amount Invested', 'Duration', 'Interest Rate', 'Maturity Date']
      : ['Lagayi Rashi', 'Samay', 'Byaaj Dar', 'Paripakva Tarikh'];
    const values = [
      formatCurrency(amount),
      `${tenorMonths} ${language === 'en' ? 'months' : 'mahine'}`,
      `${ratePercent}% p.a.`,
      formatDate(maturityDate),
    ];

    labels.forEach((label, i) => {
      const x = i < 2 ? 30 : 310;
      const y = i % 2 === 0 ? 170 : 230;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(label, x, y);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(values[i], x, y + 22);
    });

    // Maturity amount highlight
    ctx.fillStyle = 'rgba(232, 185, 49, 0.15)';
    ctx.roundRect(30, 275, 540, 70, 12);
    ctx.fill();

    ctx.fillStyle = '#E8B931';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(language === 'en' ? 'Total You Will Receive' : 'Aapko Milega', 50, 305);
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(formatCurrency(maturityAmount), 50, 335);

    // Footer
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('gramindhan.ai — Vernacular FD Advisor for Bharat', 30, 385);

    return canvas.toDataURL('image/png');
  }, [bankName, amount, tenorMonths, ratePercent, maturityAmount, maturityDate, language]);

  const handleDownload = () => {
    const dataUrl = generateImage();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `GraminDhan-FD-${bankName.replace(/\s+/g, '-')}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleWhatsAppShare = () => {
    const text = language === 'en'
      ? `I invested ${formatCurrency(amount)} in ${bankName} FD — will get ${formatCurrency(maturityAmount)} in ${tenorMonths} months! 🌾 Check GraminDhan AI`
      : `Maine ${bankName} mein ${formatCurrency(amount)} lagaye — ${tenorMonths} mahine mein ${formatCurrency(maturityAmount)} milenge! 🌾 GraminDhan AI dekho`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 p-5 shadow-md animate-fade-in"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-emerald-700" />
          <h3 className="font-bold text-gray-900">
            {language === 'en' ? 'Share Your FD Summary' : 'Apni FD Summary Share Karein'}
          </h3>
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
        )}
      </div>

      {/* Hidden canvas for PNG generation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Preview */}
      <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 rounded-xl p-4 text-white mb-4">
        <p className="text-amber-300 font-bold text-lg mb-1">🌾 GraminDhan AI</p>
        <p className="font-semibold">{bankName}</p>
        <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
          <div>
            <span className="text-emerald-300 text-xs block">{language === 'en' ? 'Invested' : 'Lagaya'}</span>
            <span className="font-bold">{formatCurrency(amount)}</span>
          </div>
          <div>
            <span className="text-emerald-300 text-xs block">{language === 'en' ? 'Duration' : 'Samay'}</span>
            <span className="font-bold">{tenorMonths} {language === 'en' ? 'months' : 'mahine'}</span>
          </div>
          <div className="col-span-2 bg-emerald-900/50 rounded-lg p-2 mt-1">
            <span className="text-emerald-300 text-xs block">{language === 'en' ? 'You Will Get' : 'Milega'}</span>
            <span className="font-bold text-xl text-amber-300">{formatCurrency(maturityAmount)}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium text-gray-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          {language === 'en' ? 'Save Image' : 'Photo Save'}
        </button>
        <button
          onClick={handleWhatsAppShare}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 rounded-xl text-sm font-medium text-white transition-colors"
        >
          <Share2 className="w-4 h-4" />
          WhatsApp
        </button>
      </div>
    </div>
  );
};

export default MaturityShareCard;
