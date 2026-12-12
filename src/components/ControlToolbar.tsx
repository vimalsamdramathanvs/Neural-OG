import React from 'react';
import { Play, Pause, RotateCcw, Mic, MicOff, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { SCENARIO_LIST } from '../data/scenarios';
import { ScenarioId } from '../types/fraudDefense';

interface ControlToolbarProps {
  selectedScenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  currentSec: number;
  durationSec: number;
  isMicActive: boolean;
  isMicConnecting: boolean;
  micError: string | null;
  onToggleMic: () => void;
  threshold: number;
  onThresholdChange: (val: number) => void;
}

function formatMMSS(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ControlToolbar: React.FC<ControlToolbarProps> = ({
  selectedScenarioId,
  onSelectScenario,
  isPlaying,
  onTogglePlay,
  onReset,
  currentSec,
  durationSec,
  isMicActive,
  isMicConnecting,
  micError,
  onToggleMic,
  threshold,
  onThresholdChange,
}) => {
  const calibrationNote =
    threshold <= 55
      ? 'High Sensitivity · Max Catch Rate'
      : threshold >= 80
        ? 'Strict Gate · Low False-Positives'
        : 'Balanced Enterprise Policy';

  return (
    <section
      aria-label="Simulation and Input Controls"
      className="border-b border-slate-200 bg-slate-50"
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
        {/* Scenario Dropdown + Playback Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex items-center w-full sm:w-auto min-w-0">
            <label htmlFor="scenario-select" className="sr-only">
              Simulate Attack Scenario
            </label>
            <select
              id="scenario-select"
              value={selectedScenarioId}
              disabled={isMicActive}
              onChange={(e) => onSelectScenario(e.target.value as ScenarioId)}
              className="w-full sm:w-auto max-w-full appearance-none truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 text-xs font-medium text-slate-900 transition-colors hover:border-cyan-700 focus:border-cyan-700 focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              {SCENARIO_LIST.map((sc) => (
                <option key={sc.id} value={sc.id} className="bg-white text-slate-900">
                  {sc.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={isMicActive}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                isPlaying
                  ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border border-cyan-700 bg-cyan-700 text-white hover:bg-cyan-800'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause Stream' : currentSec >= durationSec ? 'Replay' : 'Play Simulation'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={isMicActive}
              title="Reset Simulation Timeline"
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500 tabular-nums pl-1">
            <span className="font-semibold text-slate-900">{formatMMSS(currentSec)}</span>
            <span>/</span>
            <span>{formatMMSS(durationSec)}</span>
          </div>
        </div>

        {/* Live Microphone Test + Sensitivity Threshold Slider */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMic}
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isMicActive
                  ? 'border-red-300 bg-red-50 text-red-700 critical-alert-pulse'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-cyan-700 hover:text-cyan-800'
              }`}
            >
              {isMicActive ? (
                <>
                  <MicOff className="h-3.5 w-3.5 text-red-600" />
                  <span>Stop Live Mic Test</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-cyan-700" />
                  <span>{isMicConnecting ? 'Connecting Mic...' : 'Live Microphone Test'}</span>
                </>
              )}
            </button>
            {micError && (
              <span className="max-w-[200px] truncate text-xs text-amber-700" title={micError}>
                {micError}
              </span>
            )}
          </div>

          <div className="hidden h-6 w-px bg-slate-200 xl:block" />

          {/* Sensitivity Threshold Slider (40% to 95%) */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-1.5 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 text-xs text-slate-700 whitespace-nowrap font-medium">
              <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-700" />
              <span>Alert Threshold</span>
            </div>
            <input
              type="range"
              min={40}
              max={95}
              step={1}
              value={threshold}
              aria-label="Synthetic Risk Sensitivity Threshold"
              onChange={(e) => onThresholdChange(Number(e.target.value))}
              className="neuro-slider w-24 sm:w-32"
            />
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-mono text-xs font-semibold text-cyan-800 tabular-nums w-9 text-right">
                {threshold}%
              </span>
              <span className="hidden xl:inline text-[11px] text-slate-500 border-l border-slate-200 pl-2">
                {calibrationNote}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
