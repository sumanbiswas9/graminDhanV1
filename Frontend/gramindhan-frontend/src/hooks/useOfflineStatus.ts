import { useEffect } from 'react';
import { useSessionStore } from '../store/sessionStore';

/**
 * Hook that monitors online/offline status and updates the global store.
 */
export function useOfflineStatus() {
  const setOnlineStatus = useSessionStore((s) => s.setOnlineStatus);
  const isOnline = useSessionStore((s) => s.isOnline);

  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Set initial state
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);

  return isOnline;
}
