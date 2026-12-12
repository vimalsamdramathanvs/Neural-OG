import React, { useState } from 'react';
import { X, Download, FileJson, PlusCircle, ShieldAlert } from 'lucide-react';
import { AuditEntry, RiskSeverity, UseCaseMode } from '../types/fraudDefense';

interface AuditDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: AuditEntry[];
  onAddManualNote: (note: string) => void;
  onDownloadJSON: () => void;
  onDownloadCSV: () => void;
  currentMode: UseCaseMode;
}

export const AuditDrawerModal: React.FC<AuditDrawerModalProps> = ({
  isOpen,
  onClose,
  entries,
  onAddManualNote,
  onDownloadJSON,
  onDownloadCSV,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | UseCaseMode>('all');
  const [noteInput, setNoteInput] = useState('');

  if (!isOpen) return null;

  const filtered = entries.filter((e) => (filterMode === 'all' ? true : e.mode === filterMode));

  const severityBadge = (sev: RiskSeverity) => {
    if (sev === 'critical') return 'border-red-200 bg-red-50 text-red-700';
    if (sev === 'caution') return 'border-amber-200 bg-amber-50 text-amber-800';
    return 'border-cyan-200 bg-cyan-50 text-cyan-800';
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddManualNote(trimmed);
    setNoteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Compliance & Fraud Defense Audit Trail"
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-cyan-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Compliance &amp; Intervention Audit Trail
              </h2>
              <p className="text-xs text-slate-500">
                Immutable session log of automated triggers &amp; analyst dispositions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Audit Trail"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter & Export Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {(['all', 'telecom', 'banking'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterMode(tab)}
                className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  filterMode === tab
                    ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                {tab === 'all' ? `All (${entries.length})` : tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownloadJSON}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-cyan-700 hover:text-cyan-800 cursor-pointer"
            >
              <FileJson className="h-3.5 w-3.5 text-cyan-700" />
              <span>Download JSON</span>
            </button>
            <button
              type="button"
              onClick={onDownloadCSV}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        {/* Manual Analyst Note Form */}
        <form
          onSubmit={handleNoteSubmit}
          className="flex items-center gap-2 border-b border-slate-200 px-5 py-3 bg-white"
        >
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Add analyst compliance justification or note..."
            className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg border border-cyan-700 bg-cyan-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-800 whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Log Note</span>
          </button>
        </form>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
          {filtered.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500">
              No audit records match this filter yet.
            </div>
          ) : (
            filtered.map((entry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-900">{entry.actionTaken}</span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${severityBadge(
                      entry.severity
                    )}`}
                  >
                    {entry.severity} · {entry.riskScore}%
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{entry.justification}</p>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-500 tabular-nums border-t border-slate-100 pt-2">
                  <span>{entry.recordedAt}</span>
                  <span>·</span>
                  <span className="uppercase">{entry.mode}</span>
                  <span>·</span>
                  <span>Call t={String(entry.callTimeSec).padStart(2, '0')}s</span>
                  <span>·</span>
                  <span>Gate {entry.threshold}%</span>
                  <span>·</span>
                  <span>Latency {entry.latencyMs}ms</span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
