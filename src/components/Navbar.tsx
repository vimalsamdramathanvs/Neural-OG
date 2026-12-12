import React, { useState } from 'react';
import { Menu, X, ExternalLink } from 'lucide-react';

interface NavbarProps {
  onNavigate: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Signal Physics', target: 'signal-physics' },
    { label: 'Live Console', target: 'live-console' },
    { label: 'AI Scam Simulator', target: 'scam-awareness-sim' },
    { label: 'Security', target: 'deployment-security' },
  ];

  const handleLink = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single-line Neural Defend Brand Mark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <svg
            viewBox="0 0 28 28"
            className="h-6 w-6 shrink-0 text-slate-900"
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
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navLinks.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleLink(item.target)}
              className="hover:text-cyan-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Direct Neural Defend site redirect + primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="https://neuraldefend.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-cyan-700 hover:text-cyan-800 whitespace-nowrap shrink-0"
          >
            <span>Visit Neural Defend</span>
            <ExternalLink className="h-3.5 w-3.5 text-cyan-700" />
          </a>

          <button
            type="button"
            onClick={() => handleLink('pilot-booking')}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-cyan-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book 15-Min Pilot
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:border-cyan-600 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleLink(item.target)}
                className="py-1.5 text-left text-sm font-medium text-slate-700 hover:text-cyan-800 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <a
              href="https://neuraldefend.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-cyan-700 hover:text-cyan-800"
            >
              <span>Visit Neural Defend Website</span>
              <ExternalLink className="h-3.5 w-3.5 text-cyan-700" />
            </a>
            <button
              type="button"
              onClick={() => handleLink('pilot-booking')}
              className="rounded-lg bg-cyan-700 px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-cyan-800 cursor-pointer"
            >
              Book 15-Min Pilot
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
