import { useEffect, useRef } from 'react';
import { useChatStore } from '../store/chatStore';
import { useSessionStore } from '../store/sessionStore';

/**
 * Hook for detecting senior citizen status from chat context.
 * Monitors conversation for age mentions and updates the session store.
 */
export function useSeniorDetection() {
  const messages = useChatStore((s) => s.messages);
  const updateProfile = useSessionStore((s) => s.updateProfile);
  const userProfile = useSessionStore((s) => s.userProfile);
  const detectedRef = useRef(false);

  useEffect(() => {
    if (detectedRef.current || userProfile.isSeniorCitizen) return;

    // Check last user message for age-related keywords
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    const lower = lastUserMsg.content.toLowerCase();

    // Age detection patterns
    const agePatterns = [
      /(\d{2,3})\s*(saal|years?|age|umar|umr)/i,
      /age\s*(?:is|hai|ba)\s*(\d{2,3})/i,
      /retire|pension|buzurg|senior/i,
    ];

    for (const pattern of agePatterns) {
      const match = lower.match(pattern);
      if (match) {
        const age = match[1] ? parseInt(match[1], 10) : 65;
        if (age >= 60 || /retire|pension|buzurg|senior/.test(lower)) {
          detectedRef.current = true;
          updateProfile({
            isSeniorCitizen: true,
            estimatedAge: age >= 60 ? age : 65,
          });
          break;
        }
      }
    }
  }, [messages, updateProfile, userProfile.isSeniorCitizen]);

  return userProfile.isSeniorCitizen;
}
