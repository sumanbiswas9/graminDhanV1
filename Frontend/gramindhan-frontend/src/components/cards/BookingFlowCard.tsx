import { useRef, useEffect } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import html2canvas from 'html2canvas';

const DEMO_BANK_ID = 'equitas-sfb';
const DEMO_BANK_NAME = 'Equitas Small Finance Bank';

const BookingFlowCard = () => {
  const { currentStep, bookingData, submitStep, startBooking } = useBookingStore();
  const summaryRef = useRef<HTMLDivElement>(null);

  // Auto-start booking when card appears
  useEffect(() => {
    if (!bookingData.bookingId) {
      void startBooking(DEMO_BANK_ID, DEMO_BANK_NAME);
    }
  }, [bookingData.bookingId, startBooking]);

  const advanceStep = (data: Record<string, unknown>) => {
    void submitStep(currentStep + 1, data);
  };

  const handleShareWhatsApp = async () => {
    if (summaryRef.current) {
      try {
        const canvas = await html2canvas(summaryRef.current);
        const dataUrl = canvas.toDataURL('image/png');
        
        // Native web share API
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'maturity_summary.png', { type: 'image/png' });
        
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Maturity Summary',
            text: 'Mera FD detail dekho GraminDhan par.',
            files: [file]
          });
        } else {
          // Fallback just open WhatsApp
          const waUrl = `https://wa.me/?text=${encodeURIComponent('Meri FD pakki ho gayi! 8.5% byaaj. GraminDhan AI par check karo: https://gramindhan.in')}`;
          window.open(waUrl, '_blank');
        }
      } catch (err) {
        console.error("Failed to share", err);
      }
    }
  };

  const subscribeToPush = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
           new Notification('GraminDhan', { 
             body: 'Maturity reminder set ho gaya hai!',
             icon: '/vite.svg'
           });
        }
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-primaryLight p-4 w-full max-w-md mx-auto my-4 overflow-hidden">
      <h3 className="font-heading font-bold text-lg text-primary mb-2 border-b pb-2">FD Booking - Step {currentStep + 1}/5</h3>
      
      {currentStep === 0 && (
        <div className="animate-fade-in">
          <p className="font-medium text-textPrimary mb-4">Aap kitna paisa lagana chahte ho?</p>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[10000, 25000, 50000, 100000].map(amt => (
              <button 
                key={amt}
                onClick={() => advanceStep({ amount: amt })}
                className="py-2 border border-primaryLight text-primary font-bold rounded hover:bg-primaryLight hover:text-white transition"
              >
                ₹{amt.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {currentStep === 1 && (
        <div className="animate-fade-in">
          <p className="font-medium text-textPrimary mb-4">Kitne time ke liye lagana hai?</p>
          <div className="flex flex-col gap-2 mb-4">
            {[
              { m: 6, label: '6 Mahina (1 Fasal)' },
              { m: 12, label: '1 Saal (Sabse Zyada Faida)' },
              { m: 24, label: '2 Saal' }
            ].map(opt => (
               <button 
                key={opt.m}
                onClick={() => advanceStep({ tenorMonths: opt.m })}
                className="py-3 px-4 border border-gray-200 text-left font-bold rounded hover:border-primaryLight flex justify-between items-center transition"
              >
                <span>{opt.label}</span>
                <span className="text-primary text-sm">{opt.m === 12 ? '8.5%' : '8.0%'}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="animate-fade-in">
          <p className="font-medium text-textPrimary mb-4">Byaaj kab chahiye?</p>
          <div className="flex flex-col gap-2 mb-4">
            <button onClick={() => advanceStep({ payoutType: 'at_maturity' })} className="p-3 border rounded text-left hover:border-primary">
               <b>Sab Ek Saath (At Maturity)</b>
               <div className="text-xs text-textSecondary mt-1">Poora paisa ek saath, compound hoke.</div>
            </button>
            <button onClick={() => advanceStep({ payoutType: 'monthly' })} className="p-3 border rounded text-left hover:border-primary">
               <b>Har Mahine</b>
               <div className="text-xs text-textSecondary mt-1">Thoda-thoda bank account mein.</div>
            </button>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="animate-fade-in text-center p-4">
          <p className="mb-4 text-left font-medium">Bina PAN card ke 20% TDS (tax) katega. Aapke paas Aadhaar aur PAN ready hai?</p>
          <button 
            onClick={() => advanceStep({ kycConfirmed: true })} 
            className="w-full bg-primary text-white py-2 rounded font-bold shadow-md hover:bg-primaryLight"
          >
             Haan, Ready hai (Proceed to e-KYC)
          </button>
        </div>
      )}

      {currentStep > 3 && (
        <div className="animate-fade-in">
          <div ref={summaryRef} className="bg-gradient-to-br from-green-50 text-center to-white p-4 border rounded-xl shadow-sm mb-4">
            <h4 className="text-xl font-heading font-bold text-success">Badhai Ho! 🎉</h4>
            <p className="text-sm text-textSecondary mb-3">Aapka paisa kaam pe lag gaya.</p>
            <div className="text-3xl font-bold text-primary my-2">₹54,250</div>
            <p className="text-xs">Milega after 12 months</p>
            <div className="mt-3 bg-white px-3 py-1.5 rounded-full shadow-sm text-xs font-medium text-accent border border-accentLight inline-flex items-center gap-2">
              🌾 ~2 bori chawal ke barabar byaaj
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <button 
              onClick={handleShareWhatsApp}
              className="w-full bg-[#25D366] text-white py-2.5 rounded font-bold hover:bg-opacity-90 flex items-center justify-center gap-2"
            >
               WhatsApp Par Share Karein
            </button>
            <button 
              onClick={subscribeToPush}
              className="w-full border border-primary text-primary py-2.5 rounded font-bold hover:bg-gray-50 flex items-center justify-center gap-2"
            >
               Reminder Lagayein ⏰
            </button>
            <button className="w-full text-textSecondary text-sm underline mt-2 hover:text-primary">
               Maturity Date: 12 April 2027
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default BookingFlowCard;
