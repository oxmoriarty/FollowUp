# FollowUp — Prime Studio Experimentation App

FollowUp is a customer-facing photography booking web app built to run a genuine **Flagsmith Experimentation** A/B test comparing generic vs. enquiry-personalized follow-up messages.

---

## Experiment Design

- **Hypothesis:** Potential customers who receive a personalised follow-up (tailored message referencing their enquiry plus a matching portfolio sample based on their enquiry) will have a higher confirmed-booking conversion rate than those who receive a generic follow-up message.
- **Experiment Flag:** `followup_message_experiment` (50/50 split, 100% rollout)
  - `control` (reserved base key): Courteous generic follow-up message.
  - `personalised`: Courteous follow-up message referencing only the customer's stated session reason/note, paired with a matching Prime Studio portfolio sample photograph.
- **Primary Metric:** **Confirmed Booking Conversion Rate** (`booking_confirmed`, Occurrence, Up).
- **Diagnostic Event:** `booking_started` (tracked when entering slot selection; not used as the primary metric).
- **Identity & Exposure Integrity:**
  - Each enquiry receives an opaque, PII-free identifier (`enq_<uuid>`) persisted across page reloads.
  - Flagsmith (`@flagsmith/flagsmith` `12.6.0`) is initialised with `enableEvents: true`.
  - `getExperimentFlag('followup_message_experiment')` is evaluated **only** when the `/message` inbox screen renders, recording `$flag_exposure` at actual message display time.
  - `booking_confirmed` is sent and flushed (`flushEvents()`) **only** after booking persistence succeeds.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite (`@flagsmith/flagsmith` `>=12.4.0`)
- **Booking API:** Vercel Serverless Functions (`api/slots.ts`, `api/bookings.ts`) backed by Upstash Redis (`@upstash/redis`), with an in-memory fallback for local `vite dev`
- **Synthetic Simulator:** Node.js + TypeScript (`@flagsmith/nodejs` `>=9.1.0`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your keys:
   ```bash
   cp .env.example .env
   ```
   - `VITE_FLAGSMITH_ENVIRONMENT_KEY`: Public client-side environment key for the browser SDK.
   - `FLAGSMITH_ENVIRONMENT_KEY`: Environment key for the Node.js simulator (never prefixed with `VITE_`).
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Optional locally (falls back to in-memory store in `vite dev`); required on Vercel for persistent cross-device bookings.
3. **Run the app locally:**
   ```bash
   npm run dev
   ```
4. **Run checks:**
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Neutral Synthetic Traffic Simulator

The simulator (`scripts/simulate.ts`) exercises the real Flagsmith Experimentation pipeline using `@flagsmith/nodejs` (`9.5.0`) and a **neutral null-effect model**:
- Uses separate domain-seeded PRNG streams (`sha256-domain-mulberry32-v1`) for synthetic identities (`syn_<runId>_...`) and booking outcomes.
- Pre-generates all booking outcomes using **one shared baseline booking probability `p`** before querying Flagsmith for any variation assignment.
- Never inspects variation keys, Flagsmith responses, or interim results when generating outcomes.
- Persists `SYNTHETIC` bookings before sending `booking_confirmed`, then calls `await flagsmith.close()` to flush all buffered events.
- **Interpretation:** Any observed difference between arms under the neutral model arises from random sampling and does **not** establish real-world customer behaviour or causal uplift.

Run with an approved manifest:
```bash
npm run simulate -- --manifest scripts/manifests/run_2026_11_28.json
```

---

## Secret Handling

- Never commit `.env` files, Flagsmith management/organisation tokens, or Upstash credentials.
- `.env.example` contains placeholders only.
- `VITE_FLAGSMITH_ENVIRONMENT_KEY` is the public client-side SDK key documented by Flagsmith for browser use.

---

## Viewing Flagsmith Results

Open **Flagsmith Cloud** → Project **FollowUp** → Environment **Development** → **Experiments** → **FollowUp Personalised Messaging Experiment** to inspect exposures, conversion rate, lift, 95% credible interval, chance to beat control, and any SRM warnings.
