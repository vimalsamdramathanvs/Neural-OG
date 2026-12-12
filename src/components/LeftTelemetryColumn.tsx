import React, { useMemo } from 'react';
import { PhoneCall, Signal, Activity, Mic, AlertTriangle } from 'lucide-react';
import { LiveMicSnapshot, ScenarioDefinition, SignalBreakdown } from '../types/fraudDefense';

interface LeftTelemetryColumnProps {
  scenario: ScenarioDefinition;
  currentSec: number;
  isPlaying: boolean;
  onSeekSecond: (sec: number) => void;
  micState: LiveMicSnapshot;
  currentSignals: SignalBreakdown;
  currentRisk: number;
  threshold: number;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LeftTelemetryColumn: React.FC<LeftTelemetryColumnProps> = ({
  scenario,
  currentSec,
  isPlaying,
  onSeekSecond,
  micState,
  currentSignals,
  currentRisk,
  threshold,
}) => {
  const isMic = micState.isActive;

  const waveformBars = useMemo(() => {
    if (isMic) {
      return micState.waveformSamples.map((sample, idx) => ({
        index: idx,
        amp: Math.min(1, Math.max(0.08, Math.abs(sample) * 1.45)),
        severity: currentRisk >= threshold ? 'critical' : currentRisk >= threshold * 0.72 ? 'caution' : 'safe',
        isHandoff: false,
      }));
    }

    return scenario.timeline.map((pt) => {
      const isFuture = pt.second > currentSec;
      const inFlaggedWindow = scenario.flaggedWindows.find(
        (w) => pt.second >= w.startSec && pt.second <= w.endSec
      );
      const isHandoff = scenario.handoffSecond !== null && Math.abs(pt.second - scenario.handoffSecond) <= 1;
      const pulseOffset =
        isPlaying && pt.second === currentSec
          ? Math.min(1, pt.waveformAmp + 0.14)
          : pt.waveformAmp;

      return {
        index: pt.second,
        amp: isFuture ? pt.waveformAmp * 0.35 : pulseOffset,
        severity: inFlaggedWindow ? inFlaggedWindow.severity : 'safe',
        isHandoff,
        isFuture,
      };
    });
  }, [isMic, micState.waveformSamples, currentRisk, threshold, scenario, currentSec, isPlaying]);

  const spectrumBars = useMemo(() => {
    if (isMic) {
      return micState.frequencyBands;
    }
    const point = scenario.timeline[Math.min(currentSec, scenario.timeline.length - 1)];
    const energyBase = isPlaying ? point.waveformAmp : point.waveformAmp * 0.65;
    const synthBoost = point.signals.syntheticArtifacts / 100;

    return Array.from({ length: 32 }, (_, idx) => {
      const voiceEnvelope = Math.exp(-Math.pow((idx - 8) / 7, 2)) * 0.75;
      const highHarmonic = idx > 18 ? synthBoost * 0.62 * Math.abs(Math.sin(idx * 0.9 + currentSec * 1.7)) : 0;
      const shimmer = isPlaying ? Math.abs(Math.sin(currentSec * 2.3 + idx * 0.7)) * 0.25 : 0.08;
      return Math.min(0.98, Math.max(0.08, (voiceEnvelope + highHarmonic + shimmer) * energyBase + 0.1));
    });
  }, [isMic, micState.frequencyBands, scenario.timeline, currentSec, isPlaying]);

  const handoffTriggered =
    !isMic && scenario.handoffSecond !== null && currentSec >= scenario.handoffSecond;

  const signalRows = [
    {
      label: 'Synthetic Spectral Artifacts',
      value: currentSignals.syntheticArtifacts,
      invertColor: false,
      hint: currentSignals.syntheticArtifacts >= 65 ? 'Vocoder harmonics detected' : 'Natural vocal tract resonance',
    },
    {
      label: 'Prosody & Micro-Pause Naturalness',
      value: currentSignals.prosodyNaturalness,
      invertColor: true,
      hint: currentSignals.prosodyNaturalness <= 45 ? 'Robotic cadence & flat micro-pauses' : 'Organic breath & cadence',
    },
    {
      label: 'Speaker Timbre Continuity',
      value: currentSignals.speakerTimbreContinuity,
      invertColor: true,
      hint: handoffTriggered
        ? 'ALERT: Mid-call speaker handoff detected'
        : currentSignals.speakerTimbreContinuity <= 50
          ? 'Acoustic profile drift'
          : 'Single consistent speaker',
    },
    {
      label: 'Social Engineering / Urgency Pressure',
      value: currentSignals.urgencyPressure,
      invertColor: false,
      hint: currentSignals.urgencyPressure >= 65 ? 'Coercive urgency & callback evasion' : 'Standard conversational pace',
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Caller Identity & Session Card */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {isMic ? <Mic className="h-3.5 w-3.5 text-red-600" /> : <PhoneCall className="h-3.5 w-3.5 text-cyan-700" />}
              <span>{isMic ? 'Live Microphone Input Stream' : scenario.regionLabel}</span>
            </div>
            <h2 className="mt-1 text-sm font-semibold text-slate-900 truncate">
              {isMic ? 'Local Browser Audio Capture (Live Test)' : scenario.claimedPersona}
            </h2>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono text-sm font-semibold text-cyan-700 tabular-nums">
              {isMic ? 'LIVE' : formatTimer(currentSec)}
            </div>
            <div className="text-[11px] text-slate-500">Duration</div>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Caller Identity</dt>
            <dd className="font-mono text-slate-800 tabular-nums truncate">
              {isMic ? 'WebAudio · PCM 48kHz Local' : scenario.callerId}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Codec &amp; Transport</dt>
            <dd className="font-mono text-slate-700 truncate">
              {isMic ? 'Browser MediaStream Analyser' : scenario.codecInfo}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Channel Integrity</dt>
            <dd className="flex items-center gap-1.5 font-mono text-slate-800 truncate">
              <Signal className={`h-3.5 w-3.5 ${currentRisk >= threshold ? 'text-amber-600' : 'text-cyan-700'}`} />
              <span>{isMic ? `RMS Input ${Math.round(micState.rmsLevel * 100)}%` : scenario.channelQuality}</span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Real-Time Dual Waveform & Spectral Visualizer */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan-700" />
            <h3 className="text-sm font-semibold text-slate-900">Dual Waveform &amp; Spectrum</h3>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            {isMic ? '256-pt FFT' : 'Click waveform to inspect'}
          </span>
        </div>

        {/* Waveform Timeline Track */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 mb-2">
            <span>Amplitude Envelope (Time Domain)</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-cyan-800">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-600" /> Nominal
              </span>
              <span className="flex items-center gap-1 text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Caution
              </span>
              <span className="flex items-center gap-1 text-red-700">
                <span className="h-1.5 w-1.5 rounded-full bg-red-600" /> Artifact / Handoff
              </span>
            </div>
          </div>

          <div
            className="relative flex h-20 items-center gap-[2px]"
            role="group"
            aria-label="Call Amplitude Waveform"
          >
            {waveformBars.map((bar, idx) => {
              const heightPct = Math.max(12, Math.round(bar.amp * 100));
              let barColor = 'bg-cyan-600/85';
              if (bar.severity === 'caution') barColor = 'bg-amber-500/90';
              if (bar.severity === 'critical') barColor = 'bg-red-600/90';
              if ('isFuture' in bar && bar.isFuture) barColor = 'bg-slate-200';

              const isCursor = !isMic && idx === currentSec;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isMic}
                  onClick={() => !isMic && onSeekSecond(idx)}
                  title={isMic ? undefined : `Jump to 00:${String(idx).padStart(2, '0')}`}
                  className="group relative flex h-full flex-1 items-center justify-center focus:outline-none disabled:cursor-default cursor-pointer"
                >
                  <span
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-[1px] transition-all duration-150 ${
                      isCursor ? 'ring-1 ring-slate-900 bg-slate-900' : `${barColor} group-hover:brightness-90`
                    }`}
                  />
                  {bar.isHandoff && (
                    <span
                      className="absolute -top-1 h-2 w-2 rounded-full bg-red-600 ring-2 ring-slate-50"
                      title="Mid-Call Speaker Handoff"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {handoffTriggered && (
            <div className="mt-2 flex items-center gap-1.5 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700">
              <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" />
              <span>Mid-Call Speaker Handoff flagged at 00:{String(scenario.handoffSecond).padStart(2, '0')} (Timbre Discontinuity)</span>
            </div>
          )}
        </div>

        {/* Live Spectral Frequency Analyzer */}
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-600 mb-2">
            <span>Spectral Density (0 Hz – 8 kHz)</span>
            <span className="font-mono tabular-nums text-slate-800 font-medium">
              Synthetic Band: {currentSignals.syntheticArtifacts}%
            </span>
          </div>
          <div className="flex h-14 items-end gap-1" aria-hidden="true">
            {spectrumBars.map((val, i) => {
              const isHighHarmonic = i >= 18 && currentSignals.syntheticArtifacts >= 60;
              const colorClass = isHighHarmonic
                ? 'bg-gradient-to-t from-red-600 to-amber-500'
                : currentRisk >= threshold
                  ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                  : 'bg-gradient-to-t from-cyan-700 to-cyan-500';

              return (
                <div
                  key={i}
                  style={{ height: `${Math.max(10, Math.round(val * 100))}%` }}
                  className={`flex-1 rounded-t-[2px] transition-all duration-100 ${colorClass}`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Acoustic & Behavioral Signal Breakdown */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Acoustic &amp; Behavioral Signals</h3>
          <span className="text-[11px] text-slate-500">Real-Time Weights</span>
        </div>

        <div className="space-y-3.5">
          {signalRows.map((sig) => {
            const isBad = sig.invertColor ? sig.value <= 45 : sig.value >= 65;
            const isWarn = sig.invertColor
              ? sig.value > 45 && sig.value < 70
              : sig.value >= 38 && sig.value < 65;

            const barColor = isBad
              ? 'bg-red-600'
              : isWarn
                ? 'bg-amber-500'
                : 'bg-cyan-600';
            const textColor = isBad
              ? 'text-red-600'
              : isWarn
                ? 'text-amber-700'
                : 'text-cyan-700';

            return (
              <div key={sig.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">{sig.label}</span>
                  <span className={`font-mono font-semibold tabular-nums ${textColor}`}>
                    {sig.value}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{ width: `${sig.value}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{sig.hint}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
