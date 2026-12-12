import React, { useState } from 'react';
import { ArrowDownRight, ExternalLink, Play, Shield } from 'lucide-react';

interface HeroSectionProps {
  onLaunchConsole: () => void;
  onLaunchRoleplay: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onLaunchConsole, onLaunchRoleplay }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const proofMetrics = [
    {
      value: '99.93%',
      label: 'Podonos Benchmark Score',
      context: 'ARCAS foundational deepfake voice models',
    },
    {
      value: '< 180 ms',
      label: 'Live Stream Latency',
      context: 'Inline SIP, VoLTE & WebRTC inspection',
    },
    {
      value: '₹20.25 L',
      label: 'Avg. Telecom SIM-Swap Loss',
      context: 'Linked bank drain + carrier ops + DPDP risk',
    },
    {
      value: '$5.14 M',
      label: 'Avg. Wire Fraud Incident',
      context: 'Two-stage executive + outside counsel scams',
    },
  ];

  return (
    <section id="top" className="neural-grid-bg border-b border-slate-200">
      <div className="mx-auto max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
          {/* Left Proposition */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-800 font-semibold mb-4">
              <span>Neural Defend · NeuroCall Suite</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium">Powered by ARCAS-290M</span>
            </div>

            <h1
              className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[3.15rem] lg:leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Defend live calls against AI voice clones before money or identity moves.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Built on Neural Defend&apos;s foundational ARCAS architecture, NeuroCall inspects live carrier and treasury calls in under 180ms—and lets teams train against live AI scam callers with zero audio retention.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchConsole}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Live Fraud Console</span>
              </button>

              <button
                type="button"
                onClick={onLaunchRoleplay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-cyan-700 hover:text-cyan-800 whitespace-nowrap cursor-pointer"
              >
                <span>Try Live AI Scam Call Sim</span>
                <ArrowDownRight className="h-4 w-4 text-cyan-700" />
              </button>

              <a
                href="https://neuraldefend.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-700/30 bg-cyan-50 px-5 py-3 text-sm font-semibold text-cyan-800 transition-colors hover:bg-cyan-100 whitespace-nowrap"
              >
                <span>Visit Neural Defend</span>
                <ExternalLink className="h-4 w-4 text-cyan-700" />
              </a>
            </div>
          </div>

          {/* Right Focal Visual */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 min-h-[260px] lg:min-h-[380px] shadow-sm">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_voice_white_1797105432714.jpg"
                  alt="Neural Defend white studio acoustic glass wave array"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 p-8 text-center">
                  <Shield className="h-12 w-12 text-cyan-700 mb-3" />
                  <p className="text-sm font-semibold text-slate-800">
                    ARCAS Voice-Clone Forensics Engine
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                <span className="font-medium">ARCAS-290M Inline Acoustic Screening</span>
                <span className="font-mono text-cyan-100 tabular-nums">0 Bytes Retained</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {proofMetrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="font-mono text-2xl font-bold text-cyan-700 tabular-nums">
                {m.value}
              </div>
              <div className="mt-1.5 text-sm font-semibold text-slate-900">{m.label}</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{m.context}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
