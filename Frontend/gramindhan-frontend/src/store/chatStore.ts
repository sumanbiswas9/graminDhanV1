import { create } from 'zustand';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import type { Message, CardType } from '../types/chat';
import { useSessionStore } from './sessionStore';
import { streamDemoResponse } from '../utils/demoResponses';

interface ChatStore {
  messages: Message[];
  isStreaming: boolean;
  currentStreamText: string;
  activeCards: CardType[];
  detectedIntent: string | null;
  sendMessage: (text: string, languageCode: string) => Promise<void>;
  appendStreamToken: (token: string) => void;
  finaliseStream: (finalText: string, intent?: string, audioUrl?: string) => void;
  showCard: (card: CardType) => void;
  dismissCard: (card: CardType) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isStreaming: false,
  currentStreamText: '',
  activeCards: [],
  detectedIntent: null,

  sendMessage: async (text, languageCode) => {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      languageCode,
      timestamp: new Date()
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isStreaming: true,
      currentStreamText: '',
      detectedIntent: null,
    }));

    const sessionId = useSessionStore.getState().sessionId;
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

    let currentIntent: string | undefined = undefined;
    let currentAudioUrl: string | undefined = undefined;
    let backendSucceeded = false;

    // Create an abort controller so we can cancel if backend fails fast
    const abortController = new AbortController();

    try {
      // Attempt backend SSE with a 3-second connection timeout
      const connectionTimeout = setTimeout(() => abortController.abort(), 3000);

      await fetchEventSource(`${API_BASE_URL}/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId || '',
        },
        body: JSON.stringify({
          sessionId: sessionId || '',
          message: text,
          languageCode: languageCode,
          messageType: 'text',
          clientTimestamp: new Date().toISOString()
        }),
        signal: abortController.signal,
        onopen: async (res) => {
          clearTimeout(connectionTimeout);
          if (!res.ok) {
            // Server returned error — fall through to demo mode
            abortController.abort();
            return;
          }
          backendSucceeded = true;
        },
        onmessage(ev) {
          try {
            if (ev.event === 'token') {
              const data = JSON.parse(ev.data);
              get().appendStreamToken(data.token || data.text || '');
            } else if (ev.event === 'intent_detected') {
              const data = JSON.parse(ev.data);
              currentIntent = data.intent;
              set({ detectedIntent: data.intent });
            } else if (ev.event === 'card_trigger') {
              const data = JSON.parse(ev.data);
              get().showCard(data.cardType as CardType);
            } else if (ev.event === 'audio_ready') {
              const data = JSON.parse(ev.data);
              currentAudioUrl = data.audioUrl;
            } else if (ev.event === 'done') {
              const data = JSON.parse(ev.data);
              get().finaliseStream(
                data.fullResponse || get().currentStreamText,
                currentIntent,
                currentAudioUrl
              );
            }
          } catch (parseErr) {
            console.warn('SSE parse error:', parseErr);
          }
        },
        onerror(err) {
          clearTimeout(connectionTimeout);
          console.warn("SSE Error — switching to demo mode:", err);
          abortController.abort();
          throw err; // Stop retrying
        }
      });
    } catch {
      // Backend unavailable — use demo mode
    }

    // If backend didn't succeed, use demo mode streaming
    if (!backendSucceeded) {
      // Reset streaming state first in case we partially started
      set({ currentStreamText: '', isStreaming: true });

      await streamDemoResponse(
        text,
        (token) => get().appendStreamToken(token),
        (intent) => {
          currentIntent = intent;
          set({ detectedIntent: intent });
        },
        (card) => get().showCard(card as CardType),
        (fullText) => get().finaliseStream(fullText, currentIntent),
      );
    }
  },

  appendStreamToken: (token) => {
    set((state) => ({
      currentStreamText: state.currentStreamText + token
    }));
  },

  finaliseStream: (finalText, intent, audioUrl) => {
    set((state) => {
      const lastUserMsg = [...state.messages].reverse().find(m => m.role === 'user');
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: finalText,
        languageCode: lastUserMsg?.languageCode || 'hi',
        intent,
        audioUrl,
        timestamp: new Date()
      };

      return {
        messages: [...state.messages, assistantMsg],
        isStreaming: false,
        currentStreamText: ''
      };
    });
  },

  showCard: (card) => {
    set((state) => {
      // Avoid duplicates
      if (state.activeCards.includes(card)) return state;
      return { activeCards: [...state.activeCards, card] };
    });
  },

  dismissCard: (card) => {
    set((state) => ({
      activeCards: state.activeCards.filter(c => c !== card)
    }));
  },

  clearChat: () => {
    set({ messages: [], activeCards: [], currentStreamText: '', isStreaming: false, detectedIntent: null });
  }
}));
