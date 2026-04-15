import { useState, useRef, useCallback } from 'react';

// Language code mapping for Web Speech API
const SPEECH_LANG_MAP: Record<string, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  bho: 'hi-IN', // Bhojpuri — closest available
  bn: 'bn-IN',
  mr: 'mr-IN',
};

export const useVoiceInput = (languageCode: string) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Store the recognition instance and result resolver
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const resolveRef = useRef<((value: string | null) => void) | null>(null);

  const startRecording = useCallback(async () => {
    setError(null);

    // Check browser support
    const SpeechRecognitionCtor =
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition ||
      (window as unknown as Record<string, unknown>).SpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setError('Voice works best on Chrome. Please use Chrome browser for voice input.');
      return;
    }

    try {
      // Request microphone permission explicitly (matches original behavior)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Release tracks immediately — Web Speech API handles its own audio
      stream.getTracks().forEach(track => track.stop());
    } catch (err: unknown) {
      console.error('Microphone access denied or error:', err);
      setError('Microphone access denied. Please allow permissions.');
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRecognitionCtor as any)();
    recognition.lang = SPEECH_LANG_MAP[languageCode] || 'hi-IN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }, [languageCode]);

  const stopRecording = useCallback((): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!recognitionRef.current) {
        resolve(null);
        return;
      }

      setIsRecording(false);
      setIsProcessing(true);
      resolveRef.current = resolve;

      const recognition = recognitionRef.current;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        // Collect all results into a single transcript
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setIsProcessing(false);
        recognitionRef.current = null;
        if (resolveRef.current) {
          resolveRef.current(transcript || null);
          resolveRef.current = null;
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        console.error('Speech error:', event.error);
        if (event.error === 'no-speech') {
          setError('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please allow permissions.');
        } else {
          setError('Failed to process voice. Please try again.');
        }
        setIsProcessing(false);
        recognitionRef.current = null;
        if (resolveRef.current) {
          resolveRef.current(null);
          resolveRef.current = null;
        }
      };

      recognition.onend = () => {
        setIsProcessing(false);
        recognitionRef.current = null;
        // If resolve hasn't been called yet (no result, no error), resolve null
        if (resolveRef.current) {
          resolveRef.current(null);
          resolveRef.current = null;
        }
      };

      recognition.stop();
    });
  }, []);

  return {
    isRecording,
    isProcessing,
    error,
    startRecording,
    stopRecording
  };
};
