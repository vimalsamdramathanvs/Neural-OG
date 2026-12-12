import React, { useState } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { UseCaseMode } from '../types/fraudDefense';

interface PilotBookingSectionProps {
  activeMode: UseCaseMode;
}

export const PilotBookingSection: React.FC<PilotBookingSectionProps> = ({ activeMode }) => {
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [sector, setSector] = useState<'telecom' | 'banking' | 'contact_center'>(
    activeMode === 'telecom' ? 'telecom' : 'banking'
  );
  const [monthlyVolume, setMonthlyVolume] = useState('10,000 – 100,000 calls/mo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = workEmail.trim();
    const trimmedOrg = organization.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (trimmedOrg.length < 2) {
      setErrorMsg('Please enter your company or institution name.');
      return;
    }

    setErrorMsg(null);
    setSubmitted(true);
  };

  return (
    <section id="pilot-booking" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-cyan-800 mb-2">
              Shadow-Mode Enterprise Pilot
            </p>
            <h2
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Run NeuroCall AI in shadow mode on 1,000 live calls.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              See exact catch rates, latency distributions, and false-positive calibration on your own SIM-swap or treasury wire lines with zero call disruption and zero audio retention.
            </p>

            <dl className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Pilot Setup Time</dt>
                <dd className="font-mono font-semibold text-slate-900">Under 1 Business Day</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Telecom Carrier Pricing</dt>
                <dd className="font-mono font-semibold text-amber-700 tabular-nums">
                  ₹18 Lakh / year (Payback &lt; 1 call)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Treasury / Banking Pricing</dt>
                <dd className="font-mono font-semibold text-cyan-800 tabular-nums">
                  $120K / year (Dedicated VPC)
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="py-4">
                  <div className="flex items-center gap-2.5 text-cyan-700 mb-3">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <h3 className="text-lg font-semibold text-slate-900">
                      15-Minute Pilot Request Confirmed
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Thank you, <span className="font-semibold text-slate-900">{fullName}</span>. Your shadow-mode evaluation summary for{' '}
                    <span className="font-semibold text-slate-900">{organization}</span> has been prepared for{' '}
                    <span className="font-mono text-cyan-800">{workEmail}</span>.
                  </p>
                  <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-1.5 font-mono text-slate-700">
                    <div>Sector: {sector === 'telecom' ? 'India Telecom (SIM/eSIM Swap)' : sector === 'banking' ? 'Banking & Treasury Wire' : 'Enterprise Contact Center'}</div>
                    <div>Volume Tier: {monthlyVolume}</div>
                    <div>Next Step: 15-min architecture &amp; SIPREC mirror walkthrough</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFullName('');
                      setWorkEmail('');
                      setOrganization('');
                    }}
                    className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-cyan-700 hover:text-cyan-800 cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="pilot-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="pilot-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Priya Nair"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pilot-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Work Email
                      </label>
                      <input
                        id="pilot-email"
                        type="email"
                        required
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        placeholder="priya.nair@carrier.in"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="pilot-org" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Company / Institution
                      </label>
                      <input
                        id="pilot-org"
                        type="text"
                        required
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="National Mobile Carrier / Treasury Bank"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pilot-sector" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Primary Fraud Workflow
                      </label>
                      <select
                        id="pilot-sector"
                        value={sector}
                        onChange={(e) => setSector(e.target.value as 'telecom' | 'banking' | 'contact_center')}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-700 focus:outline-none cursor-pointer"
                      >
                        <option value="telecom">Telecom: SIM / eSIM Swap (India)</option>
                        <option value="banking">Banking: Two-Stage Wire Fraud</option>
                        <option value="contact_center">FinTech / Enterprise Contact Center</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pilot-volume" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Monthly High-Risk Verification Call Volume
                    </label>
                    <select
                      id="pilot-volume"
                      value={monthlyVolume}
                      onChange={(e) => setMonthlyVolume(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-700 focus:outline-none cursor-pointer"
                    >
                      <option value="Under 10,000 calls/mo">Under 10,000 calls/mo</option>
                      <option value="10,000 – 100,000 calls/mo">10,000 – 100,000 calls/mo</option>
                      <option value="100,000 – 1M+ calls/mo">100,000 – 1M+ calls/mo</option>
                    </select>
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {errorMsg}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-cyan-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 cursor-pointer"
                    >
                      <span>Schedule 15-Min Pilot</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
