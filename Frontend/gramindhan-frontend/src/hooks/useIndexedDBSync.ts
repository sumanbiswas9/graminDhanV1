import { useEffect, useCallback, useRef } from 'react';
import { db } from '../services/db';
import { GraminDhanAPI } from '../services/api';
import { useSessionStore } from '../store/sessionStore';

/**
 * Hook to populate IndexedDB stores on first online session.
 * Caches FD rates and FAQ responses for offline use (NFR-CONN-02).
 */
export const useIndexedDBSync = () => {
  const isOnline = useSessionStore((s) => s.isOnline);
  const sessionId = useSessionStore((s) => s.sessionId);
  const syncedRef = useRef(false);

  const syncRates = useCallback(async () => {
    try {
      const response = await GraminDhanAPI.getFDRates();
      const rates = response.data || response;
      
      if (Array.isArray(rates) && rates.length > 0) {
        await db.fdRates.clear();
        await db.fdRates.bulkAdd(
          rates.map((rate: Record<string, unknown>) => ({
            bankId: rate.bankId as string || '',
            tenorMonths: rate.tenor as number || rate.tenorMonths as number || 12,
            ratePercent: rate.ratePercent as number || 0,
            seniorRatePercent: rate.seniorCitizenRatePercent as number || 0,
            minAmount: rate.minAmount as number || 1000,
            cachedAt: new Date(),
            cityFilter: rate.city as string || undefined,
          }))
        );
        console.log(`[IndexedDB] Synced ${rates.length} FD rates`);
      }
    } catch (error) {
      console.warn('[IndexedDB] Failed to sync FD rates:', error);
    }
  }, []);

  const syncFAQ = useCallback(async () => {
    try {
      const faqQueries = [
        'FD kya hai?',
        'Paisa safe hai?',
        'Byaaj kitna milega?',
        'Tax bachat kaise?',
        'Nominee kya hota hai?',
      ];

      const existingCount = await db.faqResponses.count();
      if (existingCount >= faqQueries.length) {
        console.log('[IndexedDB] FAQ cache already populated');
        return;
      }

      for (const query of faqQueries) {
        await db.faqResponses.add({
          questionKey: query,
          languageCode: 'hi',
          response: '', // Will be filled on first actual query
          keywords: query.toLowerCase().split(/\s+/),
        });
      }
      console.log(`[IndexedDB] FAQ cache initialized with ${faqQueries.length} entries`);
    } catch (error) {
      console.warn('[IndexedDB] Failed to sync FAQ:', error);
    }
  }, []);

  const syncConversations = useCallback(async () => {
    // Conversations are synced individually during chat — just verify the table exists
    try {
      const count = await db.conversations.count();
      console.log(`[IndexedDB] ${count} cached conversations`);
    } catch (error) {
      console.warn('[IndexedDB] Conversations table check failed:', error);
    }
  }, []);

  // Sync when online and session is available
  useEffect(() => {
    if (isOnline && sessionId && !syncedRef.current) {
      syncedRef.current = true;
      
      // Run all syncs in parallel
      Promise.all([
        syncRates(),
        syncFAQ(),
        syncConversations(),
      ]).then(() => {
        console.log('[IndexedDB] Initial sync complete');
      });
    }
  }, [isOnline, sessionId, syncRates, syncFAQ, syncConversations]);

  return {
    syncRates,
    syncFAQ,
    resync: useCallback(() => {
      syncedRef.current = false;
    }, []),
  };
};

export default useIndexedDBSync;
