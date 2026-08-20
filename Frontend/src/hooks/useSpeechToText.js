import { useState, useEffect, useCallback, useRef } from 'react';

export const useSpeechToText = ({ language = "en-IN", onFinal } = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState(null);
  const [isSupported] = useState(() => {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  });

  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!isSupported) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      let finalStr = "";
      let interimStr = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalStr += result[0].transcript;
        } else {
          interimStr += result[0].transcript;
        }
      }

      if (finalStr && onFinal) {
        onFinal(finalStr);
      }
      setInterimTranscript(interimStr);
    };

    recognition.onerror = (event) => {
      let errorMessage = 'An unknown error occurred.';
      switch (event.error) {
        case 'not-allowed':
        case 'service-not-allowed':
          errorMessage = 'Microphone permission is required for voice input.';
          break;
        case 'no-speech':
          // Not exactly a fatal error, just stop listening and reset
          errorMessage = 'No speech was detected.';
          break;
        case 'network':
          errorMessage = 'Network error occurred during speech recognition.';
          break;
        case 'aborted':
          // Aborted intentionally, don't show error
          errorMessage = '';
          break;
        case 'audio-capture':
          errorMessage = 'No microphone was found.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }
      
      if (errorMessage) {
        setError(errorMessage);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [language, onFinal, isSupported]);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return;
    try {
      setInterimTranscript("");
      setError(null);
      recognitionRef.current.start();
    } catch (err) {
      console.error(err);
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.error(err);
    }
  }, [isSupported]);

  return {
    isListening,
    isSupported,
    interimTranscript,
    startListening,
    stopListening,
    error,
  };
};
