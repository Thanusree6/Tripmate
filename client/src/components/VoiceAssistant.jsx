import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  X,
  Sparkles,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useVoiceAgent } from '../hooks/useVoiceAgent';
import { api } from '../services/api';
import { LANGUAGE_OPTIONS } from '../utils/format';

const SAMPLE_PROMPTS = {
  en: {
    plan: [
      'Plan 5 days in Goa under 30,000 from Jan 10 for 2 people pure veg',
      '3 days in Hyderabad non veg for 2 travelers under 20,000',
    ],
    modify: [
      'Switch all restaurants to pure veg',
      'Replace day 2 hotel with a cheaper one',
      'Add a beach on day 3',
    ],
  },
  te: {
    plan: ['గోవా కోసం 3 రోజులు 20,000 బడ్జెట్‌లో ఇద్దరికి వెజ్ ప్లాన్ చేయి'],
    modify: ['అన్ని రెస్టారెంట్లను వెజ్ గా మార్చు', 'రోజు 2 హోటల్‌ను తక్కువ ధరతో మార్చు', 'రోజు 3 లో బీచ్ చేర్చు'],
  },
  hi: {
    plan: ['जयपुर के लिए 4 दिन 25000 में 2 लोगों का वेज प्लान बनाओ'],
    modify: ['सभी रेस्टोरेंट वेज करो', 'दिन 2 का होटल सस्ता वाला करो', 'दिन 3 में बीच जोड़ो'],
  },
};

export default function VoiceAssistant({ onNavigatePlanner }) {
  const {
    form,
    setForm,
    language,
    setLanguage,
    activeTrip,
    voiceOpen,
    setVoiceOpen,
    conversation,
    setConversation,
    generateTrip,
    modifyActiveTrip,
    isGenerating,
    isModifying,
  } = useTrip();

  const [textInput, setTextInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const bottomRef = useRef(null);

  const appendMessage = useCallback(
    (role, text) => {
      setConversation((prev) => [...prev, { role, text }]);
    },
    [setConversation]
  );

  const speakRef = useRef(() => {});

  const handleUserUtterance = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      appendMessage('user', text);
      setProcessing(true);

      try {
        const result = await api.parseIntent({
          transcript: text,
          language,
          currentForm: form,
          hasActiveTrip: Boolean(activeTrip),
        });

        if (result.action === 'modify' && activeTrip) {
          const modRes = await modifyActiveTrip(result.modificationInstruction || text);
          const reply = modRes?.message || 'Updated your itinerary!';
          appendMessage('assistant', reply);
          speakRef.current(reply, language);
          return;
        }

        // Fill extracted fields into the form
        const nextForm = {
          ...form,
          destination: result.extracted?.destination || form.destination,
          startDate: result.extracted?.startDate || form.startDate,
          endDate: result.extracted?.endDate || form.endDate,
          budget: result.extracted?.budget ? String(result.extracted.budget) : form.budget,
          travelers: result.extracted?.travelers ? Number(result.extracted.travelers) : form.travelers,
          dietaryPreference: result.extracted?.dietaryPreference || form.dietaryPreference || 'both',
        };
        setForm(nextForm);

        const reply = result.followUpQuestion || 'Got it! I filled in those details.';
        appendMessage('assistant', reply);
        speakRef.current(reply, language);

        // Automatically generate if all fields are complete
        if (result.action === 'generate') {
          try {
            await generateTrip(nextForm);
            if (onNavigatePlanner) onNavigatePlanner();
          } catch {
            // error toast already displayed
          }
        }
      } catch (err) {
        appendMessage('assistant', err.message || 'Sorry, I could not process that.');
      } finally {
        setProcessing(false);
      }
    },
    [activeTrip, appendMessage, form, generateTrip, language, modifyActiveTrip, onNavigatePlanner, setForm]
  );

  const voice = useVoiceAgent({
    language,
    onFinalTranscript: handleUserUtterance,
  });
  speakRef.current = voice.speak;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, voice.interimTranscript, processing]);

  const handleSubmitText = (e) => {
    e.preventDefault();
    if (!textInput.trim() || processing) return;
    const msg = textInput;
    setTextInput('');
    handleUserUtterance(msg);
  };

  const busy = processing || isGenerating || isModifying;
  const prompts = SAMPLE_PROMPTS[language] || SAMPLE_PROMPTS.en;
  const chips = activeTrip ? prompts.modify : prompts.plan;

  if (!voiceOpen) {
    return (
      <button
        onClick={() => setVoiceOpen(true)}
        className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white shadow-float transition transform hover:-translate-y-0.5"
        aria-label="Open Voice Travel Assistant"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-white/30 voice-ring" />
          <Mic className="w-5 h-5 relative" />
        </span>
        <span className="font-display font-bold text-sm">Ask Voice AI</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 z-50 flex flex-col sm:w-[410px] sm:h-[580px] bg-surface sm:rounded-3xl border border-sand-200 shadow-float overflow-hidden">
      {/* Header */}
      <div className="bg-sand-100 border-b border-sand-200 text-ink-900 px-5 py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-coral-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm leading-tight">
              TripMate Voice Agent
            </h3>
            <p className="text-[11px] text-slate-300">
              {activeTrip ? 'Say a change to edit your trip' : 'Speak to fill form & plan trip'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              if (voice.isSpeaking) voice.stopSpeaking();
              voice.setTtsEnabled((v) => !v);
            }}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition"
            title={voice.ttsEnabled ? 'Mute voice replies' : 'Enable voice replies'}
          >
            {voice.ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              voice.stopListening();
              voice.stopSpeaking();
              setVoiceOpen(false);
            }}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition"
            aria-label="Close voice assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Language selector & live status */}
      <div className="px-4 py-2.5 bg-sand-100 border-b border-sand-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              voice.micStatus === 'listening'
                ? 'bg-red-500 animate-pulse'
                : voice.micStatus === 'blocked' || voice.micStatus === 'error'
                ? 'bg-amber-400'
                : 'bg-teal-600'
            }`}
          />
          <span className="text-[11.5px] font-semibold text-ink-700">
            {voice.micStatus === 'listening'
              ? 'Listening…'
              : voice.micStatus === 'requesting'
              ? 'Allow mic…'
              : voice.sttSupported
              ? 'Voice Ready'
              : 'Text Mode'}
          </span>
          {voice.ttsSupported && (
            <button
              type="button"
              onClick={() =>
                voice.speak(
                  language === 'te'
                    ? 'నమస్కారం! నేను మీ ట్రిప్ మేట్ ఏఐ అసిస్టెంట్.'
                    : language === 'hi'
                    ? 'नमस्ते! मैं आपका ट्रिपमेट एआई असिस्टेंट हूँ।'
                    : 'Hi! TripMate voice is working. Where would you like to travel?',
                  language,
                  { force: true }
                )
              }
              className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 border border-teal-600/30 text-teal-900 hover:bg-teal-100 transition"
              title="Test speaker audio"
            >
              Test Audio
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 bg-surface border border-sand-200 rounded-full p-0.5">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              onClick={() => setLanguage(opt.code)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                language === opt.code
                  ? 'bg-teal-600 text-slate-950'
                  : 'text-ink-700 hover:bg-surface-hover'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat transcript */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-sand-50/70">
        {conversation.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-teal-700 text-white rounded-br-sm'
                  : 'bg-surface-elevated border border-sand-200 text-ink-900 rounded-bl-sm'
              }`}
            >
              <div>{msg.text}</div>
              {msg.role === 'assistant' && voice.ttsSupported && (
                <button
                  type="button"
                  onClick={() => voice.speak(msg.text, language, { force: true })}
                  className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-teal-600 hover:text-teal-900 transition"
                  title="Listen to this reply"
                >
                  <Volume2 className="w-3 h-3" /> Play voice
                </button>
              )}
            </div>
          </div>
        ))}

        {voice.interimTranscript && (
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-sm bg-teal-100 text-teal-900 italic">
              {voice.interimTranscript}…
            </div>
          </div>
        )}

        {busy && (
          <div className="flex justify-start">
            <div className="bg-surface-elevated border border-sand-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-sm text-ink-500">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              {isGenerating
                ? 'Generating your itinerary…'
                : isModifying
                ? 'Updating your plan…'
                : 'Understanding your request…'}
            </div>
          </div>
        )}

        {!voice.sttSupported && (
          <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
            Voice mic needs <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>. You can still type below or tap a quick prompt!
          </div>
        )}

        {voice.voiceError && (
          <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 flex flex-col gap-1.5">
            <span>{voice.voiceError}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={voice.requestMicPermission}
                className="text-[11px] font-bold text-teal-900 bg-teal-700/60 hover:bg-teal-700 px-2.5 py-1 rounded-lg transition"
              >
                Retry Mic Permission
              </button>
              <button
                type="button"
                onClick={() => voice.setVoiceError('')}
                className="text-[11px] text-ink-500 hover:text-ink-900"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompt chips */}
      <div className="px-4 py-2 border-t border-sand-200 bg-surface flex gap-1.5 overflow-x-auto">
        {chips.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={busy}
            onClick={() => handleUserUtterance(prompt)}
            className="shrink-0 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-sand-100 hover:bg-teal-50 hover:text-teal-900 text-ink-700 transition border border-sand-200"
          >
            “{prompt}”
          </button>
        ))}
      </div>

      {/* Mic + Text Input bar */}
      <div className="p-3 bg-surface border-t border-sand-200 space-y-2.5">
        <div className="flex items-center justify-center">
          <button
            type="button"
            disabled={busy}
            onClick={() => (voice.isListening ? voice.stopListening(true) : voice.startListening())}
            className={`relative flex items-center gap-2.5 px-6 py-2.5 rounded-full font-display font-bold text-sm transition shadow-soft ${
              voice.isListening
                ? 'bg-red-600 text-white'
                : 'bg-coral-500 hover:bg-coral-600 text-white disabled:opacity-60'
            }`}
          >
            {voice.isListening ? (
              <>
                <div className="flex items-center gap-0.5 h-5">
                  <span className="w-1 bg-white rounded-full wave-bar" />
                  <span className="w-1 bg-white rounded-full wave-bar" />
                  <span className="w-1 bg-white rounded-full wave-bar" />
                  <span className="w-1 bg-white rounded-full wave-bar" />
                </div>
                Listening… Tap to stop
                <MicOff className="w-4 h-4" />
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Tap to Speak ({LANGUAGE_OPTIONS.find((l) => l.code === language)?.fullName})
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSubmitText} className="flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              activeTrip
                ? 'Or type: "Add a beach on day 3"'
                : 'Or type: "5 days Goa under 30000"'
            }
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || busy}
            className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-slate-950 transition"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
