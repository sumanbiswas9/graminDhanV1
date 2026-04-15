import { create } from 'zustand';
import type { SessionState, UserProfile } from '../types/session';
import { GraminDhanAPI } from '../services/api';

interface SessionStore extends SessionState {
  initSession: () => Promise<void>;
  restoreSession: () => Promise<boolean>;
  setLanguage: (lang: string, source: 'gps' | 'ip' | 'browser' | 'manual') => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setOnlineStatus: (status: boolean) => void;
  destroySession: () => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessionId: null,
  detectedLanguage: 'hi',
  languageSource: 'browser',
  detectedCity: null,
  userProfile: {
    isSeniorCitizen: false,
    estimatedAge: null,
    city: null,
    savingsAmount: null,
  },
  isOnline: true,

  initSession: async () => {
    try {
      // Try to get GPS coordinates
      let latitude: number | undefined;
      let longitude: number | undefined;

      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation?.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
      } catch {
        // GPS not available, fall back to IP/browser detection
      }

      const data = await GraminDhanAPI.initSession(latitude, longitude, navigator.language);
      const sessionData = data.data || data;

      set({
        sessionId: sessionData.sessionId,
        detectedLanguage: sessionData.detectedLanguage || 'hi',
        languageSource: sessionData.languageSource || 'browser',
        detectedCity: sessionData.city || null,
      });

      // Persist session ID to localStorage for recovery
      localStorage.setItem('gd_session_id', sessionData.sessionId);
      localStorage.setItem('gd_session_lang', sessionData.detectedLanguage || 'hi');
    } catch (error) {
      console.error('Session init failed, using local fallback:', error);
      // Fallback: create a local-only session
      const fallbackId = crypto.randomUUID();
      set({ sessionId: fallbackId });
      localStorage.setItem('gd_session_id', fallbackId);
    }
  },

  restoreSession: async () => {
    const savedSessionId = localStorage.getItem('gd_session_id');
    const savedLang = localStorage.getItem('gd_session_lang');

    if (savedSessionId) {
      try {
        // Verify session is still valid by fetching it
        const data = await GraminDhanAPI.getSession(savedSessionId);
        const sessionData = data.data || data;

        set({
          sessionId: savedSessionId,
          detectedLanguage: sessionData.detectedLanguage || savedLang || 'hi',
          languageSource: sessionData.languageSource || 'browser',
          detectedCity: sessionData.city || null,
        });
        return true;
      } catch {
        // Session expired — clear and create new
        localStorage.removeItem('gd_session_id');
        localStorage.removeItem('gd_session_lang');
        return false;
      }
    }
    return false;
  },

  setLanguage: (lang, source) => {
    set({ detectedLanguage: lang, languageSource: source });
    localStorage.setItem('gd_session_lang', lang);
  },

  updateProfile: (profile) => {
    set((state) => ({
      userProfile: { ...state.userProfile, ...profile }
    }));
  },

  setOnlineStatus: (status) => {
    set({ isOnline: status });
  },

  destroySession: () => {
    localStorage.removeItem('gd_session_id');
    localStorage.removeItem('gd_session_lang');
    set({
      sessionId: null,
      detectedLanguage: 'hi',
      languageSource: 'browser',
      detectedCity: null,
      userProfile: {
        isSeniorCitizen: false,
        estimatedAge: null,
        city: null,
        savingsAmount: null,
      },
    });
  },
}));
