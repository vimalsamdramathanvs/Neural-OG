export type UseCaseMode = 'telecom' | 'banking';

export type ScenarioId =
  | 'telecom_legit'
  | 'telecom_clone_attack'
  | 'banking_two_stage_scam'
  | 'banking_normal_vendor';

export type RiskSeverity = 'safe' | 'caution' | 'critical';

export interface SignalBreakdown {
  syntheticArtifacts: number; // 0-100 (higher = more synthetic artifacts detected)
  prosodyNaturalness: number; // 0-100 (higher = more natural human prosody)
  speakerTimbreContinuity: number; // 0-100 (higher = consistent single speaker; sharp drop = handoff/clone switch)
  urgencyPressure: number; // 0-100 (higher = stronger social engineering urgency)
}

export interface TranscriptTurn {
  id: string;
  timestampSec: number;
  speakerLabel: string;
  speakerRole: 'caller' | 'agent' | 'stage2_caller';
  text: string;
  riskAtTime: number;
  badges: string[];
  severity: RiskSeverity;
  signals: SignalBreakdown;
}

export interface TimelinePoint {
  second: number;
  riskScore: number;
  signals: SignalBreakdown;
  waveformAmp: number; // 0.1 - 1.0
  spectralFlatness: number; // 0.0 - 1.0
  eventMarker?: {
    label: string;
    severity: RiskSeverity;
    detail: string;
  };
}

export interface ScenarioDefinition {
  id: ScenarioId;
  mode: UseCaseMode;
  label: string;
  shortTag: string;
  callerId: string;
  claimedPersona: string;
  codecInfo: string;
  channelQuality: string;
  regionLabel: string;
  durationSec: number;
  spikeSecond: number | null;
  handoffSecond: number | null;
  flaggedWindows: Array<{
    startSec: number;
    endSec: number;
    severity: 'caution' | 'critical';
    reason: string;
  }>;
  timeline: TimelinePoint[];
  transcript: TranscriptTurn[];
}

export interface AuditEntry {
  id: string;
  recordedAt: string;
  mode: UseCaseMode;
  scenarioName: string;
  callTimeSec: number;
  riskScore: number;
  threshold: number;
  latencyMs: number;
  actionTaken: string;
  severity: RiskSeverity;
  justification: string;
}

export interface LiveMicSnapshot {
  isActive: boolean;
  isConnecting: boolean;
  error: string | null;
  frequencyBands: number[]; // 32 normalized bands 0..1
  waveformSamples: number[]; // 64 normalized samples -1..1
  rmsLevel: number;
  riskScore: number;
  signals: SignalBreakdown;
}

export type ManipulationTactic =
  | 'urgency'
  | 'authority'
  | 'familiarity'
  | 'secrecy'
  | 'bypass_verification';

export type SimulationOutcome =
  | 'continue'
  | 'paused_before_action'
  | 'verified_independently';

export type SuggestedReplyIntent = 'challenge' | 'comply' | 'verify' | 'question';

export interface SuggestedReply {
  id: string;
  label: string;
  intent: SuggestedReplyIntent;
}

export type RoleplayScenarioKey =
  | 'telecom_esim_hold'
  | 'banking_wire_counsel'
  | 'treasury_limit_override';

export interface RoleplayTurnResponse {
  callerLine: string;
  speechStyle: string;
  tacticsUsedInTurn: ManipulationTactic[];
  outcome: SimulationOutcome;
  suggestedReplies: SuggestedReply[];
  latencyMs?: number;
}

export interface RoleplayDialogueMessage {
  id: string;
  speaker: 'caller' | 'visitor';
  text: string;
  turnNumber: number;
  speechStyle?: string;
  tactics?: ManipulationTactic[];
}
