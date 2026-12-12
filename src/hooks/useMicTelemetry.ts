import { useCallback, useEffect, useRef, useState } from 'react';
import { LiveMicSnapshot, SignalBreakdown } from '../types/fraudDefense';

const INITIAL_BANDS = Array.from({ length: 32 }, () => 0.08);
const INITIAL_WAVEFORM = Array.from({ length: 64 }, () => 0);

const DEFAULT_MIC_STATE: LiveMicSnapshot = {
  isActive: false,
  isConnecting: false,
  error: null,
  frequencyBands: INITIAL_BANDS,
  waveformSamples: INITIAL_WAVEFORM,
  rmsLevel: 0,
  riskScore: 14,
  signals: {
    syntheticArtifacts: 10,
    prosodyNaturalness: 92,
    speakerTimbreContinuity: 96,
    urgencyPressure: 12,
  },
};

export function useMicTelemetry() {
  const [micState, setMicState] = useState<LiveMicSnapshot>(DEFAULT_MIC_STATE);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevCentroidRef = useRef<number>(0);
  const rollingRiskRef = useRef<number>(16);

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setMicState(DEFAULT_MIC_STATE);
  }, []);

  const startMic = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicState((prev) => ({
        ...prev,
        isActive: false,
        isConnecting: false,
        error: 'Web Audio API microphone capture is unavailable in this browser context.',
      }));
      return;
    }

    setMicState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyserRef.current = analyser;

      const freqBuffer = new Uint8Array(analyser.frequencyBinCount);
      const timeBuffer = new Uint8Array(analyser.fftSize);

      const sampleFrame = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getByteFrequencyData(freqBuffer);
        analyserRef.current.getByteTimeDomainData(timeBuffer);

        // Downsample 128 bins into 32 display bands
        const bands: number[] = [];
        const binStep = Math.floor(freqBuffer.length / 32);
        let weightedSum = 0;
        let magSum = 0;
        let highFreqEnergy = 0;
        let totalEnergy = 0;

        for (let i = 0; i < 32; i++) {
          let sum = 0;
          for (let j = 0; j < binStep; j++) {
            const val = freqBuffer[i * binStep + j] / 255;
            sum += val;
          }
          const avg = sum / binStep;
          bands.push(Number(Math.min(1, avg * 1.35).toFixed(3)));
          weightedSum += i * avg;
          magSum += avg;
          totalEnergy += avg;
          if (i >= 18) highFreqEnergy += avg;
        }

        // Compute waveform samples (-1..1) and RMS
        const waveformSamples: number[] = [];
        const waveStep = Math.floor(timeBuffer.length / 64);
        let sqSum = 0;
        for (let i = 0; i < 64; i++) {
          const centered = (timeBuffer[i * waveStep] - 128) / 128;
          waveformSamples.push(Number(centered.toFixed(3)));
          sqSum += centered * centered;
        }
        const rms = Math.min(1, Math.sqrt(sqSum / 64) * 2.8);

        // Spectral centroid shift and high-band ratio for live simulated acoustic risk telemetry
        const centroid = magSum > 0.01 ? weightedSum / magSum : prevCentroidRef.current;
        const centroidDelta = Math.abs(centroid - prevCentroidRef.current);
        prevCentroidRef.current = prevCentroidRef.current * 0.8 + centroid * 0.2;

        const highBandRatio = totalEnergy > 0.05 ? highFreqEnergy / totalEnergy : 0.1;

        const targetSynthetic = Math.min(
          86,
          Math.max(8, Math.round(11 + highBandRatio * 68 + (rms > 0.45 ? 10 : 0)))
        );
        const targetUrgency = Math.min(92, Math.max(10, Math.round(12 + rms * 72)));
        const targetTimbre = Math.min(98, Math.max(38, Math.round(96 - centroidDelta * 12)));
        const targetProsody = Math.min(96, Math.max(34, Math.round(92 - highBandRatio * 42)));

        const instantRisk = Math.min(
          92,
          Math.max(
            10,
            Math.round(targetSynthetic * 0.45 + targetUrgency * 0.3 + (100 - targetTimbre) * 0.25)
          )
        );
        rollingRiskRef.current = rollingRiskRef.current * 0.86 + instantRisk * 0.14;

        const signals: SignalBreakdown = {
          syntheticArtifacts: targetSynthetic,
          prosodyNaturalness: targetProsody,
          speakerTimbreContinuity: targetTimbre,
          urgencyPressure: targetUrgency,
        };

        setMicState({
          isActive: true,
          isConnecting: false,
          error: null,
          frequencyBands: bands,
          waveformSamples,
          rmsLevel: rms,
          riskScore: Math.round(rollingRiskRef.current),
          signals,
        });

        rafRef.current = requestAnimationFrame(sampleFrame);
      };

      rafRef.current = requestAnimationFrame(sampleFrame);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Microphone permission denied or device unavailable.';
      setMicState({
        ...DEFAULT_MIC_STATE,
        error: `Mic capture blocked: ${message}`,
      });
    }
  }, []);

  const toggleMic = useCallback(() => {
    if (micState.isActive || micState.isConnecting) {
      stopMic();
    } else {
      startMic();
    }
  }, [micState.isActive, micState.isConnecting, startMic, stopMic]);

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  return {
    micState,
    toggleMic,
    stopMic,
  };
}
