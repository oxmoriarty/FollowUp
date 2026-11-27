# Testing Plan

## Unit tests

- enquiry validation;
- identity creation and persistence;
- message rendering for each known variation;
- personalised copy uses only provided fields;
- booking slot selection;
- booking confirmation state;
- duplicate confirmation guard;
- event dispatch guard.

## Neutral simulator unit tests

- identity and outcome streams are separate and domain-separated;
- same seed and same approved inputs reproduce the same identity/outcome sequence;
- outcome generation uses one shared probability for every identity;
- outcome-generation function/interface has no variation, Flagsmith response, result, exposure count or arm-level metric input;
- all outcomes are generated before any variation lookup;
- changing variation assignments or the order/timing of assignment retrieval does not change outcomes;
- no treatment-effect parameter, arm-specific probability, multiplier or conditional outcome rule exists;
- sample size, seed and model parameters are frozen for the run;
- no code adjusts later outcomes, run length or model settings based on interim results;
- no code retries with alternative seeds to seek a preferred result;
- only successful simulated booking persistence permits `booking_confirmed`;
- all simulator output is labelled SYNTHETIC.

## Integration tests

- Flagsmith client initialisation with events enabled;
- identity is established before experiment evaluation;
- exposure call is tied to message display;
- `booking_confirmed` sent after successful persistence only;
- same identity passed through both exposure and conversion;
- event flush/close lifecycle invoked as documented.

Mocks may verify application orchestration but cannot prove Flagsmith received events.

## Live verification

- confirm connected warehouse in Flagsmith;
- confirm experiment is running;
- use a test identity and actually display the message;
- verify exposure appears in Flagsmith;
- complete a confirmed booking and verify conversion appears;
- verify results refresh/read using documented procedure;
- record timestamps and exact environment/experiment identifiers without exposing secrets.

## Regression and failure tests

- Flagsmith unavailable;
- unknown variation value;
- no appointment slots;
- booking persistence failure;
- duplicate click;
- browser reload;
- SDK event send failure;
- simulator interrupted before flush;
- duplicate event delivery;
- assignment request order changed without affecting pre-generated outcomes;
- partial simulator failure without silently reassigning identities or changing the run model.
