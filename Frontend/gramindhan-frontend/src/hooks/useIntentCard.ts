import { useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import type { CardType } from '../types/chat';

/**
 * Hook to react to AI-detected intents and trigger appropriate UI cards.
 */
export function useIntentCard() {
  const activeCards = useChatStore((s) => s.activeCards);
  const detectedIntent = useChatStore((s) => s.detectedIntent);
  const showCard = useChatStore((s) => s.showCard);
  const dismissCard = useChatStore((s) => s.dismissCard);

  useEffect(() => {
    if (!detectedIntent) return;

    // Auto-trigger cards based on intent
    const cardMap: Partial<Record<string, CardType>> = {
      SAFETY_CONCERN: 'SAFETY_CONCERN',
      BANK_COMPARISON: 'BANK_COMPARISON',
      BOOKING_INTENT: 'BOOKING_INTENT',
      SENIOR_RATE: 'SENIOR_RATE',
      TAX_QUERY: 'TAX_QUERY',
      RBI_TIMING: 'RBI_TIMING',
    };

    const card = cardMap[detectedIntent];
    if (card && !activeCards.includes(card)) {
      showCard(card);
    }
  }, [activeCards, detectedIntent, showCard]);

  return { activeCards, dismissCard };
}
