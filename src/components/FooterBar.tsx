import React from 'react';

interface FooterBarProps {
  onNavigate: (id: string) => void;
}

export const FooterBar: React.FC<FooterBarProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
            <svg
              viewBox="0 0 28 28"
              className="h-5 w-5 shrink-0 text-cyan-700"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 23V5L13 15V5M15 23V13L23 23V5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <span>Neural Defend · NeuroCall</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            ARCAS foundational voice-clone detection · Zero audio retention · Cloud, VPC &amp; On-Premises
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('signal-physics')}
            className="hover:text-cyan-800 transition-colors cursor-pointer"
          >
            Signal Physics
          </button>
          <button
            type="button"
            onClick={() => onNavigate('live-console')}
            className="hover:text-cyan-800 transition-colors cursor-pointer"
          >
            Live Console
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scam-awareness-sim')}
            className="hover:text-cyan-800 transition-colors cursor-pointer"
          >
            AI Scam Simulator
          </button>
          <button
            type="button"
            onClick={() => onNavigate('deployment-security')}
            className="hover:text-cyan-800 transition-colors cursor-pointer"
          >
            Security
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pilot-booking')}
            className="hover:text-cyan-800 transition-colors cursor-pointer"
          >
            Book Pilot
          </button>
          <a
            href="https://neuraldefend.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-cyan-800 hover:underline underline-offset-4 transition-colors"
          >
            neuraldefend.com ↗
          </a>
        </nav>
      </div>
    </footer>
  );
};
