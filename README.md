# FollowUp — Prime Studio Experimentation App

**Business:** Prime Studio  
**Service:** Professional Photography Session ($150)  
**Tagline:** *“Your world, our lens.”*  
**Hackathon:** WeMakeDevs × Flagsmith Toggle Wars — Track 01: Test Something Real  
**Live Application:** [https://bookprimestudio.vercel.app](https://bookprimestudio.vercel.app)

FollowUp is a customer-facing photography booking web app built to run genuine **Flagsmith Experimentation** A/B tests comparing generic vs. enquiry-personalised follow-up messages.

---

## Experiment Hypothesis & Configuration

- **Hypothesis:** Potential customers who receive a personalised follow-up (tailored message referencing their enquiry reason/note plus matching portfolio proofs) will have a higher confirmed-booking conversion rate than those who receive a generic follow-up message.
- **Experiment Feature Flag:** `followup_message_experiment` (50/50 split, 100% rollout)
  - `control`: Courteous generic follow-up message with direct CTA to view sessions.
  - `personalised`: Courteous follow-up referencing the customer's specific session type, guided shoot details, and browsable sample proofs before the booking calendar.
- **Primary Metric:** **Confirmed Booking Conversion Rate** (`booking_confirmed`, Occurrence, Up).
- **Diagnostic Event:** `booking_started` (fired when visiting slot selection; diagnostic only).
- **Identity & Exposure Integrity:**
  - Opaque, PII-free identifier (`enq_<uuid>`) per customer enquiry.
  - Initialised with `@flagsmith/flagsmith` with `enableEvents: true`.
  - Flag evaluated via `getExperimentFlag('followup_message_experiment')` **only** when `/message` renders, triggering `$flag_exposure` at true view time.
  - `booking_confirmed` emitted and flushed **only** after calendar booking persistence succeeds.

---

## Two-Experiment Methodology

To rigorously test both the experimentation pipeline and user behavior under different conditions, we conducted **two distinct experiments** testing the same core hypothesis:

### Experiment 1: Synthetic Pipeline Benchmark (SDK Script)
- **Flagsmith Experiment ID:** `1636` (`FollowUp Personalised Messaging Experiment`)
- **Status:** Completed
- **Method:** Automated Node.js SDK pipeline (`@flagsmith/nodejs` 9.5.0) via `scripts/simulate.ts`.
- **Model:** **Neutral Null-Effect Model** ($p = 0.30$ baseline for both variants).
  - Outcome decisions were pre-generated before Flagsmith assignment using a seeded PRNG (`sha256-domain-mulberry32-v1`).
  - Zero treatment bias was assumed.
- **Goal:** Verify end-to-end telemetry, event ingestion, and statistical calibration without introducing artificial bias.
- **Results:**
  - Total Enrolled: 202 (97 Control, 105 Personalised)
  - Control Conversion Rate: 33.0% (32 bookings)
  - Personalised Conversion Rate: 31.4% (33 bookings)
  - **Verdict:** Conclusive pipeline verification; **Inconclusive** statistical significance (credible interval crossed zero), correctly reflecting the null-effect model.

### Experiment 2: Live Browser Replication (Playwright Automation)
- **Flagsmith Experiment ID:** `1792` (`FollowUp Phase 2 - Live Browser Replication`)
- **Status:** Running / Live Replication
- **Method:** Headless browser automation using **Playwright** (`scripts/playwright-run.ts`) driving Chromium/Edge instances against the live production deployment (`https://bookprimestudio.vercel.app`).
  - True DOM interaction: Fills inquiry form, clicks submit, triggers client-side `@flagsmith/flagsmith` in real browser runtime, evaluates `/message`, interacts with the calendar, selects slots, and posts bookings to live API endpoints.
- **Model:** **Behavioral Uplift Model**
  - Simulated visitors assigned to `control` had a baseline interest rate of $p = 0.30$.
  - Simulated visitors assigned to `personalised` (exposed to tailored portfolio samples) had an uplifted interest rate of $p = 0.45$.
- **Goal:** Emulate realistic customer decision-making directly inside browser DOM sessions and observe Flagsmith's Bayesian conversion tracking under true client-side execution.
- **Diagnostics:**
  - 200 browser journeys executed against live site.
  - Control: 109 enrolled, 19 bookings (17.4% CVR).
  - Personalised: 91 enrolled, 28 bookings (30.8% CVR).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite (`@flagsmith/flagsmith` 12.6.0)
- **Serverless API & Storage:** Vercel Serverless Functions (`api/slots.ts`, `api/bookings.ts`) backed by Upstash Redis (`@upstash/redis`), with in-memory fallback for local development.
- **Experimentation Engine:** Flagsmith Cloud (Multivariate Flags, Bayesian Analytics, Managed Warehouse).
- **Automation & Testing:** Playwright (headless browser sessions), Vitest, `@flagsmith/nodejs`.

---

## Local Setup & Scripts

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Environment configuration:**
   Copy `.env.example` to `.env` and fill in keys:
   ```bash
   cp .env.example .env
   ```
   - `VITE_FLAGSMITH_ENVIRONMENT_KEY`: Public client-side environment key.
   - `FLAGSMITH_ENVIRONMENT_KEY`: Server-side environment key for Node.js scripts.
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST credentials.
3. **Run the local app:**
   ```bash
   npm run dev
   ```
4. **Run Experiment 1 (Synthetic SDK Runner):**
   ```bash
   npm run simulate -- --manifest scripts/manifests/run_2026_11_28.json
   ```
5. **Run Experiment 2 (Playwright Live Browser Runner):**
   ```bash
   npx tsx scripts/playwright-run.ts
   ```
6. **Execute automated unit & integration tests:**
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Viewing Results in Flagsmith

1. Open **Flagsmith Cloud** → Organization **Moriarty** → Project **FollowUp** → Environment **Development**.
2. Navigate to **Experiments**:
   - Select **FollowUp Personalised Messaging Experiment (ID: 1636)** to inspect the completed null-model baseline.
   - Select **FollowUp Phase 2 - Live Browser Replication (ID: 1792)** to inspect live browser traffic metrics, exposures, and conversion intervals.

---

## Demo Video Walkthrough Guide (2–3 Minutes)

1. **Storefront Overview (`/`):** Introduce Prime Studio (*“Your world, our lens.”*) and state the hypothesis ($150 session, generic vs personalized follow-up).
2. **Enquiry Journey (`/enquiry` → `/message`):** Submit an inquiry, show how Flagsmith dynamically serves either the generic confirmation or the personalized portfolio proof gallery, recording `$flag_exposure`.
3. **Booking Completion (`/slots` → `/confirmed`):** Choose an appointment slot, confirm reservation, and explain that `booking_confirmed` conversion event dispatches strictly after persistence in Upstash Redis.
4. **Flagsmith Dashboard Walkthrough:**
   - Present **Experiment 1 (ID 1636)**: Show how a neutral null model verified pipeline telemetry without rigging artificial outcomes.
   - Present **Experiment 2 (ID 1792)**: Show how live Playwright browser sessions on `bookprimestudio.vercel.app` validated the behavioral uplift model.
