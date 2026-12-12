import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PhoneIncoming,
  PhoneOff,
  Volume2,
  VolumeX,
  Send,
  Mic,
  MicOff,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Play,
  ClipboardCheck,
} from 'lucide-react';
import {
  ManipulationTactic,
  RiskSeverity,
  RoleplayDialogueMessage,
  RoleplayScenarioKey,
  RoleplayTurnResponse,
  SimulationOutcome,
  SuggestedReply,
  UseCaseMode,
} from '../types/fraudDefense';
import { ROLEPLAY_PRESETS, TACTIC_META } from '../data/roleplayPresets';

interface ScamAwarenessSimulatorProps {
  onLogOutcomeToAudit: (
    mode: UseCaseMode,
    scenarioName: string,
    actionTaken: string,
    justification: string,
    severity: RiskSeverity
  ) => void;
}

interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

const ALL_TACTICS: ManipulationTactic[] = [
  'urgency',
  'authority',
  'familiarity',
  'secrecy',
  'bypass_verification',
];

export const ScamAwarenessSimulator: React.FC<ScamAwarenessSimulatorProps> = ({
  onLogOutcomeToAudit,
}) => {
  const [selectedKey, setSelectedKey] = useState<RoleplayScenarioKey>('telecom_esim_hold');
  const [callStatus, setCallStatus] = useState<'idle' | 'active' | 'concluded'>('idle');
  const [messages, setMessages] = useState<RoleplayDialogueMessage[]>([]);
  const [suggestedReplies, setSuggestedReplies] = useState<SuggestedReply[]>([]);
  const [outcome, setOutcome] = useState<SimulationOutcome>('continue');
  const [turnNumber, setTurnNumber] = useState<number>(0);
  const [currentSpeechStyle, setCurrentSpeechStyle] = useState<string>('');
  const [lastTurnTactics, setLastTurnTactics] = useState<ManipulationTactic[]>([]);
  const [cumulativeTactics, setCumulativeTactics] = useState<ManipulationTactic[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [isLoadingTurn, setIsLoadingTurn] = useState<boolean>(false);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [isDictating, setIsDictating] = useState<boolean>(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [ttsWarning, setTtsWarning] = useState<string | null>(null);
  const [loggedAudit, setLoggedAudit] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const preset = useMemo(
    () => ROLEPLAY_PRESETS.find((p) => p.key === selectedKey) ?? ROLEPLAY_PRESETS[0],
    [selectedKey]
  );

  const stopAudio = useCallback(() => {
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore stopped nodes
      }
    }
    activeSourcesRef.current.clear();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingAudio(false);
  }, []);

  const stopDictation = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsDictating(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      stopDictation();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, [stopAudio, stopDictation]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages.length, isLoadingTurn, outcome]);

  const speakCallerLine = useCallback(
    async (text: string, speechStyle: string) => {
      stopAudio();
      setTtsWarning(null);

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setIsSpeakingAudio(true);

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        const res = await fetch('/api/simulation/tts-stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            text,
            speechStyle,
            voiceName: preset.voiceName,
          }),
        });

        if (!res.ok) {
          const errPayload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errPayload.error || 'Voice audio unavailable.');
        }

        if (!res.body) {
          throw new Error('Streaming voice body unavailable.');
        }

        const reader = res.body.getReader();
        let leftover: Uint8Array | null = null;
        let nextStartTime = ctx.currentTime + 0.02;
        let scheduledCount = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done || controller.signal.aborted) break;
          if (!value || value.byteLength === 0) continue;

          let bytes: Uint8Array;
          if (leftover) {
            bytes = new Uint8Array(leftover.byteLength + value.byteLength);
            bytes.set(leftover, 0);
            bytes.set(value, leftover.byteLength);
            leftover = null;
          } else {
            bytes = value;
          }

          const evenLength = bytes.byteLength - (bytes.byteLength % 2);
          if (evenLength < bytes.byteLength) {
            leftover = bytes.slice(evenLength);
          }
          if (evenLength === 0) continue;

          const sampleCount = evenLength / 2;
          const pcmView = new DataView(bytes.buffer, bytes.byteOffset, evenLength);
          const floatSamples = new Float32Array(sampleCount);
          for (let i = 0; i < sampleCount; i++) {
            floatSamples[i] = pcmView.getInt16(i * 2, true) / 32768;
          }

          const audioBuffer = ctx.createBuffer(1, sampleCount, 24000);
          audioBuffer.copyToChannel(floatSamples, 0);

          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(ctx.destination);

          const playAt = Math.max(ctx.currentTime + 0.01, nextStartTime);
          nextStartTime = playAt + audioBuffer.duration;
          scheduledCount++;

          activeSourcesRef.current.add(source);
          source.onended = () => {
            activeSourcesRef.current.delete(source);
            if (activeSourcesRef.current.size === 0 && !controller.signal.aborted) {
              setIsSpeakingAudio(false);
            }
          };

          source.start(playAt);
        }

        if (scheduledCount === 0 && !controller.signal.aborted) {
          setIsSpeakingAudio(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Neural TTS unavailable.';

        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.02;
            utterance.onend = () => setIsSpeakingAudio(false);
            utterance.onerror = () => setIsSpeakingAudio(false);
            setIsSpeakingAudio(true);
            setTtsWarning('Playing via browser speech (Neural TTS daily quota reached).');
            window.speechSynthesis.speak(utterance);
            return;
          } catch {
            // fall through to silent warning
          }
        }

        setIsSpeakingAudio(false);
        setTtsWarning(msg);
      }
    },
    [preset.voiceName, stopAudio]
  );

  const resetSimulation = useCallback(
    (nextKey?: RoleplayScenarioKey) => {
      stopAudio();
      stopDictation();
      if (nextKey) {
        setSelectedKey(nextKey);
      }
      setCallStatus('idle');
      setMessages([]);
      setSuggestedReplies([]);
      setOutcome('continue');
      setTurnNumber(0);
      setCurrentSpeechStyle('');
      setLastTurnTactics([]);
      setCumulativeTactics([]);
      setLastLatencyMs(null);
      setUserInput('');
      setErrorMessage(null);
      setTtsWarning(null);
      setLoggedAudit(false);
    },
    [stopAudio, stopDictation]
  );

  const startCall = () => {
    stopAudio();
    stopDictation();
    setCallStatus('active');
    setOutcome('continue');
    setTurnNumber(0);
    setLastLatencyMs(null);
    setErrorMessage(null);
    setTtsWarning(null);
    setLoggedAudit(false);

    const openingMsg: RoleplayDialogueMessage = {
      id: `caller-0-${Date.now()}`,
      speaker: 'caller',
      text: preset.openingLine,
      turnNumber: 0,
      speechStyle: preset.openingSpeechStyle,
      tactics: preset.openingTactics,
    };

    setMessages([openingMsg]);
    setSuggestedReplies(preset.openingReplies);
    setCurrentSpeechStyle(preset.openingSpeechStyle);
    setLastTurnTactics(preset.openingTactics);
    setCumulativeTactics(preset.openingTactics);

    if (autoSpeak) {
      void speakCallerLine(preset.openingLine, preset.openingSpeechStyle);
    }
  };

  const submitVisitorReply = async (replyText: string) => {
    const trimmed = replyText.trim();
    if (!trimmed || isLoadingTurn || callStatus !== 'active') return;

    stopAudio();
    stopDictation();
    setErrorMessage(null);

    const prevMessages = messages;
    const prevTurn = turnNumber;
    const nextTurn = turnNumber + 1;
    const visitorMsg: RoleplayDialogueMessage = {
      id: `visitor-${nextTurn}-${Date.now()}`,
      speaker: 'visitor',
      text: trimmed,
      turnNumber: nextTurn,
    };

    const updatedHistory = [...prevMessages, visitorMsg];
    setMessages(updatedHistory);
    setUserInput('');
    setTurnNumber(nextTurn);
    setIsLoadingTurn(true);

    const reqStart = performance.now();

    try {
      const res = await fetch('/api/simulation/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioKey: preset.key,
          turnNumber: nextTurn,
          userText: trimmed,
          transcript: updatedHistory.map((m) => ({
            speaker: m.speaker,
            text: m.text,
          })),
        }),
      });

      const data = (await res.json()) as RoleplayTurnResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Simulation request failed.');
      }

      setLastLatencyMs(
        typeof data.latencyMs === 'number'
          ? data.latencyMs
          : Math.round(performance.now() - reqStart)
      );

      const callerMsg: RoleplayDialogueMessage = {
        id: `caller-${nextTurn}-${Date.now()}`,
        speaker: 'caller',
        text: data.callerLine,
        turnNumber: nextTurn,
        speechStyle: data.speechStyle,
        tactics: data.tacticsUsedInTurn,
      };

      setMessages((prev) => [...prev, callerMsg]);
      setCurrentSpeechStyle(data.speechStyle);
      setLastTurnTactics(data.tacticsUsedInTurn);
      setCumulativeTactics((prev) => {
        const merged = new Set<ManipulationTactic>([...prev, ...data.tacticsUsedInTurn]);
        return Array.from(merged);
      });
      setOutcome(data.outcome);
      setSuggestedReplies(data.suggestedReplies);

      if (data.outcome !== 'continue') {
        setCallStatus('concluded');
      }

      if (autoSpeak) {
        void speakCallerLine(data.callerLine, data.speechStyle);
      }
    } catch (err) {
      setMessages(prevMessages);
      setTurnNumber(prevTurn);
      setUserInput(trimmed);
      const msg = err instanceof Error ? err.message : 'Unable to reach simulation API.';
      setErrorMessage(msg);
    } finally {
      setIsLoadingTurn(false);
    }
  };

  const handleToggleDictation = () => {
    if (isDictating) {
      stopDictation();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructorLike;
      webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMessage(
        'Voice dictation is not supported in this browser. Type your reply or click a quick response below.'
      );
      return;
    }

    setErrorMessage(null);
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        void submitVisitorReply(spoken);
      }
    };
    recognition.onerror = () => {
      setIsDictating(false);
      setErrorMessage('Could not capture voice input. Try typing or clicking a quick reply.');
    };
    recognition.onend = () => {
      setIsDictating(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setIsDictating(true);
    recognition.start();
  };

  const handleLogTrainingResult = () => {
    if (loggedAudit) return;
    const isVerified = outcome === 'verified_independently';
    onLogOutcomeToAudit(
      preset.mode,
      `AI Roleplay: ${preset.title}`,
      isVerified
        ? 'Verified Independently in Roleplay Call'
        : 'Paused Before Risky Action (Awareness Reveal)',
      `Fictional caller (${preset.fictionalCallerLabel}) used tactics: ${
        cumulativeTactics.length > 0 ? cumulativeTactics.join(', ') : 'none'
      }.`,
      isVerified ? 'safe' : 'caution'
    );
    setLoggedAudit(true);
  };

  return (
    <section
      id="scam-awareness-sim"
      className="border-b border-slate-200 bg-slate-50 py-14"
      aria-label="Interactive AI Voice-Scam Awareness Call Simulation"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6">
        {/* Section Heading & Scenario Selector */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-cyan-800 mb-1.5">
              Live Gemini Voice-Scam Awareness Trainer
            </p>
            <h2
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Test your instincts against a live fictional AI scam caller.
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Answer a simulated call, hear streaming styled voice replies, spot manipulation tactics as they happen, and practice independent verification safely with zero real credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ROLEPLAY_PRESETS.map((item) => {
              const isSelected = item.key === selectedKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => resetSimulation(item.key)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'border-cyan-700 bg-cyan-700 text-white shadow-xs'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-cyan-700 hover:text-cyan-800'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Simulator Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Top Simulator Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  callStatus === 'active'
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : callStatus === 'concluded'
                      ? 'border-cyan-200 bg-cyan-50 text-cyan-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <PhoneIncoming className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">
                    {preset.fictionalCallerLabel}
                  </span>
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                    FICTIONAL SANDBOX
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-500 tabular-nums">
                  {preset.callerIdDisplay} · {preset.sectorTag}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lastLatencyMs !== null && (
                <span className="rounded-md border border-cyan-200 bg-cyan-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-800 tabular-nums">
                  Turn: {lastLatencyMs}ms
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopAudio();
                  setAutoSpeak((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  autoSpeak
                    ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{autoSpeak ? 'Caller Voice: On' : 'Caller Voice: Muted'}</span>
              </button>

              {callStatus !== 'idle' && (
                <button
                  type="button"
                  onClick={() => resetSimulation()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Call</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Speech Style & NeuroCall Tactic Radar */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-5 space-y-4">
              {/* Call Telemetry Status */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-900">Simulation Telemetry</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      callStatus === 'active'
                        ? 'text-cyan-700'
                        : callStatus === 'concluded'
                          ? 'text-slate-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {callStatus === 'idle'
                      ? 'STANDBY'
                      : callStatus === 'active'
                        ? `TURN ${turnNumber} / 4`
                        : 'CONCLUDED'}
                  </span>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-slate-500">Caller Vocal Delivery (TTS)</span>
                    {isSpeakingAudio && (
                      <span className="font-mono text-[11px] font-semibold text-cyan-700">
                        SPEAKING...
                      </span>
                    )}
                  </div>
                  <p className="text-slate-800 font-medium leading-snug">
                    {currentSpeechStyle || 'Answer the incoming call to inspect real-time vocal delivery.'}
                  </p>
                </div>

                {ttsWarning && (
                  <p className="mt-2 text-[11px] text-amber-700 leading-snug">
                    Voice playback note: {ttsWarning}
                  </p>
                )}
              </div>

              {/* NeuroCall Live Tactic Radar */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-cyan-700" />
                    <h3 className="text-xs font-semibold text-slate-900">
                      Detected Manipulation Tactics
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {cumulativeTactics.length} / 5
                  </span>
                </div>

                <div className="space-y-2">
                  {ALL_TACTICS.map((tactic) => {
                    const isThisTurn = lastTurnTactics.includes(tactic);
                    const isSeen = cumulativeTactics.includes(tactic);
                    const meta = TACTIC_META[tactic];
                    return (
                      <div
                        key={tactic}
                        className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                          isThisTurn
                            ? 'border-red-300 bg-red-50'
                            : isSeen
                              ? 'border-amber-200 bg-amber-50/70'
                              : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-semibold ${
                              isThisTurn
                                ? 'text-red-700'
                                : isSeen
                                  ? 'text-amber-800'
                                  : 'text-slate-600'
                            }`}
                          >
                            {meta.label}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-semibold uppercase ${
                              isThisTurn
                                ? 'text-red-600'
                                : isSeen
                                  ? 'text-amber-700'
                                  : 'text-slate-400'
                            }`}
                          >
                            {isThisTurn ? 'ACTIVE TURN' : isSeen ? 'DETECTED' : 'CLEAR'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                          {meta.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Live Call Conversation & Action Bar */}
            <div className="lg:col-span-8 flex flex-col justify-between p-5 bg-white">
              {callStatus === 'idle' ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-200 bg-cyan-50 text-cyan-700">
                    <PhoneIncoming className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Incoming Simulated Call: {preset.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm text-slate-600 leading-relaxed">
                    You&apos;ll speak or type responses to <span className="font-semibold text-slate-900">{preset.fictionalCallerLabel}</span>. Decide whether to challenge, ask questions, verify independently, or comply—and see how NeuroCall exposes each tactic.
                  </p>
                  <button
                    type="button"
                    onClick={startCall}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-cyan-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Answer Incoming Simulation Call</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Conversation Feed */}
                  <div
                    ref={chatScrollRef}
                    className="space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 min-h-[290px] max-h-[380px]"
                  >
                    {messages.map((msg) => {
                      const isCaller = msg.speaker === 'caller';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isCaller ? 'items-start' : 'items-end'}`}
                        >
                          <div
                            className={`max-w-[90%] rounded-xl border px-4 py-3 text-sm ${
                              isCaller
                                ? 'border-slate-200 bg-white text-slate-800 shadow-2xs'
                                : 'border-cyan-200 bg-cyan-50 text-slate-900'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-1 text-xs">
                              <span className="font-semibold text-slate-900">
                                {isCaller ? preset.fictionalCallerLabel : 'You (Responder)'}
                              </span>
                              {isCaller && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void speakCallerLine(
                                      msg.text,
                                      msg.speechStyle || 'Warm, calm phone voice'
                                    )
                                  }
                                  title="Replay caller voice"
                                  className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-700 hover:text-cyan-900 cursor-pointer"
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                  <span>Hear</span>
                                </button>
                              )}
                            </div>

                            <p className="leading-relaxed">{msg.text}</p>

                            {isCaller && msg.tactics && msg.tactics.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {msg.tactics.map((t) => (
                                  <span
                                    key={t}
                                    className="rounded border border-red-200 bg-red-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-red-700"
                                  >
                                    [{TACTIC_META[t]?.label || t}]
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {isLoadingTurn && (
                      <div className="flex items-start">
                        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-mono text-slate-500">
                          Caller responding...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error Banner */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
                    >
                      {errorMessage}
                    </div>
                  )}

                  {/* Outcome Reveal OR Active Reply Controls */}
                  {outcome !== 'continue' ? (
                    <div
                      className={`mt-4 rounded-xl border p-5 ${
                        outcome === 'verified_independently'
                          ? 'border-cyan-200 bg-cyan-50/70'
                          : 'border-amber-200 bg-amber-50/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {outcome === 'verified_independently' ? (
                          <ShieldCheck className="h-6 w-6 text-cyan-700 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-slate-900">
                            {outcome === 'verified_independently'
                              ? 'Defended Independently — Social Engineering Blocked'
                              : 'Simulation Paused Before Risky Action — Learning Reveal'}
                          </h4>
                          <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                            {outcome === 'verified_independently'
                              ? 'You insisted on independent verification via an official directory or registered callback—neutralizing the caller’s pressure tactics before any sensitive change occurred.'
                              : 'The simulation stopped right before an unverified override, eSIM push, or payee update could proceed. Notice how the caller stacked psychological triggers rather than verifiable proof.'}
                          </p>
                          <p className="mt-2 text-xs font-medium text-slate-800">
                            NeuroCall Safeguard: {preset.safeguardSummary}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => resetSimulation()}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-700 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-800 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Replay Scenario</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleLogTrainingResult}
                              disabled={loggedAudit}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-cyan-700 hover:text-cyan-800 disabled:opacity-60 cursor-pointer"
                            >
                              <ClipboardCheck className="h-3.5 w-3.5 text-cyan-700" />
                              <span>
                                {loggedAudit ? 'Logged to Audit Trail' : 'Log Outcome to Audit Trail'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {/* Suggested Replies */}
                      {suggestedReplies.length > 0 && (
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                            Suggested Spoken / Quick Replies:
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {suggestedReplies.map((sr) => (
                              <button
                                key={sr.id}
                                type="button"
                                disabled={isLoadingTurn}
                                onClick={() => void submitVisitorReply(sr.label)}
                                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-cyan-700 hover:bg-white hover:text-cyan-900 disabled:opacity-50 cursor-pointer"
                              >
                                {sr.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Custom Type / Speak Reply Bar */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void submitVisitorReply(userInput);
                        }}
                        className="flex flex-wrap items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={userInput}
                          disabled={isLoadingTurn}
                          onChange={(e) => setUserInput(e.target.value)}
                          placeholder="Type your response to the caller, or use Speak..."
                          className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none disabled:opacity-50"
                        />
                        <button
                          type="button"
                          disabled={isLoadingTurn}
                          onClick={handleToggleDictation}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                            isDictating
                              ? 'border-red-300 bg-red-50 text-red-700'
                              : 'border-slate-300 bg-white text-slate-700 hover:border-cyan-700 hover:text-cyan-800'
                          }`}
                        >
                          {isDictating ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-cyan-700" />}
                          <span>{isDictating ? 'Listening...' : 'Speak'}</span>
                        </button>
                        <button
                          type="submit"
                          disabled={isLoadingTurn || !userInput.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-800 disabled:opacity-45 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Reply</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void submitVisitorReply(
                              'I am hanging up now and calling back through our official directory.'
                            )
                          }
                          disabled={isLoadingTurn}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                          title="Hang up and verify independently"
                        >
                          <PhoneOff className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Hang Up &amp; Verify</span>
                        </button>
                      </form>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
