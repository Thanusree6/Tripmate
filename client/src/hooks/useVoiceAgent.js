import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../utils/format';

export function useVoiceAgent({ language = 'en', onFinalTranscript }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [micStatus, setMicStatus] = useState('idle'); // idle | requesting | listening | blocked | error
  const [voiceCount, setVoiceCount] = useState(0);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const finalTranscriptRef = useRef('');
  const latestTranscriptRef = useRef('');
  const submittedRef = useRef(false);
  const abortedRef = useRef(false);
  const voicesRef = useRef([]);
  const callbackRef = useRef(onFinalTranscript);
  callbackRef.current = onFinalTranscript;

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const sttSupported = Boolean(SpeechRecognition);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speechLang =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechLang || 'en-IN';

  // Load & cache TTS voices reliably (Chrome/Edge populate asynchronously)
  useEffect(() => {
    if (!ttsSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) {
        voicesRef.current = list;
        setVoiceCount(list.length);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    const poll = setTimeout(loadVoices, 600);
    return () => {
      clearTimeout(poll);
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [ttsSupported]);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(
    (submitPending = true) => {
      clearSilenceTimer();
      abortedRef.current = !submitPending;
      const rec = recognitionRef.current;
      if (rec) {
        try {
          if (submitPending) rec.stop();
          else rec.abort();
        } catch {
          setIsListening(false);
          setMicStatus('idle');
        }
      } else {
        setIsListening(false);
        setInterimTranscript('');
        setMicStatus('idle');
      }
    },
    [clearSilenceTimer]
  );

  const stopSpeaking = useCallback(() => {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsSpeaking(false);
  }, [ttsSupported]);

  const speak = useCallback(
    (text, langOverride, { force = false } = {}) => {
      if ((!ttsEnabled && !force) || !ttsSupported || !text) return;

      if (speakTimerRef.current) {
        clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      // Small delay prevents Chrome/Edge cancel() from dropping the immediately queued speak()
      speakTimerRef.current = setTimeout(() => {
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          const utterance = new SpeechSynthesisUtterance(text);
          const targetCode = langOverride || language;
          const targetLocale =
            LANGUAGE_OPTIONS.find((l) => l.code === targetCode)?.speechLang || 'en-IN';
          utterance.lang = targetLocale;
          utterance.rate = 0.96;
          utterance.pitch = 1;
          utterance.volume = 1;

          const voices =
            voicesRef.current.length > 0
              ? voicesRef.current
              : window.speechSynthesis.getVoices() || [];

          const exactMatch = voices.find(
            (v) => v.lang.toLowerCase() === targetLocale.toLowerCase()
          );
          const langMatch = voices.find((v) =>
            v.lang.toLowerCase().startsWith(targetCode.toLowerCase())
          );
          const indiaEnglishMatch = voices.find(
            (v) => v.lang.toLowerCase() === 'en-in'
          );
          const englishMatch = voices.find((v) =>
            v.lang.toLowerCase().startsWith('en')
          );
          const picked = exactMatch || langMatch || indiaEnglishMatch || englishMatch || voices[0];
          if (picked) {
            utterance.voice = picked;
            if (!exactMatch && !langMatch) {
              utterance.lang = picked.lang;
            }
          }

          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);

          window.speechSynthesis.speak(utterance);
        } catch {
          setIsSpeaking(false);
        }
      }, 90);
    },
    [language, ttsEnabled, ttsSupported]
  );

  // Explicitly request microphone access (helps Chrome/Edge show the Allow popup cleanly)
  const requestMicPermission = useCallback(async () => {
    setVoiceError('');
    if (!navigator?.mediaDevices?.getUserMedia) return true;
    try {
      setMicStatus('requesting');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus('idle');
      return true;
    } catch (err) {
      setMicStatus('blocked');
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setVoiceError(
          'Microphone permission denied. Click the lock/tune icon next to the URL, set Microphone to Allow, then tap Speak again.'
        );
      } else if (err?.name === 'NotFoundError') {
        setVoiceError('No microphone detected. Please connect or enable a mic in Windows Settings.');
      } else {
        setVoiceError(`Could not access microphone (${err?.message || 'unknown error'}).`);
      }
      return false;
    }
  }, []);

  const startListening = useCallback(async () => {
    setVoiceError('');
    if (!sttSupported) {
      setMicStatus('error');
      setVoiceError(
        'Voice recognition is not supported in this browser. Open this app in Google Chrome or Microsoft Edge, or type below.'
      );
      return;
    }

    stopSpeaking();
    clearSilenceTimer();

    if (recognitionRef.current) {
      try {
        abortedRef.current = true;
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    // Check/trigger mic permission first for clearer errors on Edge/Chrome
    const hasMic = await requestMicPermission();
    if (!hasMic) return;
    // Brief pause so Windows audio device releases cleanly before SpeechRecognition opens it
    await new Promise((r) => setTimeout(r, 120));

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      // Continuous=true with smart 2s silence auto-submit prevents premature cut-offs on Edge/Chrome
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      finalTranscriptRef.current = '';
      latestTranscriptRef.current = '';
      submittedRef.current = false;
      abortedRef.current = false;

      const scheduleAutoStop = () => {
        clearSilenceTimer();
        silenceTimerRef.current = setTimeout(() => {
          if (recognitionRef.current && latestTranscriptRef.current.trim()) {
            try {
              recognitionRef.current.stop();
            } catch {
              // ignore
            }
          }
        }, 2000);
      };

      recognition.onstart = () => {
        setIsListening(true);
        setMicStatus('listening');
        setInterimTranscript('');
        setVoiceError('');
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalText += `${text} `;
          } else {
            interimText += `${text} `;
          }
        }
        finalTranscriptRef.current = finalText.trim();
        const combined = `${finalText}${interimText}`.trim();
        latestTranscriptRef.current = combined;
        setInterimTranscript(combined);
        if (combined) {
          scheduleAutoStop();
        }
      };

      recognition.onerror = (event) => {
        const errCode = event.error;
        if (errCode === 'aborted') return;

        clearSilenceTimer();
        setIsListening(false);

        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setMicStatus('blocked');
          setVoiceError(
            'Microphone blocked. Click the lock/mic icon in the address bar → Allow Microphone → retry.'
          );
        } else if (errCode === 'audio-capture') {
          setMicStatus('error');
          setVoiceError('No working microphone found. Check Windows Sound Input settings.');
        } else if (errCode === 'network') {
          setMicStatus('error');
          setVoiceError(
            'Browser speech service failed (network error). Ensure internet is connected and try Chrome or Edge — or type below.'
          );
        } else if (errCode === 'language-not-supported') {
          setMicStatus('error');
          setVoiceError(
            `${speechLang} voice recognition is unavailable here. Switch to EN or type your request below.`
          );
        } else if (errCode === 'no-speech') {
          setMicStatus('idle');
          setVoiceError('No speech heard. Speak right after tapping "Tap to Speak".');
        } else {
          setMicStatus('error');
          setVoiceError(`Voice error (${errCode}). Please try again or type below.`);
        }
      };

      recognition.onend = () => {
        clearSilenceTimer();
        recognitionRef.current = null;
        setIsListening(false);
        setMicStatus((prev) => (prev === 'listening' ? 'idle' : prev));

        const spoken = (finalTranscriptRef.current || latestTranscriptRef.current).trim();
        setInterimTranscript('');

        if (!abortedRef.current && !submittedRef.current && spoken && callbackRef.current) {
          submittedRef.current = true;
          callbackRef.current(spoken);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setMicStatus('error');
      recognitionRef.current = null;
      setVoiceError('Could not start speech recognition. Please try again or type below.');
    }
  }, [
    SpeechRecognition,
    clearSilenceTimer,
    requestMicPermission,
    speechLang,
    stopSpeaking,
    sttSupported,
  ]);

  useEffect(() => {
    return () => {
      abortedRef.current = true;
      clearSilenceTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      stopSpeaking();
    };
  }, [clearSilenceTimer, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    interimTranscript,
    voiceError,
    setVoiceError,
    sttSupported,
    ttsSupported,
    voiceCount,
    micStatus,
    ttsEnabled,
    setTtsEnabled,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    requestMicPermission,
  };
}
