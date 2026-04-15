import { useState, useCallback } from 'react';
import { GraminDhanAPI } from '../services/api';

interface AAInsight {
  accountRef: string;
  estimatedIdleAmount: number;
  daysSinceActivity: number;
  nudgeMessage: string;
}

export const useAA = () => {
  const [consentHandle, setConsentHandle] = useState<string | null>(null);
  const [insight, setInsight] = useState<AAInsight | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiateConsent = useCallback(async () => {
    setError(null);
    try {
      const res = await GraminDhanAPI.aaInitiateConsent();
      setConsentHandle(res.consentHandle);
      // In a real app, we would redirect user to: res.consentRedirectUrl
      return res;
    } catch (err: unknown) {
      setError('Failed to initiate AA Consent');
      throw err;
    }
  }, []);

  const checkStatusAndFetchInsights = useCallback(async () => {
    if (!consentHandle) return null;
    setIsPolling(true);
    setError(null);
    
    try {
      const statusRes = await GraminDhanAPI.aaPollStatus(consentHandle);
      if (statusRes.status === 'APPROVED') {
        const insightRes = await GraminDhanAPI.aaGetInsights();
        setInsight(insightRes);
        setIsPolling(false);
        return insightRes;
      }
      setIsPolling(false);
      return null;
    } catch (err: unknown) {
      setError('Error fetching AA insights');
      setIsPolling(false);
      throw err;
    }
  }, [consentHandle]);

  return {
    consentHandle,
    insight,
    isPolling,
    error,
    initiateConsent,
    checkStatusAndFetchInsights
  };
};
