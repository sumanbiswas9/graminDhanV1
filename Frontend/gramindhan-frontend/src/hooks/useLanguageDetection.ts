import { useEffect, useCallback } from 'react';
import { useSessionStore } from '../store/sessionStore';
import { GraminDhanAPI } from '../services/api';

/**
 * Hook for detecting user's language using GPS → IP → Browser → Default chain.
 * Extracted from sessionStore for modularity (per documentation spec).
 */
export const useLanguageDetection = () => {
  const setLanguage = useSessionStore((s) => s.setLanguage);
  const detectedLanguage = useSessionStore((s) => s.detectedLanguage);
  const languageSource = useSessionStore((s) => s.languageSource);

  /**
   * Re-detect language (useful after GPS permission grant).
   */
  const redetect = useCallback(async () => {
    try {
      let latitude: number | undefined;
      let longitude: number | undefined;

      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation?.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
      } catch {
        // GPS not available
      }

      const data = await GraminDhanAPI.detectLanguage(
        latitude,
        longitude,
        navigator.language
      );
      const langData = data.data || data;

      if (langData.detectedLanguage) {
        setLanguage(langData.detectedLanguage, langData.detectionSource || 'browser');
      }
    } catch (error) {
      console.warn('Language re-detection failed:', error);
    }
  }, [setLanguage]);

  return {
    detectedLanguage,
    languageSource,
    redetect,
  };
};

export default useLanguageDetection;
