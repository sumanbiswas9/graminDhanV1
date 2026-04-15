import { useRef, useCallback, useState } from 'react';
import { fetchEventSource } from '@microsoft/fetch-event-source';

interface SSEStreamOptions {
  url: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
  onToken?: (token: string) => void;
  onEvent?: (eventType: string, data: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

/**
 * Generic SSE stream hook for connecting to Server-Sent Event endpoints.
 * Used internally by chatStore for AI streaming.
 */
export const useSSEStream = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const startStream = useCallback(async (options: SSEStreamOptions) => {
    const { url, body, headers = {}, onToken, onEvent, onComplete, onError } = options;
    
    // Abort any existing stream
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let fullText = '';

    setIsStreaming(true);

    try {
      await fetchEventSource(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify(body),
        signal: ctrl.signal,

        onopen: async (response) => {
          if (!response.ok) {
            throw new Error(`SSE connection failed: ${response.status}`);
          }
        },

        onmessage: (event) => {
          if (event.event === 'token') {
            const token = event.data;
            fullText += token;
            onToken?.(token);
          } else if (event.event === 'done') {
            onComplete?.(fullText);
          } else if (event.event === 'card_trigger') {
            onEvent?.('card_trigger', event.data);
          } else if (event.event === 'error') {
            onError?.(new Error(event.data));
          } else {
            onEvent?.(event.event, event.data);
          }
        },

        onerror: (err) => {
          // If we abort explicitly, don't retry
          if (ctrl.signal.aborted) throw err;

          console.warn('SSE connection error, retrying...', err);
          // Only retry a few times to prevent infinite loops, backoff handled silently by fetchEventSource usually,
          // but we throw err if it's meant to fail fast, otherwise we return (don't throw) to let fetchEventSource retry.
          // The fetchEventSource library handles automatic backoff when onerror does NOT throw.
        },

        onclose: () => {
          // If close was unexpected, fetchEventSource will retry on its own, 
          // but if we got here and fullText was generated, we are good.
          if (fullText && !isStreaming) {
             // Handle complete
          }
        },
      });
      // Set to false when done cleanly
      setIsStreaming(false);
    } catch (error) {
      if (ctrl.signal.aborted) return; // Intentional abort
      setIsStreaming(false);
      onError?.(error instanceof Error ? error : new Error(String(error)));
    }
  }, []);

  const stopStream = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  return { isStreaming, startStream, stopStream };
};

export default useSSEStream;
