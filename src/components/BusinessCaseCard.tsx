import React, { useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { UseCaseMode } from '../types/fraudDefense';

interface BusinessCaseCardProps {
  mode: UseCaseMode;
  safeguardTimer: string;
  handoffTriggered: boolean;
}

export const BusinessCaseCard: React.FC<BusinessCaseCardProps> = ({
  mode,
  safeguardTimer,
  handoffTriggered,
}) => {
  const [telecomDrainLakh, setTelecomDrainLakh] = useState<number>(14.5);
  const [telecomOpsLakh, setTelecomOpsLakh] = useState<number>(2.25);
  const [telecomComplianceLakh, setTelecomComplianceLakh] = useState<number>(3.5);
  const [telecomAnnualIncidents, setTelecomAnnualIncidents] = useState<number>(12);

  const [bankingWireM, setBankingWireM] = useState<number>(4.6);
  const [bankingLegalM, setBankingLegalM] = useState<number>(0.34);
  const [bankingLiquidityM, setBankingLiquidityM] = useState<number>(0.2);
  const [bankingAnnualIncidents, setBankingAnnualIncidents] = useState<number>(2);

  const resetDefaults = () => {
    if (mode === 'telecom') {
      setTelecomDrainLakh(14.5);
      setTelecomOpsLakh(2.25);
      setTelecomComplianceLakh(3.5);
      setTelecomAnnualIncidents(12);
    } else {
      setBankingWireM(4.6);
      setBankingLegalM(0.34);
      setBankingLiquidityM(0.2);
      setBankingAnnualIncidents(2);
    }
  };

  if (mode === 'telecom') {
    const singleCallLakh = Number((telecomDrainLakh + telecomOpsLakh + telecomComplianceLakh).toFixed(2));
    const annualLicenseLakh = 18.0;
    const annualSavedLakh = Number((singleCallLakh * telecomAnnualIncidents).toFixed(1));
    const roiMultiple = (annualSavedLakh / annualLicenseLakh).toFixed(1);

    return (
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-cyan-700" />
            <h3 className="text-sm font-semibold text-slate-900">Cost Working &amp; Buyer Case</h3>
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            title="Reset baseline numbers"
            className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Buyer (Signs):</span>
            <span className="font-semibold text-slate-900 text-right">VP / Head of Fraud &amp; Risk Ops</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">DPDP 2025 Hold Timer:</span>
            <span className="font-mono text-cyan-700 font-semibold tabular-nums">{safeguardTimer}</span>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-700">Linked Bank / UPI Drain</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">₹{telecomDrainLakh.toFixed(2)}L</span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={0.25}
              value={telecomDrainLakh}
              onChange={(e) => setTelecomDrainLakh(Number(e.target.value))}
              aria-label="Linked Bank or UPI Drain in Lakhs"
              className="neuro-slider w-full"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-700">Carrier Ops &amp; Re-KYC Cost</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">₹{telecomOpsLakh.toFixed(2)}L</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6}
              step={0.25}
              value={telecomOpsLakh}
              onChange={(e) => setTelecomOpsLakh(Number(e.target.value))}
              aria-label="Carrier Ops and Re-KYC Cost in Lakhs"
              className="neuro-slider w-full"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-700">DPDP Breach Provision</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">₹{telecomComplianceLakh.toFixed(2)}L</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.25}
              value={telecomComplianceLakh}
              onChange={(e) => setTelecomComplianceLakh(Number(e.target.value))}
              aria-label="DPDP Breach Provision in Lakhs"
              className="neuro-slider w-full"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-700">Prevented Attacks / Year</span>
              <span className="font-mono font-semibold text-cyan-700 tabular-nums">{telecomAnnualIncidents} calls/yr</span>
            </div>
            <input
              type="range"
              min={2}
              max={36}
              step={1}
              value={telecomAnnualIncidents}
              onChange={(e) => setTelecomAnnualIncidents(Number(e.target.value))}
              aria-label="Prevented Attacks Per Year"
              className="neuro-slider w-full"
            />
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono tabular-nums">
            <span>Working:</span>
            <span>
              ₹{telecomDrainLakh.toFixed(2)}L + ₹{telecomOpsLakh.toFixed(2)}L + ₹{telecomComplianceLakh.toFixed(2)}L
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-900 font-medium">1 Fake Call Cost</span>
            <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
              ₹{singleCallLakh.toFixed(2)} Lakh
            </span>
          </div>
          <div className="h-px bg-amber-200/70" />
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600">Annual Loss Avoided ({telecomAnnualIncidents}x)</span>
            <span className="font-mono text-cyan-800 font-semibold tabular-nums">₹{annualSavedLakh} Lakh</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-600">Price: ₹{annualLicenseLakh.toFixed(0)}L/yr · Payback</span>
            <span className="font-mono text-cyan-800 font-semibold tabular-nums">
              &lt; 1 call ({roiMultiple}x ROI)
            </span>
          </div>
        </div>
      </section>
    );
  }

  const singleIncidentM = Number((bankingWireM + bankingLegalM + bankingLiquidityM).toFixed(2));
  const annualLicenseK = 120;
  const annualSavedM = Number((singleIncidentM * bankingAnnualIncidents).toFixed(2));
  const roiMultiple = Math.round((annualSavedM * 1000) / annualLicenseK);

  return (
    <section className="glass-panel rounded-xl p-4">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-cyan-700" />
          <h3 className="text-sm font-semibold text-slate-900">Cost Working &amp; Buyer Case</h3>
        </div>
        <button
          type="button"
          onClick={resetDefaults}
          title="Reset baseline numbers"
          className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-700 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Buyer (Signs):</span>
          <span className="font-semibold text-slate-900 text-right">VP Treasury Ops / CISO</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">2-Stage Handoff Monitor:</span>
          <span className={`font-mono font-semibold ${handoffTriggered ? 'text-red-600' : 'text-cyan-700'}`}>
            {handoffTriggered ? 'HANDOFF DETECTED' : 'MONITORING BRIDGE'}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-700">Unauthorized Wire / Escrow</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">${bankingWireM.toFixed(2)}M</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={0.1}
            value={bankingWireM}
            onChange={(e) => setBankingWireM(Number(e.target.value))}
            aria-label="Unauthorized Wire Transfer Size in Millions"
            className="neuro-slider w-full"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-700">Forensics &amp; Legal Recovery</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">${bankingLegalM.toFixed(2)}M</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.02}
            value={bankingLegalM}
            onChange={(e) => setBankingLegalM(Number(e.target.value))}
            aria-label="Forensics and Legal Recovery Cost in Millions"
            className="neuro-slider w-full"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-700">Liquidity / Regulatory Reserve</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">${bankingLiquidityM.toFixed(2)}M</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.8}
            step={0.05}
            value={bankingLiquidityM}
            onChange={(e) => setBankingLiquidityM(Number(e.target.value))}
            aria-label="Liquidity and Regulatory Reserve in Millions"
            className="neuro-slider w-full"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-700">Prevented Incidents / Year</span>
            <span className="font-mono font-semibold text-cyan-700 tabular-nums">{bankingAnnualIncidents} events/yr</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={bankingAnnualIncidents}
            onChange={(e) => setBankingAnnualIncidents(Number(e.target.value))}
            aria-label="Prevented Incidents Per Year"
            className="neuro-slider w-full"
          />
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono tabular-nums">
          <span>Working:</span>
          <span>
            ${bankingWireM.toFixed(2)}M + ${bankingLegalM.toFixed(2)}M + ${bankingLiquidityM.toFixed(2)}M
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-900 font-medium">1 Incident Cost</span>
          <span className="font-mono text-sm font-bold text-red-600 tabular-nums">
            ${singleIncidentM.toFixed(2)}M
          </span>
        </div>
        <div className="h-px bg-red-200/70" />
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600">Annual Exposure Avoided ({bankingAnnualIncidents}x)</span>
          <span className="font-mono text-cyan-800 font-semibold tabular-nums">${annualSavedM.toFixed(2)}M</span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600">Price: ${annualLicenseK}K/yr · ROI</span>
          <span className="font-mono text-cyan-800 font-semibold tabular-nums">
            {roiMultiple}x annual ROI
          </span>
        </div>
      </div>
    </section>
  );
};
