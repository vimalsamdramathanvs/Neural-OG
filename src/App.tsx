import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SCENARIOS } from './data/scenarios';
import { useMicTelemetry } from './hooks/useMicTelemetry';
import { AuditEntry, RiskSeverity, ScenarioId, UseCaseMode } from './types/fraudDefense';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SignalComparator } from './components/SignalComparator';
import { HeaderBar } from './components/HeaderBar';
import { ControlToolbar } from './components/ControlToolbar';
import { LeftTelemetryColumn } from './components/LeftTelemetryColumn';
import { CenterTimelineColumn } from './components/CenterTimelineColumn';
import { RightPolicyColumn } from './components/RightPolicyColumn';
import { ScamAwarenessSimulator } from './components/ScamAwarenessSimulator';
import { AuditDrawerModal } from './components/AuditDrawerModal';
import { DeploymentSecuritySection } from './components/DeploymentSecuritySection';
import { PilotBookingSection } from './components/PilotBookingSection';
import { FooterBar } from './components/FooterBar';

function makeTimestamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export default function App() {
  const [mode, setMode] = useState<UseCaseMode>('telecom');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('telecom_clone_attack');
  const [currentSec, setCurrentSec] = useState<number>(6);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [threshold, setThreshold] = useState<number>(72);
  const [latencyMs, setLatencyMs] = useState<number>(178);
  const [isAuditOpen, setIsAuditOpen] = useState<boolean>(false);
  const [executedActions, setExecutedActions] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [micHistory, setMicHistory] = useState<number[]>([14, 16, 15, 18]);

  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([
    {
      id: 'init-1',
      recordedAt: makeTimestamp(),
      mode: 'telecom',
      scenarioName: SCENARIOS.telecom_clone_attack.label,
      callTimeSec: 0,
      riskScore: 24,
      threshold: 72,
      latencyMs: 178,
      actionTaken: 'Stream Policy Armed',
      severity: 'safe',
      justification: 'Real-time acoustic & behavioral inspection engine initialized under DPDP safeguard profile.',
    },
  ]);

  const { micState, toggleMic, stopMic } = useMicTelemetry();
  const autoAlertedKeyRef = useRef<string | null>(null);

  const scenario = SCENARIOS[scenarioId];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Playback loop for simulated call scenarios
  useEffect(() => {
    if (!isPlaying || micState.isActive) return;

    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev >= scenario.durationSec) {
          setIsPlaying(false);
          return scenario.durationSec;
        }
        return prev + 1;
      });
      setLatencyMs(Math.round(174 + Math.random() * 14));
    }, 780);

    return () => window.clearInterval(timer);
  }, [isPlaying, micState.isActive, scenario.durationSec]);

  // Rolling risk history when Live Mic Test is active
  useEffect(() => {
    if (!micState.isActive) return;
    const id = window.setInterval(() => {
      setMicHistory((prev) => {
        const next = [...prev, micState.riskScore];
        return next.length > 61 ? next.slice(next.length - 61) : next;
      });
      setLatencyMs(Math.round(168 + Math.random() * 16));
    }, 450);
    return () => window.clearInterval(id);
  }, [micState.isActive, micState.riskScore]);

  const currentPoint = useMemo(() => {
    const idx = Math.min(currentSec, scenario.timeline.length - 1);
    return scenario.timeline[idx];
  }, [scenario.timeline, currentSec]);

  const activeRisk = micState.isActive ? micState.riskScore : currentPoint.riskScore;
  const activeSignals = micState.isActive ? micState.signals : currentPoint.signals;

  // Automatically record an audit trigger when a call breaches the user's sensitivity threshold
  useEffect(() => {
    if (micState.isActive) return;
    const key = `${scenarioId}-${threshold}`;
    if (activeRisk >= threshold && autoAlertedKeyRef.current !== key) {
      autoAlertedKeyRef.current = key;
      setAuditEntries((prev) => [
        {
          id: `auto-${Date.now()}`,
          recordedAt: makeTimestamp(),
          mode: scenario.mode,
          scenarioName: scenario.label,
          callTimeSec: currentSec,
          riskScore: activeRisk,
          threshold,
          latencyMs,
          actionTaken: 'Automated Policy Gate Breached',
          severity: 'critical',
          justification:
            scenario.handoffSecond !== null && currentSec >= scenario.handoffSecond
              ? 'Synthetic artifacts & mid-call speaker handoff exceeded threshold; step-up verification armed.'
              : 'Synthetic spectral artifact score exceeded policy threshold; hold recommendation triggered.',
        },
        ...prev,
      ]);
    }
  }, [activeRisk, threshold, micState.isActive, scenarioId, scenario, currentSec, latencyMs]);

  const handleModeChange = (nextMode: UseCaseMode) => {
    setMode(nextMode);
    if (micState.isActive) stopMic();

    if (SCENARIOS[scenarioId].mode !== nextMode) {
      const targetScenario: ScenarioId =
        nextMode === 'telecom' ? 'telecom_clone_attack' : 'banking_two_stage_scam';
      setScenarioId(targetScenario);
      setCurrentSec(0);
      setIsPlaying(true);
      setExecutedActions([]);
      autoAlertedKeyRef.current = null;
    }
  };

  const handleSelectScenario = (nextId: ScenarioId) => {
    if (micState.isActive) stopMic();
    const target = SCENARIOS[nextId];
    setScenarioId(nextId);
    setMode(target.mode);
    setCurrentSec(0);
    setIsPlaying(true);
    setExecutedActions([]);
    autoAlertedKeyRef.current = null;
  };

  const handleTogglePlay = () => {
    if (currentSec >= scenario.durationSec) {
      setCurrentSec(0);
      setIsPlaying(true);
      autoAlertedKeyRef.current = null;
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReset = () => {
    setCurrentSec(0);
    setIsPlaying(false);
    setExecutedActions([]);
    autoAlertedKeyRef.current = null;
  };

  const handleSeekSecond = (sec: number) => {
    setCurrentSec(Math.min(scenario.durationSec, Math.max(0, sec)));
  };

  const handleToggleMic = () => {
    if (!micState.isActive) {
      setIsPlaying(false);
      setMicHistory([14]);
    }
    toggleMic();
  };

  const handleExecuteAction = (
    actionTitle: string,
    justification: string,
    severity: RiskSeverity
  ) => {
    setExecutedActions((prev) => (prev.includes(actionTitle) ? prev : [...prev, actionTitle]));
    const newEntry: AuditEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recordedAt: makeTimestamp(),
      mode,
      scenarioName: micState.isActive ? 'Live Microphone Test' : scenario.label,
      callTimeSec: micState.isActive ? micHistory.length : currentSec,
      riskScore: activeRisk,
      threshold,
      latencyMs,
      actionTaken: actionTitle,
      severity,
      justification,
    };
    setAuditEntries((prev) => [newEntry, ...prev]);
    showToast(`Action logged: ${actionTitle}`);
  };

  const handleRoleplayAuditLog = (
    roleplayMode: UseCaseMode,
    scenarioName: string,
    actionTaken: string,
    justification: string,
    severity: RiskSeverity
  ) => {
    const newEntry: AuditEntry = {
      id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recordedAt: makeTimestamp(),
      mode: roleplayMode,
      scenarioName,
      callTimeSec: 0,
      riskScore: severity === 'safe' ? 16 : 82,
      threshold,
      latencyMs,
      actionTaken,
      severity,
      justification,
    };
    setAuditEntries((prev) => [newEntry, ...prev]);
    showToast(`Simulation outcome logged: ${actionTaken}`);
  };

  const handleAddManualNote = (note: string) => {
    const newEntry: AuditEntry = {
      id: `note-${Date.now()}`,
      recordedAt: makeTimestamp(),
      mode,
      scenarioName: micState.isActive ? 'Live Microphone Test' : scenario.label,
      callTimeSec: micState.isActive ? micHistory.length : currentSec,
      riskScore: activeRisk,
      threshold,
      latencyMs,
      actionTaken: 'Analyst Compliance Note',
      severity: activeRisk >= threshold ? 'critical' : activeRisk >= 40 ? 'caution' : 'safe',
      justification: note,
    };
    setAuditEntries((prev) => [newEntry, ...prev]);
    showToast('Analyst note appended to audit trail');
  };

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJSON = () => {
    const payload = JSON.stringify(
      {
        exportedAt: makeTimestamp(),
        console: 'NeuroCall AI — Call Fraud Defense Console',
        activeMode: mode,
        sensitivityThreshold: threshold,
        records: auditEntries,
      },
      null,
      2
    );
    triggerDownload(payload, `neurocall-audit-${Date.now()}.json`, 'application/json');
    showToast('Audit trail downloaded as JSON');
  };

  const handleDownloadCSV = () => {
    const headers = [
      'ID',
      'RecordedAt',
      'Mode',
      'Scenario',
      'CallSecond',
      'RiskScore',
      'Threshold',
      'LatencyMs',
      'Severity',
      'ActionTaken',
      'Justification',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = auditEntries.map((e) =>
      [
        e.id,
        e.recordedAt,
        e.mode,
        e.scenarioName,
        e.callTimeSec,
        e.riskScore,
        e.threshold,
        e.latencyMs,
        e.severity,
        e.actionTaken,
        e.justification,
      ]
        .map(escapeCsv)
        .join(',')
    );
    triggerDownload([headers.join(','), ...rows].join('\n'), `neurocall-audit-${Date.now()}.csv`, 'text/csv');
    showToast('Audit trail downloaded as CSV');
  };

  const handoffTriggered =
    !micState.isActive && scenario.handoffSecond !== null && currentSec >= scenario.handoffSecond;

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900 flex flex-col">
      {/* Top 3-Zone Enterprise Navigation Bar */}
      <Navbar onNavigate={scrollToSection} />

      {/* Enterprise Hero & Proof Strip */}
      <HeroSection
        onLaunchConsole={() => scrollToSection('live-console')}
        onLaunchRoleplay={() => scrollToSection('scam-awareness-sim')}
      />

      {/* Interactive ARCAS Human vs. Clone Acoustic Comparator */}
      <div id="signal-physics">
        <SignalComparator />
      </div>

      {/* Embedded Live Interactive Defense Console */}
      <section
        id="live-console"
        className="border-b border-slate-200 bg-white py-14"
        aria-label="Live Interactive Fraud Defense Console"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 mb-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-cyan-800 mb-1.5">
                Interactive Product Demo
              </p>
              <h2
                className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Live Voice-Clone &amp; Call Fraud Defense Console
              </h2>
            </div>
            <p className="max-w-md text-xs text-slate-600 leading-relaxed">
              Switch modes, run scripted attacks, test your own microphone in real time, tune the threshold gate, and compute single-call ROI below.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-[1600px] sm:px-6">
          <div className="overflow-hidden sm:rounded-2xl border-y sm:border border-slate-200 bg-slate-50 shadow-sm">
            <HeaderBar
              mode={mode}
              onModeChange={handleModeChange}
              latencyMs={latencyMs}
              isStreaming={isPlaying || micState.isActive}
              auditCount={auditEntries.length}
              onOpenAudit={() => setIsAuditOpen(true)}
            />

            <ControlToolbar
              selectedScenarioId={scenarioId}
              onSelectScenario={handleSelectScenario}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onReset={handleReset}
              currentSec={currentSec}
              durationSec={scenario.durationSec}
              isMicActive={micState.isActive}
              isMicConnecting={micState.isConnecting}
              micError={micState.error}
              onToggleMic={handleToggleMic}
              threshold={threshold}
              onThresholdChange={setThreshold}
            />

            <div className="p-4 sm:p-5 bg-slate-50/70">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
                {/* Left Column: Live Call Telemetry & Audio Forensics */}
                <div className="lg:col-span-4">
                  <LeftTelemetryColumn
                    scenario={scenario}
                    currentSec={currentSec}
                    isPlaying={isPlaying}
                    onSeekSecond={handleSeekSecond}
                    micState={micState}
                    currentSignals={activeSignals}
                    currentRisk={activeRisk}
                    threshold={threshold}
                  />
                </div>

                {/* Center Column: Rolling Risk Chart & Live Annotated Transcript */}
                <div className="lg:col-span-5">
                  <CenterTimelineColumn
                    scenario={scenario}
                    currentSec={currentSec}
                    onSeekSecond={handleSeekSecond}
                    threshold={threshold}
                    micState={micState}
                    micHistory={micHistory}
                  />
                </div>

                {/* Right Column: Policy Engine, Financial Exposure & Step-Up Actions */}
                <div className="lg:col-span-3">
                  <RightPolicyColumn
                    mode={mode}
                    riskScore={activeRisk}
                    threshold={threshold}
                    latencyMs={latencyMs}
                    currentSec={currentSec}
                    handoffTriggered={handoffTriggered}
                    onExecuteAction={handleExecuteAction}
                    onExportReport={handleDownloadJSON}
                    executedActions={executedActions}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Gemini AI Voice-Scam Awareness Call Simulation */}
      <ScamAwarenessSimulator onLogOutcomeToAudit={handleRoleplayAuditLog} />

      {/* Deployment, Privacy & Integration Section */}
      <DeploymentSecuritySection />

      {/* Shadow-Mode Pilot Booking Form */}
      <PilotBookingSection activeMode={mode} />

      {/* Quiet Enterprise Footer */}
      <FooterBar onNavigate={scrollToSection} />

      {/* Active Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-40 flex items-center gap-2 rounded-lg border border-cyan-700/30 bg-white px-4 py-2.5 text-xs font-medium text-slate-900 shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-cyan-700 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <AuditDrawerModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        entries={auditEntries}
        onAddManualNote={handleAddManualNote}
        onDownloadJSON={handleDownloadJSON}
        onDownloadCSV={handleDownloadCSV}
        currentMode={mode}
      />
    </div>
  );
}
