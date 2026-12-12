import React, { useState } from 'react';
import { Check, Copy, Lock, Server, Sliders } from 'lucide-react';

export const DeploymentSecuritySection: React.FC = () => {
  const [codeTab, setCodeTab] = useState<'python' | 'sip'>('python');
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const pythonSnippet = `from neurocall import StreamGuard

guard = StreamGuard(region="ap-south-1", retention="zero")
verdict = guard.inspect_frame(audio_chunk, threshold=0.72)

if verdict.risk_score >= 0.72 or verdict.handoff_detected:
    trigger_step_up(verdict.recommended_action)`;

  const sipSnippet = `{
  "stream_protocol": "SIPREC / RTP-Mirror",
  "sample_rate_hz": 16000,
  "audio_retention_bytes": 0,
  "policy_gate_threshold": 0.72,
  "webhook_on_breach": "https://fraud.carrier.internal/step-up"
}`;

  const activeCode = codeTab === 'python' ? pythonSnippet : sipSnippet;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeCode).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const objectionCards = [
    {
      icon: Sliders,
      title: 'Zero Blind Call Drops (False-Positive Safe)',
      body: 'Tune your threshold between 40% and 95%. Borderline calls trigger a 15-second registered-number callback or Video KYC rather than disconnecting legitimate VIP subscribers.',
    },
    {
      icon: Lock,
      title: 'Zero Audio Retention & DPDP 2025 Ready',
      body: 'Audio frames are scored in ephemeral memory and discarded immediately. Only numeric risk scores, timestamps, and compliance action logs are written to your audit trail.',
    },
    {
      icon: Server,
      title: 'Cloud API, Private VPC, or Air-Gapped On-Prem',
      body: 'Deploy inside your AWS Mumbai / NY VPC or on-premises SBC media server via lightweight SIPREC mirroring—no core billing rewrite required.',
    },
  ];

  return (
    <section id="deployment-security" className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-cyan-800 mb-2">
            Enterprise Architecture &amp; Privacy
          </p>
          <h2
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            Built for CISOs, telecom regulators, and zero-downtime deployment.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Left: Hardware/VPC Visual + 3 Objection Answers */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white aspect-[16/10] shadow-sm">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/vpc_node_white_1797105431598.jpg"
                  alt="Isolated enterprise private VPC and on-premises voice security appliance"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-8 text-center">
                  <Server className="h-10 w-10 text-cyan-700 mb-2" />
                  <p className="text-sm font-semibold text-slate-800">Private VPC &amp; On-Prem Appliance</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white">
                <span className="font-medium">VPC &amp; Air-Gapped SBC Mirroring</span>
                <span className="font-mono text-cyan-100">Zero Audio Retention</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {objectionCards.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3.5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-600/20 bg-cyan-50 text-cyan-700">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Minimal-Friction Integration & Governance Matrix */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Drop-in SDK &amp; SIPREC Integration
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Connect your contact-center SBC, WebRTC bridge, or treasury desk in under a day. Receive structured risk scores, speaker-handoff alerts, and policy actions over low-latency WebSocket or REST hooks.
              </p>

              {/* Interactive Code Tabs */}
              <div className="mt-5 flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setCodeTab('python')}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      codeTab === 'python'
                        ? 'bg-white text-cyan-800 border border-slate-200 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    Python Stream SDK
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('sip')}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      codeTab === 'sip'
                        ? 'bg-white text-cyan-800 border border-slate-200 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    SIPREC Webhook Policy
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-cyan-700 hover:text-cyan-800 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-cyan-700" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
                <code>{activeCode}</code>
              </pre>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-200 pt-5 text-xs">
              <div>
                <div className="font-mono font-semibold text-slate-900">Cloud / VPC / On-Prem</div>
                <div className="text-slate-500 mt-0.5">Flexible deployment</div>
              </div>
              <div>
                <div className="font-mono font-semibold text-slate-900">SOC-2 &amp; DPDP Ready</div>
                <div className="text-slate-500 mt-0.5">Compliance governance</div>
              </div>
              <div>
                <div className="font-mono font-semibold text-slate-900">&lt; 1 Day Pilot</div>
                <div className="text-slate-500 mt-0.5">Shadow-mode evaluation</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
