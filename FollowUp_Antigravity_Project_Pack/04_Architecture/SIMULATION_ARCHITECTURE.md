# Synthetic Traffic Simulation — Neutral Null-Effect Model

## Purpose and interpretation

The simulator exercises the real Flagsmith experimentation pipeline with synthetic enquiries, exposures and confirmed-booking conversion events. It is not human-subject research and does not provide evidence about how real customers behave.

The primary simulation is deliberately **neutral**: it assumes no causal effect from message personalisation. It must not favour `control`, `personalised`, or any desired result.

## Non-negotiable integrity rules

- Flagsmith alone assigns each enquiry identity to an experiment variation. Never implement a local split, rebalance assignments, or force equal arm sizes.
- Create one unique, opaque, stable identity per synthetic enquiry. Do not include personal information.
- Generate each synthetic booking outcome independently of the Flagsmith variation.
- The outcome-generation function must not accept, read, branch on, or otherwise depend on the assigned variation, variant key, experiment result, exposure count, or interim conversion rate.
- Use one shared booking-outcome model and one shared baseline booking probability for all synthetic enquiries in both arms. There must be no arm-specific probabilities, multipliers, weights, conditional rules, or treatment-effect parameter.
- Generate the booking outcomes before retrieving or using the Flagsmith variation assignments. Keep the outcome draws paired with their identities; reveal/execute each simulated booking decision only after the assigned message has been displayed and exposure has been recorded.
- Use separate, domain-separated seeded random streams for identity generation and booking-outcome generation. Do not derive booking outcomes from the variation key or from Flagsmith assignment data.
- The sample size, seed, shared baseline probability, and all other model parameters must be fixed and recorded before the run. Require explicit approval of the baseline probability; do not silently invent a value.
- Never tune the seed, probability, sample size, or model after seeing results. Never rerun and select a more attractive result. Never stop early, extend, or alter the run because of interim results.
- Do not hardcode conversion counts, conversion rates, lift, a winner, statistical significance, or a target result.
- Do not use Flagsmith results to adapt later synthetic outcomes.
- If an interrupted or failed run must be repeated, treat it as a separate disclosed run. Do not merge or substitute its results without explaining exactly what happened.
- Label all generated identities, traffic, events, logs, screenshots and result commentary as **SYNTHETIC**.
- Do not mix synthetic and real human traffic. If that ever changes, separate and disclose the populations explicitly.

## Neutral outcome model

For every synthetic enquiry, generate one independent random draw from the same pre-approved probability distribution. Compare that draw with the single shared baseline booking probability `p`:

- draw below `p` → simulated booking;
- draw at or above `p` → no simulated booking.

The value of `p` is a simulation assumption, not a measured customer conversion rate. It must be selected and documented before the experiment run, applied identically to every enquiry, and never adjusted in response to assignment counts or results. This pack intentionally does not prescribe a numeric value.

Use deterministic, domain-separated random streams derived from a recorded seed so the same approved inputs reproduce the same synthetic identities and outcomes. The identity-generation stream and outcome-generation stream must be separate. The outcome generator must operate without access to variation assignments. Verify the implementation with tests that demonstrate the same outcome sequence is produced regardless of the order in which Flagsmith assignments are retrieved.

This null-effect model does not mean the observed arm conversion rates will be identical. Random sampling can make either arm appear higher, lower, or similar. Such differences are chance variation under the simulation assumptions, not evidence that one message caused better real-world behaviour.

## Required run procedure

1. Before the run, approve and freeze the sample size, seed, shared `p`, and all other simulation settings.
2. Generate the synthetic identities and their booking outcomes using the separate seeded streams. Do this before querying Flagsmith for any variation.
3. For each identity, retrieve the actual variation from the configured Flagsmith experiment using a currently documented SDK.
4. Display only the assigned message and record exposure at the documented point when that message is actually shown.
5. After exposure, execute the pre-generated simulated booking/no-booking outcome. For a simulated booking, create/persist the simulated booking successfully before sending `booking_confirmed` with the same identity.
6. Flush/close SDK events using the lifecycle documented for the selected SDK.
7. Read Flagsmith's experiment results using the documented procedure. Do not substitute local simulator summaries for Flagsmith results.

If Flagsmith assignment or exposure fails for an identity, do not locally assign a variation or silently count it as an exposed participant. Report the failure and follow a documented, pre-approved recovery procedure.

## Run manifest and reporting

Record before execution:
- run ID;
- seed (store securely as appropriate; never use it as a credential);
- planned number of enquiries;
- shared baseline probability `p`;
- random-stream method and version;
- simulator version / code revision;
- experiment and environment identifiers;
- date/time and any pre-run exclusions.

Report after execution:
- planned and successfully processed enquiry counts;
- actual variation counts returned by Flagsmith;
- exposure counts and event-delivery/flush status;
- synthetic booking outcomes and counts, clearly marked as simulator diagnostics;
- failed or excluded identities and reasons;
- the authoritative Flagsmith result link/status and retrieval time, where available.

Do not describe the simulator's local counts as independent evidence or as Flagsmith's authoritative result. Disclose that the neutral model assumes no treatment effect and that any observed difference is generated by random sampling.

## Modes

1. **Interactive demo:** a person operating the demo can walk through one synthetic enquiry. Label it as a demonstration, not a real customer.
2. **Synthetic experiment traffic:** a separate Node.js script exercises the actual Flagsmith experiment pipeline. Verify the exact SDK package, methods and lifecycle against current official Flagsmith documentation before coding.
