import React from 'react';
import { ShieldAlert, FileText, Radio } from 'lucide-react';
import { UseCaseMode } from '../types/fraudDefense';

interface HeaderBarProps {
  mode: UseCaseMode;
  onModeChange: (mode: UseCaseMode) => void;
  latencyMs: number;
  isStreaming: boolean;
  auditCount: number;
  onOpenAudit: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  mode,
  onModeChange,
  latencyMs,
  isStreaming,
  auditCount,
  onOpenAudit,
}) => {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        {/* Brand & Streaming Engine Status */}
        <div className="flex items-center justify-between gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-600/25 bg-cyan-50 text-cyan-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold tracking-tight text-slate-900 truncate">
                NeuroCall AI
              </h3>
              <p className="text-xs text-slate-500 truncate">
                Voice-Clone &amp; Call Fraud Defense Console
              </p>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-slate-200 lg:block" />

          <div
            className="hidden sm:flex items-center gap-2 rounded-md border border-cyan-200 bg-cyan-50 px-3 py-1.5 font-mono text-xs text-cyan-800 tabular-nums whitespace-nowrap shrink-0"
            role="status"
            aria-live="polite"
          >
            <Radio className={`h-3.5 w-3.5 ${isStreaming ? 'text-cyan-700 animate-pulse' : 'text-slate-400'}`} />
            <span>
              LIVE STREAMING ENGINE: {isStreaming ? 'ACTIVE' : 'STANDBY'} | LATENCY: ~{latencyMs}ms
            </span>
          </div>

          {/* Mobile Audit Button */}
          <button
            type="button"
            onClick={onOpenAudit}
            className="flex sm:hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0 cursor-pointer hover:border-cyan-700"
          >
            <FileText className="h-3.5 w-3.5 text-cyan-700" />
            <span className="font-mono text-cyan-800 tabular-nums">({auditCount})</span>
          </button>
        </div>

        {/* Use-Case Mode Segmented Toggle */}
        <div
          className="grid grid-cols-2 w-full lg:w-auto lg:flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
          role="tablist"
          aria-label="Defense Use-Case Mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'telecom'}
            onClick={() => onModeChange('telecom')}
            className={`rounded-md px-2.5 sm:px-3.5 py-2 text-xs font-medium transition-all text-center cursor-pointer truncate ${
              mode === 'telecom'
                ? 'bg-white text-cyan-800 border border-slate-200 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            <span className="hidden md:inline">Telecom: SIM / eSIM Swap Defense (India)</span>
            <span className="md:hidden">Telecom: India SIM</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'banking'}
            onClick={() => onModeChange('banking')}
            className={`rounded-md px-2.5 sm:px-3.5 py-2 text-xs font-medium transition-all text-center cursor-pointer truncate ${
              mode === 'banking'
                ? 'bg-white text-cyan-800 border border-slate-200 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            <span className="hidden md:inline">Banking: Two-Stage Wire Fraud Defense</span>
            <span className="md:hidden">Banking: Wire Fraud</span>
          </button>
        </div>

        {/* Desktop/Tablet Audit Trail Drawer Trigger */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAudit}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-cyan-700 hover:text-cyan-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-cyan-700" />
            <span>Audit Trail</span>
            <span className="font-mono text-cyan-800 font-semibold tabular-nums">({auditCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
