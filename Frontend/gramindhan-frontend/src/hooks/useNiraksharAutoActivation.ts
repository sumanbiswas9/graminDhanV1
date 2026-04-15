import { useRef, useCallback } from 'react';
import { useFeatureStore } from '../store/featureStore';

/**
 * Detects repeated spelling errors in user messages and suggests
 * Nirakshar (low-literacy) mode activation (FR-NIRAKSHAR-03).
 * 
 * Heuristic: If 3+ consecutive messages have very short words or high
 * special character density, suggest switching to Nirakshar mode.
 */
export const useNiraksharAutoActivation = () => {
  const errorCountRef = useRef(0);
  const toggleNiraksharMode = useFeatureStore((s) => s.toggleNiraksharMode);
  const niraksharMode = useFeatureStore((s) => s.niraksharMode);

  /**
   * Analyze a user message for signs the user is struggling to type.
   * Returns true if Nirakshar mode should be suggested.
   */
  const analyzeMessage = useCallback((message: string): boolean => {
    if (niraksharMode) return false; // Already in nirakshar mode

    const trimmed = message.trim();
    if (!trimmed || trimmed.length < 2) return false;

    // Heuristics for typing difficulty:
    // 1. Very short message with many special chars
    const specialCharRatio = (trimmed.match(/[^a-zA-Z\u0900-\u097F\u0980-\u09FF\u0A80-\u0AFF\s]/g) || []).length / trimmed.length;
    
    // 2. Repeated characters (e.g., "aaaa", "hhhh")
    const hasRepeats = /(.)\1{3,}/.test(trimmed);
    
    // 3. Very short words averaging < 2 chars (mashing keys)
    const words = trimmed.split(/\s+/);
    const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length;

    const isLikelyError = specialCharRatio > 0.4 || hasRepeats || (avgWordLength < 2 && words.length > 1);

    if (isLikelyError) {
      errorCountRef.current += 1;
    } else {
      errorCountRef.current = Math.max(0, errorCountRef.current - 1);
    }

    return errorCountRef.current >= 3;
  }, [niraksharMode]);

  /**
   * Activate Nirakshar mode and reset error count.
   */
  const activateNirakshar = useCallback(() => {
    if (!niraksharMode) {
      toggleNiraksharMode();
    }
    errorCountRef.current = 0;
  }, [niraksharMode, toggleNiraksharMode]);

  /**
   * Reset the error counter (e.g., on successful message).
   */
  const resetCounter = useCallback(() => {
    errorCountRef.current = 0;
  }, []);

  return {
    analyzeMessage,
    activateNirakshar,
    resetCounter,
    shouldSuggest: errorCountRef.current >= 3,
  };
};

export default useNiraksharAutoActivation;
