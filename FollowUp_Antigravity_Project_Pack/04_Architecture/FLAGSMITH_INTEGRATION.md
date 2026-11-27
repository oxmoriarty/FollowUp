# Flagsmith Integration Contract

## Source of truth

Use these official pages and re-open them before implementation:
- Set Up an Experiment with a Coding Agent
- Run an Experiment
- Connect a Warehouse
- Create Metrics
- Create an Experiment
- Statistics Glossary
- Flagsmith CLI docs

## Preconditions

1. Confirm the correct Flagsmith Cloud account, project `FollowUp`, environment `Development`.
2. Verify CLI v2+ and authenticate through the documented Cloud flow.
3. Bind the repository to the correct project/environment only after confirming the selection.
4. Verify the environment has a connected warehouse. If no warehouse connection exists, stop. Do not create the metric or experiment yet.
5. Confirm the selected SDK version supports experimentation and events.

## Flag and variation

Proposed flag name: `followup_message_experiment`.

- Base/control key: `control` (reserved by Flagsmith).
- Treatment key: `personalised`.
- Both variants must have keys/labels so exposures can be attributed.
- Do not invent a variation creation API. Follow the exact current CLI/API sequence in the official coding-agent guide and verify the resulting flag with the documented command.

## Metric

Proposed metric:
- name: `Confirmed Booking Conversion Rate`;
- aggregation: `occurrence`;
- direction: `up`;
- definition event: `booking_confirmed`.

The exact API payload in the official coding-agent guide is documented there. Re-check it at execution time and do not rely on this summary if the live docs have changed.

## Experiment

Proposed:
- name: `FollowUp Personalised Messaging Experiment`;
- hypothesis from `02_Experiment/EXPERIMENT_SPECIFICATION.md`;
- goal metric: confirmed booking occurrence;
- expected direction: increase;
- 100% rollout;
- 50% personalised treatment allocation, control receives remainder.

The precise experiment API schema and CLI commands must be copied from the current official docs, not reconstructed from this file.

## Start gate

Do not start the experiment until:
- the user has approved the code-change plan;
- the integration has been implemented;
- type checks, tests and production build pass;
- actual browser exposure and conversion flow are verified;
- event flush behaviour is verified;
- the correct warehouse is connected;
- the experiment resource and metric have been reviewed.

Starting locks the flag while the experiment runs, according to the official docs. Ask for explicit approval immediately before starting.

## No silent workaround

If CLI/API returns an error, stop. Show the exact command (with secrets redacted), status/error output, official docs page consulted and next decision needed. Never try undocumented endpoints, fields, flags or alternate SDK packages.
