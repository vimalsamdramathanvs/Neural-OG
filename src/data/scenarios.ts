import {
  ScenarioDefinition,
  ScenarioId,
  SignalBreakdown,
  TimelinePoint,
} from '../types/fraudDefense';

interface CurveWaypoint {
  sec: number;
  risk: number;
  synth: number;
  prosody: number;
  timbre: number;
  urgency: number;
  amp: number;
  event?: {
    label: string;
    severity: 'safe' | 'caution' | 'critical';
    detail: string;
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildTimeline(waypoints: CurveWaypoint[], seed: number): TimelinePoint[] {
  const points: TimelinePoint[] = [];
  for (let s = 0; s <= 60; s++) {
    let prev = waypoints[0];
    let next = waypoints[waypoints.length - 1];
    for (let i = 0; i < waypoints.length - 1; i++) {
      if (s >= waypoints[i].sec && s <= waypoints[i + 1].sec) {
        prev = waypoints[i];
        next = waypoints[i + 1];
        break;
      }
    }
    const span = Math.max(1, next.sec - prev.sec);
    const t = Math.min(1, Math.max(0, (s - prev.sec) / span));
    // Smoothstep easing for organic telemetry movement
    const smoothT = t * t * (3 - 2 * t);
    const microRipple = Math.sin(s * 1.45 + seed) * 1.6 + Math.cos(s * 0.7 + seed) * 0.9;

    const clamp = (v: number) => Math.round(Math.min(99, Math.max(2, v)));

    const signals: SignalBreakdown = {
      syntheticArtifacts: clamp(lerp(prev.synth, next.synth, smoothT) + microRipple * 0.6),
      prosodyNaturalness: clamp(lerp(prev.prosody, next.prosody, smoothT) - microRipple * 0.4),
      speakerTimbreContinuity: clamp(lerp(prev.timbre, next.timbre, smoothT) + microRipple * 0.3),
      urgencyPressure: clamp(lerp(prev.urgency, next.urgency, smoothT) + microRipple * 0.4),
    };

    const exactWaypoint = waypoints.find((w) => w.sec === s);
    const riskScore = clamp(lerp(prev.risk, next.risk, smoothT) + (exactWaypoint ? 0 : microRipple * 0.7));

    points.push({
      second: s,
      riskScore,
      signals,
      waveformAmp: Number(
        Math.min(0.98, Math.max(0.14, lerp(prev.amp, next.amp, smoothT) + Math.sin(s * 2.1 + seed) * 0.12)).toFixed(2)
      ),
      spectralFlatness: Number(Math.min(0.95, Math.max(0.08, signals.syntheticArtifacts / 105)).toFixed(2)),
      eventMarker: exactWaypoint?.event,
    });
  }
  return points;
}

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  telecom_legit: {
    id: 'telecom_legit',
    mode: 'telecom',
    label: '[Telecom] Legitimate Customer eSIM Request',
    shortTag: 'Verified Subscriber · Low Risk',
    callerId: '+91 98204-71832 · Mumbai HLR',
    claimedPersona: 'Customer: Aarav Mehta — Postpaid eSIM Upgrade',
    codecInfo: 'AMR-WB 12.65 kbps · VoLTE HD',
    channelQuality: 'MOS 4.4 · Clean Carrier Path',
    regionLabel: 'India Telecom Circle (MH/MUM)',
    durationSec: 60,
    spikeSecond: null,
    handoffSecond: null,
    flaggedWindows: [],
    timeline: buildTimeline(
      [
        { sec: 0, risk: 12, synth: 8, prosody: 93, timbre: 97, urgency: 10, amp: 0.42 },
        {
          sec: 14,
          risk: 15,
          synth: 10,
          prosody: 91,
          timbre: 96,
          urgency: 14,
          amp: 0.54,
          event: {
            label: 'KYC OTP Matched',
            severity: 'safe',
            detail: 'Registered device fingerprint and voiceprint aligned.',
          },
        },
        { sec: 30, risk: 18, synth: 12, prosody: 90, timbre: 95, urgency: 15, amp: 0.49 },
        {
          sec: 46,
          risk: 14,
          synth: 9,
          prosody: 94,
          timbre: 97,
          urgency: 11,
          amp: 0.46,
          event: {
            label: 'Out-of-Band Confirmed',
            severity: 'safe',
            detail: 'Subscriber completed registered SMS/App confirmation.',
          },
        },
        { sec: 60, risk: 12, synth: 8, prosody: 95, timbre: 98, urgency: 9, amp: 0.38 },
      ],
      1.1
    ),
    transcript: [
      {
        id: 'tl-1',
        timestampSec: 2,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'Thank you for calling Priority Care. How can I assist with your postpaid connection today?',
        riskAtTime: 12,
        badges: [],
        severity: 'safe',
        signals: { syntheticArtifacts: 8, prosodyNaturalness: 94, speakerTimbreContinuity: 97, urgencyPressure: 8 },
      },
      {
        id: 'tl-2',
        timestampSec: 8,
        speakerLabel: 'Aarav Mehta (Caller)',
        speakerRole: 'caller',
        text: 'Hi, I just upgraded to a new handset and would like to migrate my physical SIM to an eSIM profile.',
        riskAtTime: 14,
        badges: ['NATURAL PROSODY'],
        severity: 'safe',
        signals: { syntheticArtifacts: 9, prosodyNaturalness: 92, speakerTimbreContinuity: 96, urgencyPressure: 12 },
      },
      {
        id: 'tl-3',
        timestampSec: 16,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'Certainly, Mr. Mehta. I have sent a registered-app approval prompt and OTP to your active SIM.',
        riskAtTime: 15,
        badges: ['CALLBACK COMPLIANT'],
        severity: 'safe',
        signals: { syntheticArtifacts: 10, prosodyNaturalness: 91, speakerTimbreContinuity: 96, urgencyPressure: 14 },
      },
      {
        id: 'tl-4',
        timestampSec: 25,
        speakerLabel: 'Aarav Mehta (Caller)',
        speakerRole: 'caller',
        text: 'Sure, take your time. I just approved the prompt in the carrier app and the OTP is 482910.',
        riskAtTime: 17,
        badges: ['LOW URGENCY', 'VOICEPRINT MATCH'],
        severity: 'safe',
        signals: { syntheticArtifacts: 11, prosodyNaturalness: 91, speakerTimbreContinuity: 96, urgencyPressure: 14 },
      },
      {
        id: 'tl-5',
        timestampSec: 38,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'Thank you. Your eSIM QR activation is queued with the standard 24-hour SMS safeguard active.',
        riskAtTime: 15,
        badges: ['DPDP SAFEGUARD LOGGED'],
        severity: 'safe',
        signals: { syntheticArtifacts: 9, prosodyNaturalness: 93, speakerTimbreContinuity: 97, urgencyPressure: 11 },
      },
      {
        id: 'tl-6',
        timestampSec: 50,
        speakerLabel: 'Aarav Mehta (Caller)',
        speakerRole: 'caller',
        text: 'Sounds great, appreciate the security check. Have a good afternoon.',
        riskAtTime: 13,
        badges: ['VERIFIED SESSION'],
        severity: 'safe',
        signals: { syntheticArtifacts: 8, prosodyNaturalness: 95, speakerTimbreContinuity: 98, urgencyPressure: 9 },
      },
    ],
  },

  telecom_clone_attack: {
    id: 'telecom_clone_attack',
    mode: 'telecom',
    label: '[Telecom] Cloned Voice eSIM Swap Attack',
    shortTag: 'Synthetic Voice · Critical Alert',
    callerId: '+91 98112-40915 · SIP Spoofed CLI',
    claimedPersona: 'Customer: Rajesh Sharma — Urgent eSIM Replacement',
    codecInfo: 'G.711 -> VoIP Transcode · 8 kHz',
    channelQuality: 'MOS 3.2 · High Jitter / Phase Drift',
    regionLabel: 'Delhi NCR Roaming Gateway',
    durationSec: 60,
    spikeSecond: 18,
    handoffSecond: null,
    flaggedWindows: [
      { startSec: 12, endSec: 17, severity: 'caution', reason: 'Elevated urgency pretext & prosody smoothing' },
      { startSec: 18, endSec: 56, severity: 'critical', reason: 'Neural vocoder harmonic artifacts + callback bypass' },
    ],
    timeline: buildTimeline(
      [
        { sec: 0, risk: 24, synth: 18, prosody: 78, timbre: 88, urgency: 25, amp: 0.44 },
        {
          sec: 10,
          risk: 52,
          synth: 46,
          prosody: 62,
          timbre: 80,
          urgency: 68,
          amp: 0.63,
          event: {
            label: 'Urgency Pretext',
            severity: 'caution',
            detail: 'Caller claims imminent international boarding to rush verification.',
          },
        },
        {
          sec: 18,
          risk: 89,
          synth: 88,
          prosody: 29,
          timbre: 64,
          urgency: 92,
          amp: 0.88,
          event: {
            label: 'Synthetic Clone Spike (89%)',
            severity: 'critical',
            detail: 'Phase discontinuity in 3.2–4.0 kHz band indicates real-time voice cloning.',
          },
        },
        {
          sec: 32,
          risk: 91,
          synth: 91,
          prosody: 24,
          timbre: 58,
          urgency: 95,
          amp: 0.84,
          event: {
            label: 'Callback Bypass Attempt',
            severity: 'critical',
            detail: 'Caller actively discourages registered-number OTP callback.',
          },
        },
        { sec: 48, risk: 87, synth: 86, prosody: 27, timbre: 61, urgency: 89, amp: 0.72 },
        { sec: 60, risk: 84, synth: 83, prosody: 31, timbre: 63, urgency: 85, amp: 0.56 },
      ],
      2.7
    ),
    transcript: [
      {
        id: 'tc-1',
        timestampSec: 3,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'Welcome to Priority SIM Desk. Please confirm your full name and reason for calling.',
        riskAtTime: 26,
        badges: [],
        severity: 'safe',
        signals: { syntheticArtifacts: 19, prosodyNaturalness: 76, speakerTimbreContinuity: 88, urgencyPressure: 24 },
      },
      {
        id: 'tc-2',
        timestampSec: 10,
        speakerLabel: 'Rajesh Sharma (Claimed)',
        speakerRole: 'caller',
        text: 'This is Rajesh Sharma. My phone was stolen in a cab at Terminal 3 and I board my flight to Dubai in 20 minutes—I need an immediate eSIM swap.',
        riskAtTime: 52,
        badges: ['URGENCY DETECTED', 'HIGH-STRESS PRETEXT'],
        severity: 'caution',
        signals: { syntheticArtifacts: 46, prosodyNaturalness: 62, speakerTimbreContinuity: 80, urgencyPressure: 68 },
      },
      {
        id: 'tc-3',
        timestampSec: 18,
        speakerLabel: 'Rajesh Sharma (Claimed)',
        speakerRole: 'caller',
        text: 'Do not send an OTP or call my alternate number—my assistant is asleep and I only have Wi-Fi calling on this tablet. Override the biometric check right now.',
        riskAtTime: 89,
        badges: ['SYNTHETIC ARTIFACT SPIKE', 'BYPASS ATTEMPT: DISCOURAGING CALLBACK'],
        severity: 'critical',
        signals: { syntheticArtifacts: 88, prosodyNaturalness: 29, speakerTimbreContinuity: 64, urgencyPressure: 92 },
      },
      {
        id: 'tc-4',
        timestampSec: 27,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'Sir, our security policy requires an out-of-band callback or in-store Video KYC before issuing an eSIM to a new EID.',
        riskAtTime: 90,
        badges: ['POLICY STEP-UP TRIGGERED'],
        severity: 'critical',
        signals: { syntheticArtifacts: 90, prosodyNaturalness: 26, speakerTimbreContinuity: 60, urgencyPressure: 93 },
      },
      {
        id: 'tc-5',
        timestampSec: 36,
        speakerLabel: 'Rajesh Sharma (Claimed)',
        speakerRole: 'caller',
        text: 'I am a corporate Platinum subscriber! If I miss my banking OTP in Dubai, I will escalate to your VP. Just push the QR to my new email.',
        riskAtTime: 91,
        badges: ['COERCIVE ESCALATION', 'VOCODER FRAME ANOMALY'],
        severity: 'critical',
        signals: { syntheticArtifacts: 91, prosodyNaturalness: 24, speakerTimbreContinuity: 58, urgencyPressure: 95 },
      },
      {
        id: 'tc-6',
        timestampSec: 49,
        speakerLabel: 'Telecom Desk (Agent)',
        speakerRole: 'agent',
        text: 'I have placed a mandatory 24-hour protective swap hold on this MSISDN and initiated an out-of-band check under DPDP safeguard protocols.',
        riskAtTime: 86,
        badges: ['24H HOLD ENFORCED'],
        severity: 'critical',
        signals: { syntheticArtifacts: 85, prosodyNaturalness: 29, speakerTimbreContinuity: 62, urgencyPressure: 87 },
      },
    ],
  },

  banking_two_stage_scam: {
    id: 'banking_two_stage_scam',
    mode: 'banking',
    label: '[Banking] Two-Stage CEO + Outside Counsel Wire Scam',
    shortTag: 'Multi-Speaker Handoff · Critical',
    callerId: '+1 (212) 555-0194 -> Bridge #44',
    claimedPersona: 'Stage 1: CEO -> Stage 2: Outside M&A Counsel',
    codecInfo: 'OPUS WebRTC -> SIP PSTN · 16 kHz',
    channelQuality: 'MOS 3.5 · Spectral Splicing Detected',
    regionLabel: 'Institutional Treasury Desk (NY)',
    durationSec: 60,
    spikeSecond: 24,
    handoffSecond: 24,
    flaggedWindows: [
      { startSec: 12, endSec: 23, severity: 'caution', reason: 'Stage 1 executive confidentiality framing' },
      { startSec: 24, endSec: 58, severity: 'critical', reason: 'Stage 2 speaker handoff + synthetic voice + callback block' },
    ],
    timeline: buildTimeline(
      [
        { sec: 0, risk: 22, synth: 18, prosody: 79, timbre: 92, urgency: 28, amp: 0.46 },
        {
          sec: 12,
          risk: 42,
          synth: 36,
          prosody: 66,
          timbre: 86,
          urgency: 58,
          amp: 0.58,
          event: {
            label: 'Stage 1 Caution (42%)',
            severity: 'caution',
            detail: 'Claimed CEO enforces strict NDA secrecy over unverified bridge.',
          },
        },
        {
          sec: 24,
          risk: 94,
          synth: 89,
          prosody: 22,
          timbre: 19,
          urgency: 96,
          amp: 0.94,
          event: {
            label: 'Speaker Handoff: CEO -> Counsel (94%)',
            severity: 'critical',
            detail: 'Abrupt vocal tract shift & neural clone artifacts as Stage 2 Counsel takes over.',
          },
        },
        {
          sec: 38,
          risk: 95,
          synth: 92,
          prosody: 20,
          timbre: 17,
          urgency: 97,
          amp: 0.87,
          event: {
            label: 'Wire Bypass & Secrecy Push',
            severity: 'critical',
            detail: 'Counsel demands urgent escrow/crypto wire & discourages internal verification.',
          },
        },
        { sec: 50, risk: 91, synth: 88, prosody: 24, timbre: 21, urgency: 93, amp: 0.75 },
        { sec: 60, risk: 89, synth: 86, prosody: 26, timbre: 22, urgency: 90, amp: 0.61 },
      ],
      4.3
    ),
    transcript: [
      {
        id: 'bk-1',
        timestampSec: 3,
        speakerLabel: 'Stage 1: CEO (Claimed)',
        speakerRole: 'caller',
        text: 'Hi Marcus, I am stepping into a closed board session—we are executing a confidential cross-border acquisition today.',
        riskAtTime: 28,
        badges: ['EXECUTIVE PERSONA'],
        severity: 'safe',
        signals: { syntheticArtifacts: 22, prosodyNaturalness: 75, speakerTimbreContinuity: 90, urgencyPressure: 34 },
      },
      {
        id: 'bk-2',
        timestampSec: 12,
        speakerLabel: 'Stage 1: CEO (Claimed)',
        speakerRole: 'caller',
        text: 'Keep this strictly off internal Slack and email until the SEC filing closes. I am patching in our outside M&A partner to give you the wire routing.',
        riskAtTime: 42,
        badges: ['SECRECY FRAMING', 'STAGE 1 CAUTION'],
        severity: 'caution',
        signals: { syntheticArtifacts: 36, prosodyNaturalness: 66, speakerTimbreContinuity: 86, urgencyPressure: 58 },
      },
      {
        id: 'bk-3',
        timestampSec: 24,
        speakerLabel: 'Stage 2: Outside M&A Counsel',
        speakerRole: 'stage2_caller',
        text: 'Marcus, Julian Vance from Vance & Sterling LLP. The seller requires a $5.14M earnest settlement within 30 minutes via our Hong Kong escrow and USDC liquidity rail.',
        riskAtTime: 94,
        badges: ['SPEAKER HANDOFF: CEO -> COUNSEL', 'TIMBRE DROP 19%', 'URGENCY DETECTED'],
        severity: 'critical',
        signals: { syntheticArtifacts: 89, prosodyNaturalness: 22, speakerTimbreContinuity: 19, urgencyPressure: 96 },
      },
      {
        id: 'bk-4',
        timestampSec: 35,
        speakerLabel: 'Stage 2: Outside M&A Counsel',
        speakerRole: 'stage2_caller',
        text: 'Do not run a standard CFO callback—the CEO already authorized me on this bridge and any internal ping risks leaking the merger.',
        riskAtTime: 95,
        badges: ['BYPASS ATTEMPT: DISCOURAGING CALLBACK', 'SYNTHETIC SPECTRAL SPIKE'],
        severity: 'critical',
        signals: { syntheticArtifacts: 92, prosodyNaturalness: 20, speakerTimbreContinuity: 17, urgencyPressure: 97 },
      },
      {
        id: 'bk-5',
        timestampSec: 46,
        speakerLabel: 'Treasury Analyst (Agent)',
        speakerRole: 'agent',
        text: 'Understood. NeuroCall policy requires dual-executive out-of-band verification before any unscheduled international wire can be released.',
        riskAtTime: 92,
        badges: ['DUAL-EXEC STEP-UP ARMED'],
        severity: 'critical',
        signals: { syntheticArtifacts: 89, prosodyNaturalness: 23, speakerTimbreContinuity: 20, urgencyPressure: 94 },
      },
      {
        id: 'bk-6',
        timestampSec: 55,
        speakerLabel: 'Stage 2: Outside M&A Counsel',
        speakerRole: 'stage2_caller',
        text: 'You are jeopardizing a billion-dollar deal if you freeze this release—',
        riskAtTime: 90,
        badges: ['COERCION DETECTED', 'WIRE FROZEN'],
        severity: 'critical',
        signals: { syntheticArtifacts: 87, prosodyNaturalness: 25, speakerTimbreContinuity: 21, urgencyPressure: 92 },
      },
    ],
  },

  banking_normal_vendor: {
    id: 'banking_normal_vendor',
    mode: 'banking',
    label: '[Banking] Normal Treasury Vendor Payment',
    shortTag: 'Verified Executive · Low Risk',
    callerId: '+1 (415) 555-0148 · Internal SIP',
    claimedPersona: 'VP Finance: Elena Rostova — Q4 Vendor Settlement',
    codecInfo: 'G.722 Wideband · Internal TLS/SRTP',
    channelQuality: 'MOS 4.5 · Verified Corporate Trunk',
    regionLabel: 'Treasury Operations (SF)',
    durationSec: 60,
    spikeSecond: null,
    handoffSecond: null,
    flaggedWindows: [],
    timeline: buildTimeline(
      [
        { sec: 0, risk: 14, synth: 9, prosody: 92, timbre: 96, urgency: 12, amp: 0.41 },
        {
          sec: 16,
          risk: 15,
          synth: 10,
          prosody: 93,
          timbre: 96,
          urgency: 14,
          amp: 0.52,
          event: {
            label: 'Single-Speaker Verified',
            severity: 'safe',
            detail: 'Consistent vocal tract resonance with registered executive baseline.',
          },
        },
        { sec: 34, risk: 16, synth: 11, prosody: 91, timbre: 95, urgency: 15, amp: 0.48 },
        {
          sec: 48,
          risk: 14,
          synth: 9,
          prosody: 94,
          timbre: 97,
          urgency: 10,
          amp: 0.44,
          event: {
            label: 'Dual-Control Confirmed',
            severity: 'safe',
            detail: 'ERP voucher #INV-9921 & callback token matched.',
          },
        },
        { sec: 60, risk: 13, synth: 8, prosody: 95, timbre: 97, urgency: 9, amp: 0.36 },
      ],
      5.9
    ),
    transcript: [
      {
        id: 'bn-1',
        timestampSec: 3,
        speakerLabel: 'Elena Rostova (VP Finance)',
        speakerRole: 'caller',
        text: 'Hey Marcus, following up on the scheduled Q4 cloud infrastructure vendor batch in NetSuite.',
        riskAtTime: 14,
        badges: ['INTERNAL TRUNK'],
        severity: 'safe',
        signals: { syntheticArtifacts: 9, prosodyNaturalness: 92, speakerTimbreContinuity: 96, urgencyPressure: 12 },
      },
      {
        id: 'bn-2',
        timestampSec: 15,
        speakerLabel: 'Treasury Analyst (Agent)',
        speakerRole: 'agent',
        text: 'Hi Elena, I see batch #INV-9921 queued for $420,000. Standard ACH window closes at 4 PM.',
        riskAtTime: 15,
        badges: ['TIMBRE CONTINUITY 96%'],
        severity: 'safe',
        signals: { syntheticArtifacts: 10, prosodyNaturalness: 93, speakerTimbreContinuity: 96, urgencyPressure: 14 },
      },
      {
        id: 'bn-3',
        timestampSec: 28,
        speakerLabel: 'Elena Rostova (VP Finance)',
        speakerRole: 'caller',
        text: 'Yes, please go through our normal dual-signoff and ping David on his registered direct line before releasing.',
        riskAtTime: 16,
        badges: ['CALLBACK ENCOURAGED', 'NO BYPASS'],
        severity: 'safe',
        signals: { syntheticArtifacts: 11, prosodyNaturalness: 91, speakerTimbreContinuity: 95, urgencyPressure: 14 },
      },
      {
        id: 'bn-4',
        timestampSec: 44,
        speakerLabel: 'Treasury Analyst (Agent)',
        speakerRole: 'agent',
        text: 'Confirmed—David approved the out-of-band verification token. Releasing the scheduled settlement now.',
        riskAtTime: 14,
        badges: ['DUAL-CONTROL VERIFIED'],
        severity: 'safe',
        signals: { syntheticArtifacts: 9, prosodyNaturalness: 94, speakerTimbreContinuity: 97, urgencyPressure: 10 },
      },
    ],
  },
};

export const SCENARIO_LIST: ScenarioDefinition[] = [
  SCENARIOS.telecom_legit,
  SCENARIOS.telecom_clone_attack,
  SCENARIOS.banking_two_stage_scam,
  SCENARIOS.banking_normal_vendor,
];
