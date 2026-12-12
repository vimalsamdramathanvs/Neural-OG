# Neural Defend (`Neural-OG`)

Real-time AI voice deepfake detection for financial institutions—built to flag synthetic, cloned, and spoofed caller audio before high-risk verification or transaction approvals go through.

Built by **Team 17 — CODE TRIGGERS (`UQDBCY`)** during the **upStart Labs** weekend hackathon in Tumkur (December 11–13, 2026).

---

## Problem

Voice-based authentication and phone-channel support remain high-value targets for social engineering and account takeover. As real-time voice cloning becomes cheap and low-latency, legacy call verification flows struggle to distinguish live human speech from synthetic audio across regional accents and telephony codecs.

## What Neural Defend Does

- **Real-time audio screening:** Evaluates incoming voice streams for acoustic and spectral artifacts associated with AI voice synthesis and replay attacks.
- **Risk scoring for B2B finance workflows:** Surfaces confidence signals so contact-center agents or automated verification pipelines can escalate suspicious calls to step-up authentication.
- **Multi-market focus:** Designed around financial-sector deployment requirements across **India, Italy, the UK, the USA, and Hong Kong**.

## Repository Layout

> Update these paths to match the files currently pushed to `main`.

```text
Neural-OG/
├── src/              # Application source code / UI components
├── server/           # Audio ingestion & inference API (if separated)
├── tests/            # Unit and integration tests
├── package.json      # JS/TS dependencies and scripts
└── README.md