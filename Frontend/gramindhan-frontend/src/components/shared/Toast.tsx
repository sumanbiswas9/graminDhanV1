import React, { useEffect, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { type ToastMessage, addToastListener, removeToastListener, removeToastFromQueue } from '../../utils/toast';

const iconMap = {
  success: <CheckCircle className="w-5 h-5 text-emerald-600" />,
  error: <AlertCircle className="w-5 h-5 text-red-600" />,
  info: <Info className="w-5 h-5 text-blue-600" />,
};

const bgMap = {
  success: 'bg-emerald-50 border-emerald-200',
  error: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
};

const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const listener = (updatedToasts: ToastMessage[]) => setToasts(updatedToasts);
    addToastListener(listener);
    return () => {
      removeToastListener(listener);
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    removeToastFromQueue(id);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg pointer-events-auto animate-fade-in ${bgMap[toast.type]}`}
          >
            {iconMap[toast.type]}
            <p className="flex-1 text-sm text-gray-800 font-medium">{toast.message}</p>
            <button
              onClick={() => dismiss(toast.id)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close toast"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </>
    </div>
  );
};

export default ToastContainer;
