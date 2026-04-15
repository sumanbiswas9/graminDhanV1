export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  duration?: number;
}

export let toastListeners: Array<(toasts: ToastMessage[]) => void> = [];
export let toastQueue: ToastMessage[] = [];

export const notifyListeners = () => {
  toastListeners.forEach((listener) => listener([...toastQueue]));
};

export const addToastListener = (listener: (toasts: ToastMessage[]) => void) => {
  toastListeners.push(listener);
};

export const removeToastListener = (listener: (toasts: ToastMessage[]) => void) => {
  toastListeners = toastListeners.filter((l) => l !== listener);
};

export const removeToastFromQueue = (id: string) => {
  toastQueue = toastQueue.filter((t) => t.id !== id);
  notifyListeners();
};

/**
 * Show a toast from anywhere in the app.
 */
export const showToast = (type: ToastMessage['type'], message: string, duration: number = 4000) => {
  const id = crypto.randomUUID();
  toastQueue.push({ id, type, message, duration });
  notifyListeners();

  setTimeout(() => {
    removeToastFromQueue(id);
  }, duration);
};
