# Technical Architecture — Proposal to Validate

This is a proposed direction, not a final technology mandate. Antigravity must inspect the available workspace, explain the stack choice and verify all Flagsmith integration details before implementation.

## Proposed shape

- Small browser-based customer app.
- A client-side Flagsmith JavaScript/React SDK version that supports Experimentation.
- A small booking persistence layer appropriate to a demo, with explicit limitations.
- A separate Node.js simulation script using the supported `@flagsmith/nodejs` SDK if the simulator is implemented server-side.
- No paid external service requirement.
- No external message delivery or payment provider.

## Flagsmith SDK requirements verified in official docs on 27 Nov 2026

- Browser/React: `@flagsmith/flagsmith` 12.4.0 or later supports experimentation.
- Node.js: `@flagsmith/nodejs` 9.1.0 or later supports experimentation. The older `flagsmith-nodejs` package is not the documented supported package for this feature.
- Events must be enabled during SDK initialisation.
- Use the client-side environment key in browser code. Official Flagsmith docs state events accept client-side and server-side keys; management credentials remain secret.
- SDK events are buffered; flush/close using the documented lifecycle for the chosen SDK.
- For a browser SDK, the experiment flag evaluation itself records exposure. Use it at the point of actual display. React `useExperiment` records exposure when the component renders.
- If evaluating in one place and displaying later, use normal flag evaluation and the documented explicit exposure method at the display point.

## Identity architecture

Generate an opaque, stable enquiry identifier. Do not use the customer's name, email address or other direct personal information as the Flagsmith identity. Persist the identifier in the chosen storage so the same enquiry is not re-enrolled under a new identity after refresh.

## Neutral simulation architecture

The synthetic traffic simulator must implement the null-effect model specified in `SIMULATION_ARCHITECTURE.md`.

- Keep identity generation, outcome generation, Flagsmith assignment, exposure recording and conversion dispatch as separate modules or functions with narrow interfaces.
- Generate all identities and their booking/no-booking outcomes before requesting any Flagsmith variation assignments.
- Use separate, domain-separated seeded random streams for identity generation and booking-outcome generation.
- The outcome-generation interface must accept only the approved shared model configuration and its random input. It must not accept a variation key, Flagsmith response, experiment result, exposure count or arm-level data.
- Apply one shared, pre-approved baseline booking probability to every synthetic identity. No arm-specific values or treatment-effect parameter are permitted.
- Freeze sample size, seed and model configuration before the run. Require approval for the baseline probability; do not silently select a value.
- Do not tune settings, stop early, extend the run, or rerun to obtain a preferred result after seeing any experiment data.
- Test that changing the order or timing of Flagsmith assignment retrieval cannot change the pre-generated booking outcomes.
- Label all synthetic records and diagnostics clearly. Never describe synthetic results as real customer evidence.

The neutral model assumes no treatment effect. Observed differences between arms can still arise from random sampling; they must not be presented as causal proof.

## Booking persistence

Antigravity must compare the simplest safe options and present:
- what is persisted;
- where it is persisted;
- whether it survives reload;
- whether it works across browsers/devices;
- deployment implications;
- reset/demo implications;
- any free-tier or service limitations, verified from official provider docs.

Do not assume IndexedDB/localStorage is sufficient for multi-user deployed booking persistence. Do not introduce a hosted database without approval.

## Secrets

- Never commit Flagsmith management tokens, organisation API tokens, private keys or CLI credentials.
- Browser code may use the client-side environment key as documented by Flagsmith.
- Simulation credentials, if needed, must be environment variables and excluded from version control.
- Never print secrets in logs or reports.
- Include `.env.example` with placeholders only; ensure actual `.env` files are ignored.

## Failure behaviour

Do not invent a local fallback assignment. If Flagsmith cannot return a valid experiment variant, do not label a locally chosen message as a Flagsmith experiment exposure. Separate an explicitly labelled demo-only fallback from experimental traffic, and obtain approval for its behaviour.
