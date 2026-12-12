import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  PhoneForwarded,
  Video,
  Clock,
  ClipboardCheck,
  Ban,
  Users,
  Flag,
  FileDown,
  CheckCircle2,
} from 'lucide-react';
import { RiskSeverity, UseCaseMode } from '../types/fraudDefense';
import { BusinessCaseCard } from './BusinessCaseCard';

interface RightPolicyColumnProps {
  mode: UseCaseMode;
  riskScore: number;
  threshold: number;
  latencyMs: number;
  currentSec: number;
  handoffTriggered: boolean;
  onExecuteAction: (actionTitle: string, justification: string, severity: RiskSeverity) => void;
  onExportReport: () => void;
  executedActions: string[];
}

export const RightPolicyColumn: React.FC<RightPolicyColumnProps> = ({
  mode,
  riskScore,
  threshold,
  latencyMs,
  currentSec,
  handoffTriggered,
  onExecuteAction,
  onExportReport,
  executedActions,
}) => {
  const [safeguardSeconds, setSafeguardSeconds] = useState(86400);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSafeguardSeconds((prev) => (prev > 0 ? prev - 1 : 86400));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatCountdown = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const cautionFloor = Math.max(30, threshold - 22);
  const severity: RiskSeverity =
    riskScore >= threshold ? 'critical' : riskScore >= cautionFloor ? 'caution' : 'safe';

  const statusMeta = {
    safe: {
      label: 'LOW RISK — PROCEED',
      stroke: '#0284C7',
      text: 'text-cyan-700',
      badge: 'border-cyan-200 bg-cyan-50 text-cyan-800',
      icon: ShieldCheck,
      desc: 'Acoustic and behavioral telemetry remain below your policy threshold.',
    },
    caution: {
      label: 'ELEVATED — STEP-UP REQUIRED',
      stroke: '#D97706',
      text: 'text-amber-700',
      badge: 'border-amber-200 bg-amber-50 text-amber-800',
      icon: AlertTriangle,
      desc: 'Prosody smoothing or urgency framing detected. Apply secondary verification.',
    },
    critical: {
      label: 'CRITICAL — HOLD & VERIFY',
      stroke: '#DC2626',
      text: 'text-red-600',
      badge: 'border-red-300 bg-red-50 text-red-700 critical-alert-pulse',
      icon: ShieldAlert,
      desc: `Risk score (${riskScore}%) breached your ${threshold}% gate. Automated containment recommended.`,
    },
  }[severity];

  const StatusIcon = statusMeta.icon;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const arcPortion = 0.75;
  const arcLength = circumference * arcPortion;
  const dashOffset = arcLength * (1 - Math.min(100, Math.max(0, riskScore)) / 100);

  const telecomButtons = [
    {
      title: 'Trigger Out-of-Band Callback to Registered Number',
      justification: 'Verified subscriber consent via registered MSISDN out-of-band voice/app challenge.',
      icon: PhoneForwarded,
      tone: severity === 'critical' ? 'primary-danger' : 'default',
    },
    {
      title: 'Require In-Store / Video KYC Check',
      justification: 'Escalated SIM/eSIM replacement to live Video KYC & Aadhaar/liveness check.',
      icon: Video,
      tone: 'default',
    },
    {
      title: 'Place 24-Hour Swap Hold',
      justification: 'Enforced mandatory 24-hour SIM/eSIM port freeze under DPDP safeguard policy.',
      icon: Clock,
      tone: severity === 'critical' ? 'warn' : 'default',
    },
    {
      title: 'Log Audit Decision',
      justification: 'Recorded telecom fraud defense disposition and telemetry snapshot.',
      icon: ClipboardCheck,
      tone: 'default',
    },
  ];

  const bankingButtons = [
    {
      title: 'Freeze Wire Release',
      justification: 'Halted outbound wire & USDC settlement instruction pending executive forensics.',
      icon: Ban,
      tone: severity === 'critical' ? 'primary-danger' : 'default',
    },
    {
      title: 'Mandate Dual-Executive Out-of-Band Verification',
      justification: 'Required independent CFO + CEO callback on pre-registered directory numbers.',
      icon: Users,
      tone: severity === 'critical' ? 'warn' : 'default',
    },
    {
      title: 'Flag External Counsel Transfer',
      justification: 'Flagged Stage 1 to Stage 2 external M&A counsel handoff as social engineering vector.',
      icon: Flag,
      tone: 'default',
    },
    {
      title: 'Export Incident Report',
      justification: 'Generated regulatory incident dossier with full call telemetry and audit trail.',
      icon: FileDown,
      tone: 'default',
      isExport: true,
    },
  ];

  const actionList = mode === 'telecom' ? telecomButtons : bankingButtons;

  return (
    <div className="flex flex-col gap-4">
      {/* Dynamic Risk Gauge */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Policy Risk Engine</h3>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            Eval: {latencyMs}ms · Gate {threshold}%
          </span>
        </div>

        <div className="flex flex-col items-center py-2">
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 160 160" className="h-full w-full rotate-[135deg]">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="12"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={statusMeta.stroke}
                strokeWidth="12"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
              <span className={`font-mono text-4xl font-bold tabular-nums ${statusMeta.text}`}>
                {riskScore}
              </span>
              <span className="font-mono text-[11px] text-slate-500">RISK INDEX / 100</span>
            </div>
          </div>

          <div
            className={`mt-1 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusMeta.badge}`}
          >
            <StatusIcon className="h-4 w-4 shrink-0" />
            <span>{statusMeta.label}</span>
          </div>

          <p className="mt-2.5 text-center text-xs text-slate-600 leading-relaxed">
            {statusMeta.desc}
          </p>
        </div>
      </section>

      {/* Context-Aware Step-Up Action Playbook */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Step-Up Action Playbook</h3>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            t = 00:{String(currentSec).padStart(2, '0')}
          </span>
        </div>

        <div className="space-y-2">
          {actionList.map((btn) => {
            const Icon = btn.icon;
            const isCompleted = executedActions.includes(btn.title);

            let btnStyle =
              'border-slate-200 bg-slate-50 text-slate-800 hover:border-cyan-700 hover:bg-white';
            if (isCompleted) {
              btnStyle = 'border-cyan-300 bg-cyan-50 text-cyan-900 font-semibold';
            } else if (btn.tone === 'primary-danger') {
              btnStyle = 'border-red-300 bg-red-50 text-red-800 hover:bg-red-100';
            } else if (btn.tone === 'warn') {
              btnStyle = 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100';
            }

            return (
              <button
                key={btn.title}
                type="button"
                onClick={() => {
                  onExecuteAction(btn.title, btn.justification, severity);
                  if ('isExport' in btn && btn.isExport) {
                    onExportReport();
                  }
                }}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${btnStyle}`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="leading-snug">{btn.title}</span>
                </span>
                {isCompleted && <CheckCircle2 className="h-4 w-4 text-cyan-700 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Single-Call Cost Working & ROI Business Case */}
      <BusinessCaseCard
        mode={mode}
        safeguardTimer={formatCountdown(safeguardSeconds)}
        handoffTriggered={handoffTriggered}
      />
    </div>
  );
};
