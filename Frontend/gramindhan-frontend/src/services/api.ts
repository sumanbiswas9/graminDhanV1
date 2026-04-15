import axios from 'axios';
import { useSessionStore } from '../store/sessionStore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor to inject Session ID
apiClient.interceptors.request.use((config) => {
  const sessionId = useSessionStore.getState().sessionId;
  if (sessionId) {
    config.headers['X-Session-ID'] = sessionId;
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired — trigger re-init
      console.warn('Session expired, clearing...');
      useSessionStore.getState().destroySession();
    }
    if (error.response?.status === 429) {
      console.warn('Rate limited. Retry after:', error.response.headers['retry-after']);
    }
    return Promise.reject(error);
  }
);

// ----------------------------------------------------------------------------
// MyMemory Translation API (Free, No API Key Required)
// ----------------------------------------------------------------------------

// Language pair codes for MyMemory translation (from English)
const TRANSLATION_LANG_PAIRS: Record<string, string> = {
  hi: 'en|hi',
  bn: 'en|bn',
  mr: 'en|mr',
  en: 'en|en',
  bho: 'en|hi', // Bhojpuri — fallback to Hindi
};

/**
 * Translate text using MyMemory API (free, no API key).
 * Falls back to original text on failure.
 */
async function translateText(text: string, langPair: string): Promise<string> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.responseData.translatedText || text;
  } catch (err) {
    console.error('MyMemory translation failed, returning original text:', err);
    return text; // Fallback: return original text, do not crash
  }
}

/**
 * Translate text from English to the user's selected language.
 * If languageCode is 'en', returns original text.
 */
export async function translateToUserLanguage(text: string, languageCode: string): Promise<string> {
  if (languageCode === 'en') return text;
  const langPair = TRANSLATION_LANG_PAIRS[languageCode] || 'en|hi';
  return translateText(text, langPair);
}

// ----------------------------------------------------------------------------
// Web Speech Synthesis API (Text-to-Speech, Free, Built into Browser)
// ----------------------------------------------------------------------------

const TTS_LANG_MAP: Record<string, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  bho: 'hi-IN', // Bhojpuri — use Hindi voice
  bn: 'bn-IN',
  mr: 'mr-IN',
};

/**
 * Speak text aloud using the Web Speech Synthesis API.
 * Zero cost, no API key, built into the browser.
 */
export function speakText(text: string, languageCode: string): void {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not available in this browser.');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = TTS_LANG_MAP[languageCode] || 'hi-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

// Wait for voices to load (they may not be available immediately)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    // Voices are now loaded and ready
    window.speechSynthesis.getVoices();
  };
}

// ----------------------------------------------------------------------------
// API Methods
// ----------------------------------------------------------------------------
export const GraminDhanAPI = {
  // Session Init
  initSession: async (latitude?: number, longitude?: number, browserLang?: string) => {
    const headers: Record<string, string> = {};
    if (latitude && longitude) {
      headers['X-GPS-LAT'] = latitude.toString();
      headers['X-GPS-LNG'] = longitude.toString();
    }
    if (browserLang) {
      headers['Accept-Language'] = browserLang;
    }
    const res = await apiClient.post('/session/init', {}, { headers });
    return res.data;
  },

  // Session Restore
  getSession: async (sessionId: string) => {
    const res = await apiClient.get(`/session/${sessionId}`);
    return res.data;
  },

  // Session Update
  updateSession: async (sessionId: string, data: Record<string, unknown>) => {
    const res = await apiClient.put(`/session/${sessionId}`, data);
    return res.data;
  },

  // Session Delete (DPDPA compliance)
  deleteSession: async (sessionId: string) => {
    const res = await apiClient.delete(`/session/${sessionId}`);
    return res.data;
  },

  // Language detection
  setLanguage: async (languageCode: string) => {
    const res = await apiClient.post('/language/set', { languageCode });
    return res.data;
  },

  detectLanguage: async (latitude?: number, longitude?: number, browserLang?: string) => {
    const headers: Record<string, string> = {};
    if (latitude && longitude) {
      headers['X-GPS-LAT'] = latitude.toString();
      headers['X-GPS-LNG'] = longitude.toString();
    }
    if (browserLang) {
      headers['Accept-Language'] = browserLang;
    }
    const res = await apiClient.get('/language/detect', { headers });
    return res.data;
  },

  // FD Rates
  getFDRates: async (city?: string, tenor?: number) => {
    const params: Record<string, string> = {};
    if (city) params.city = city;
    if (tenor) params.tenor = tenor.toString();
    const res = await apiClient.get('/fd-rates', { params });
    return res.data;
  },

  getRatesByBank: async (bankId: string) => {
    const res = await apiClient.get(`/fd-rates/bank/${bankId}`);
    return res.data;
  },

  calculateMaturity: async (data: {
    principal: number;
    ratePercent: number;
    tenorMonths: number;
    payoutType: string;
    isSeniorCitizen: boolean;
    applyTDS: boolean;
    panProvided: boolean;
  }) => {
    const res = await apiClient.post('/fd-rates/calculate', data);
    return res.data;
  },

  // Booking
  initBooking: async (bankId: string) => {
    const sessionId = useSessionStore.getState().sessionId;
    const res = await apiClient.post('/booking/start', { sessionId, bankId });
    return res.data;
  },

  submitBookingStep: async (bookingId: string, step: number, data: Record<string, unknown>) => {
    const res = await apiClient.put(`/booking/${bookingId}/step`, { step, ...data });
    return res.data;
  },

  confirmBooking: async (bookingId: string) => {
    const res = await apiClient.post(`/booking/${bookingId}/confirm`);
    return res.data;
  },

  abandonBooking: async (bookingId: string, abandonedAtStep: number, reason: string) => {
    const res = await apiClient.post(`/booking/${bookingId}/abandon`, { abandonedAtStep, reason });
    return res.data;
  },

  getBookingStatus: async (bookingId: string) => {
    const res = await apiClient.get(`/booking/${bookingId}/status`);
    return res.data;
  },

  // Voice Interaction — now handled client-side via Web Speech API.
  // This method is kept for backward compatibility but is no longer called.
  uploadVoiceMessage: async (audioBlob: Blob, languageCode: string) => {
    const formData = new FormData();
    formData.append('audioFile', audioBlob, 'record.webm');
    formData.append('languageCode', languageCode);

    const res = await apiClient.post('/chat/voice', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // AA Sandbox
  aaInitiateConsent: async () => {
    const sessionId = useSessionStore.getState().sessionId;
    const res = await apiClient.post('/aa/consent/initiate', { sessionId });
    return res.data;
  },

  aaPollStatus: async (consentHandle: string) => {
    const res = await apiClient.get(`/aa/consent/${consentHandle}/status`);
    return res.data;
  },

  aaGetInsights: async () => {
    const res = await apiClient.get('/aa/insights');
    return res.data;
  },

  // Notifications
  scheduleMaturityReminder: async (bookingId: string) => {
    const res = await apiClient.post('/notifications/maturity-reminder', { bookingId });
    return res.data;
  },

  // Chat history
  getChatHistory: async (sessionId: string) => {
    const res = await apiClient.get(`/chat/history/${sessionId}`);
    return res.data;
  },
};
