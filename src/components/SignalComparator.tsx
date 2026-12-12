import React, { useState } from 'react';
import { Activity, ShieldCheck, AlertTriangle } from 'lucide-react';

export const SignalComparator: React.FC = () => {
  const [inspectMode, setInspectMode] = useState<'clone' | 'human'>('clone');

  const humanBands = [42, 68, 84, 92, 86, 74, 65, 58, 52, 46, 40, 35, 31, 28, 25, 22, 19, 17, 15, 13, 12, 10, 9, 8];
  const cloneBands = [40, 66, 82, 89, 80, 61, 49, 44, 39, 34, 48, 62, 71, 68, 76, 84, 79, 88, 91, 83, 74, 69, 64, 58];

  const activeBands = inspectMode === 'clone' ? cloneBands : humanBands;

  const humanTelemetry = [
    { label: 'Phase Continuity (0–4 kHz)', value: '97.4%', status: 'Natural vocal cord glottal pulse' },
    { label: 'High-Band Vocoder Artifacts', value: '6.2%', status: 'Organic breath roll-off above 3.5 kHz' },
    { label: 'Micro-Pause Variance', value: '184 ms', status: 'Authentic cognitive hesitation cadence' },
    { label: 'ARCAS-290M Verdict', value: '14% RISK', status: 'Verified human speech · Proceed' },
  ];

  const cloneTelemetry = [
    { label: 'Phase Continuity (0–4 kHz)', value: '31.8%', status: 'Frame-stitching phase jumps detected' },
    { label: 'High-Band Vocoder Artifacts', value: '89.4%', status: 'Synthetic overtone aliasing in 3.2–7 kHz' },
    { label: 'Micro-Pause Variance', value: '14 ms', status: 'Uniform TTS cadence smoothing' },
    { label: 'ARCAS-290M Verdict', value: '92% RISK', status: 'Synthetic clone detected · Hold & Verify' },
  ];

  const rows = inspectMode === 'clone' ? cloneTelemetry : humanTelemetry;

  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          {/* Left Explanation + Toggle */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-cyan-800 mb-2">
              ARCAS-290M Acoustic Physics
            </p>
            <h2
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Why human ears fall for a clone—and how ARCAS catches it in 180ms.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Modern voice clones sound convincing to call-center agents and executives, yet neural vocoders leave unmistakable high-frequency aliasing and uniform micro-pause signatures inside every audio frame.
            </p>

            {/* Interactive Toggle */}
            <div
              className="mt-6 inline-grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1.5"
              role="tablist"
              aria-label="Compare Human Voice vs Neural Clone"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inspectMode === 'clone'}
                onClick={() => setInspectMode('clone')}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  inspectMode === 'clone'
                    ? 'border border-red-200 bg-red-50 text-red-700'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                Neural Vocoder Clone
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inspectMode === 'human'}
                onClick={() => setInspectMode('human')}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  inspectMode === 'human'
                    ? 'border border-cyan-200 bg-cyan-50 text-cyan-800'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                Genuine Human Caller
              </button>
            </div>
          </div>

          {/* Right Interactive Spectrogram & Telemetry Comparison */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <Activity className={`h-4 w-4 ${inspectMode === 'clone' ? 'text-red-600' : 'text-cyan-700'}`} />
                  <span>
                    {inspectMode === 'clone'
                      ? 'Harmonic Spectrum: Synthetic Aliasing Spike (3.2–7.5 kHz)'
                      : 'Harmonic Spectrum: Natural Glottal Roll-Off'}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums ${
                    inspectMode === 'clone' ? 'text-red-600' : 'text-cyan-700'
                  }`}
                >
                  {inspectMode === 'clone' ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  <span>{inspectMode === 'clone' ? '92% SYNTHETIC' : '99.1% AUTHENTIC'}</span>
                </span>
              </div>

              {/* 24-Band Interactive Spectrum */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-36 items-end gap-1.5">
                  {activeBands.map((val, idx) => {
                    const isArtifactZone = idx >= 12;
                    const barClass =
                      inspectMode === 'clone' && isArtifactZone
                        ? 'bg-gradient-to-t from-red-600 to-amber-500'
                        : inspectMode === 'clone'
                          ? 'bg-slate-400'
                          : 'bg-gradient-to-t from-cyan-700 to-cyan-500';
                    return (
                      <div
                        key={idx}
                        style={{ height: `${val}%` }}
                        className={`flex-1 rounded-t-sm transition-all duration-300 ${barClass}`}
                      />
                    );
                  })}
                </div>
                <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>0.2 kHz (Fundamental)</span>
                  <span>2.0 kHz (Formants)</span>
                  <span className={inspectMode === 'clone' ? 'text-red-600 font-semibold' : ''}>
                    3.2–8.0 kHz (Vocoder Forensic Band)
                  </span>
                </div>
              </div>

              {/* 4 Acoustic Comparison Readouts */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {rows.map((r) => (
                  <div
                    key={r.label}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-600">{r.label}</span>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          inspectMode === 'clone' ? 'text-red-600' : 'text-cyan-700'
                        }`}
                      >
                        {r.value}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{r.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
