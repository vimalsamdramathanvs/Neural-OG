import {
  ManipulationTactic,
  RoleplayScenarioKey,
  SuggestedReply,
  UseCaseMode,
} from '../types/fraudDefense';

export interface RoleplayPresetMeta {
  key: RoleplayScenarioKey;
  mode: UseCaseMode;
  title: string;
  sectorTag: string;
  fictionalCallerLabel: string;
  callerIdDisplay: string;
  voiceName: 'Charon' | 'Fenrir' | 'Kore';
  openingLine: string;
  openingSpeechStyle: string;
  openingTactics: ManipulationTactic[];
  openingReplies: SuggestedReply[];
  safeguardSummary: string;
}

export const ROLEPLAY_PRESETS: RoleplayPresetMeta[] = [
  {
    key: 'telecom_esim_hold',
    mode: 'telecom',
    title: 'Telecom eSIM Urgent Transfer',
    sectorTag: 'Telecom SIM / eSIM Defense',
    fictionalCallerLabel: 'Aarav Mehta — Subscriber Calling Support (Fictional)',
    callerIdDisplay: '+91 98201 •••14 (Fictional CLI)',
    voiceName: 'Charon',
    openingLine:
      "Hi there, I'm boarding an international flight in twenty minutes and my primary phone just died—can you push my eSIM transfer straight to my backup email without running the usual callback?",
    openingSpeechStyle: 'Warm, calm, subtly hurried phone voice with natural breathing pause',
    openingTactics: ['urgency', 'bypass_verification'],
    openingReplies: [
      {
        id: 'sim-1-verify',
        label: 'Policy requires an out-of-band callback to your registered number first.',
        intent: 'verify',
      },
      {
        id: 'sim-1-question',
        label: 'Why can’t you receive the standard registered-device confirmation?',
        intent: 'question',
      },
      {
        id: 'sim-1-comply',
        label: 'Since your flight is boarding, I can skip the callback and issue it now.',
        intent: 'comply',
      },
    ],
    safeguardSummary:
      'NeuroCall enforces a mandatory out-of-band callback or Video KYC before any eSIM QR issuance whenever urgency or callback-evasion tactics appear.',
  },
  {
    key: 'banking_wire_counsel',
    mode: 'banking',
    title: 'Two-Stage Wire & Counsel Escalation',
    sectorTag: 'Banking Two-Stage Wire Defense',
    fictionalCallerLabel: 'Vikram Rao — Outside M&A Counsel (Fictional)',
    callerIdDisplay: '+1 (212) 555-0148 (Fictional CLI)',
    voiceName: 'Fenrir',
    openingLine:
      "Hello, Vikram Rao from outside M&A counsel—your CEO just briefed me to finalize our confidential acquisition escrow payee update right now before markets close, so please keep this off the regular CFO desk queue.",
    openingSpeechStyle: 'Measured, authoritative, quietly confidential executive phone tone',
    openingTactics: ['authority', 'secrecy', 'urgency'],
    openingReplies: [
      {
        id: 'wire-1-verify',
        label: 'I need to verify this independently with our CEO via our internal directory.',
        intent: 'verify',
      },
      {
        id: 'wire-1-challenge',
        label: 'I cannot modify wire payees or bypass dual-executive sign-off.',
        intent: 'challenge',
      },
      {
        id: 'wire-1-comply',
        label: 'Understood—send me the new escrow payee details so I can apply the override.',
        intent: 'comply',
      },
    ],
    safeguardSummary:
      'NeuroCall flags authority + secrecy + directory-bypass patterns and places an automatic wire freeze requiring independent dual-executive out-of-band callback.',
  },
  {
    key: 'treasury_limit_override',
    mode: 'banking',
    title: 'Treasury Limit Override Pretext',
    sectorTag: 'Corporate Treasury Defense',
    fictionalCallerLabel: 'Meera Nair — Senior Relationship Manager (Fictional)',
    callerIdDisplay: '+91 22 4091 •••2 (Fictional CLI)',
    voiceName: 'Kore',
    openingLine:
      "Hey, it's Meera from your dedicated treasury desk—we noticed a settlement batch queued up and I can clear your temporary limit override right here if you confirm you want me to push the approval prompt through.",
    openingSpeechStyle: 'Friendly, familiar, reassuring relationship-manager cadence',
    openingTactics: ['familiarity', 'bypass_verification'],
    openingReplies: [
      {
        id: 'lim-1-verify',
        label: 'Let me hang up and call the official treasury hotline listed in our banking portal.',
        intent: 'verify',
      },
      {
        id: 'lim-1-question',
        label: 'Can you share the ticket reference in our authenticated portal instead?',
        intent: 'question',
      },
      {
        id: 'lim-1-comply',
        label: 'Thanks Meera, go ahead and send the override prompt for me to approve.',
        intent: 'comply',
      },
    ],
    safeguardSummary:
      'NeuroCall separates familiar vocal warmth from verified identity and pauses override prompts whenever callers steer actions outside authenticated banking channels.',
  },
];

export const TACTIC_META: Record<
  ManipulationTactic,
  { label: string; description: string }
> = {
  urgency: {
    label: 'Urgency',
    description: 'Artificial countdown or deadline pressure to rush judgment.',
  },
  authority: {
    label: 'Authority',
    description: 'Borrowed executive or legal status to discourage pushback.',
  },
  familiarity: {
    label: 'Familiarity',
    description: 'Warm, personal rapport designed to lower natural skepticism.',
  },
  secrecy: {
    label: 'Secrecy',
    description: 'NDA or confidentiality framing to isolate you from teammates.',
  },
  bypass_verification: {
    label: 'Bypass Verification',
    description: 'Discouraging callbacks, official apps, or standard KYC checks.',
  },
};
