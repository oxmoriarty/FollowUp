# Prompt 6 — Build the Neutral Synthetic Traffic Simulator

Proceed only after the live Flagsmith integration code has been reviewed and approved.

Build a separate synthetic traffic script using a Flagsmith SDK that the current official docs explicitly support for experimentation. Verify the exact Node.js SDK package, methods and close/flush semantics before coding. Follow `04_Architecture/SIMULATION_ARCHITECTURE.md` exactly.

## Mandatory neutral-model design

The primary simulator must assume **no treatment effect**. It must not favour Control, Personalised, or any desired result.

- One unique opaque identity per synthetic enquiry.
- Flagsmith alone assigns each identity's variation. Never implement, rebalance or simulate a local 50/50 split.
- Use one shared booking-outcome model and one shared baseline booking probability for every identity, regardless of variation.
- The outcome-generation function must not accept or inspect a variation key, Flagsmith response, experiment result, exposure count or arm-level metric.
- Generate the complete identity list and all booking/no-booking outcomes before retrieving any Flagsmith variation assignments.
- Use separate, domain-separated seeded random streams for identity generation and booking-outcome generation. Do not derive booking outcomes from variation keys or assignment data.
- The shared baseline booking probability is a simulation assumption, not a measured conversion rate. Do not invent or silently choose its numeric value. Propose the model and request explicit approval of the value before any traffic run.
- Freeze and record the sample size, seed, shared probability and all other model settings before the run.
- Never change parameters after observing assignments, exposures, conversions or interim results.
- Never tune seeds, rerun to select a favourable outcome, stop early, extend the run or change sample size based on interim results.
- Do not hardcode conversion counts, rates, lift, a winner, statistical significance or a target result.
- Do not use Flagsmith results to adapt subsequent synthetic outcomes.
- If a run fails or is interrupted, report it. Any repeat is a separate disclosed run; do not silently merge or replace the original run.
- Label all identities, bookings, events, logs and output **SYNTHETIC**.
- No customer PII in identities.
- No private key in source control or logs.

## Run sequence

1. Validate that the pre-run manifest is complete and approved.
2. Generate all synthetic identities and their outcomes using the independent seeded streams.
3. Only then query Flagsmith for each identity's actual experiment variation.
4. Display the assigned message and record exposure at the simulated point of message display.
5. Execute that identity's pre-generated booking decision after exposure. For a simulated booking, persist the booking successfully before sending `booking_confirmed` with the same identity.
6. Flush/close events using the documented SDK lifecycle.
7. Retrieve Flagsmith's experiment results using the documented procedure.

If Flagsmith assignment or exposure fails, do not use a local fallback variation or count the identity as successfully exposed. Report the failure and follow only a documented, pre-approved recovery procedure.

## Required tests

- Both arms use exactly the same shared baseline probability and outcome-generation code.
- The outcome generator has no variation/Flagsmith/result input in its interface or call graph.
- All outcome draws are created before any Flagsmith assignment request.
- Changing assignment retrieval order or returned variation values cannot change the pre-generated outcomes.
- Identity and outcome random streams are separate and domain-separated.
- Same seed and same approved inputs reproduce the same identities and outcomes.
- Changing the seed changes the generated sequence without selecting a seed based on results.
- No code path adjusts sample size, seed, probability or later outcomes based on interim results.
- Only simulated bookings that are successfully persisted produce `booking_confirmed`.
- Event flush/close follows the currently documented SDK lifecycle.

## Required pre-run manifest

Print and save:
- run ID;
- seed;
- planned enquiry count;
- shared baseline booking probability;
- random-stream method/version;
- simulator version or commit;
- Flagsmith project/environment/experiment identifiers;
- pre-run approval timestamp.

Do not start the traffic run until the user has explicitly approved the manifest and run.

## Required output

Report:
- run ID and seed;
- planned, processed and failed synthetic enquiry counts;
- variation assignment counts as returned by Flagsmith (not locally generated);
- synthetic outcome counts as simulator diagnostics;
- exposure/event delivery and flush/close status;
- any SDK/API errors;
- Flagsmith result link/status and retrieval time, where available.

Do not present the simulator's local summary as Flagsmith's authoritative experiment results. Cite the official docs used for the exact SDK and results procedures. State clearly that the neutral simulation assumes no treatment effect and cannot establish real-world customer behaviour.

Do not create/change experiment configuration or start the experiment in this task. STOP for review.
