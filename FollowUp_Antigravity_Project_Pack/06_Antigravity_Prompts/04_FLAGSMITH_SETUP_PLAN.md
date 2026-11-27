# Prompt 4 — Prepare Flagsmith Resources and Integration Plan

Proceed only after the customer experience and integration plan are approved.

Before any Flagsmith write operation:
1. Re-open the official Flagsmith coding-agent setup guide, Run an Experiment, warehouse, metric, experiment and CLI documentation.
2. Verify Flagsmith CLI v2+ using the documented method.
3. Verify the account/project/environment selection. The expected project is `FollowUp`, environment `Development`; ask if the actual CLI context differs.
4. Verify that the environment has a connected warehouse using the documented read-only check.
5. If the warehouse is missing, stop. Do not create a metric/experiment, do not upgrade plans, and do not enter payment details.
6. Use the official documented CLI/API process to propose:
   - multivariate flag `followup_message_experiment`;
   - reserved control key `control`;
   - treatment key `personalised`;
   - metric `Confirmed Booking Conversion Rate`;
   - event `booking_confirmed`;
   - Occurrence aggregation, direction Up;
   - experiment `FollowUp Personalised Messaging Experiment`;
   - approved hypothesis;
   - 50% treatment allocation and 100% rollout, if verified as supported/configurable.
7. Show the exact proposed commands and request payloads with all credentials redacted. Cite official docs for each.
8. Do not execute any write operation until the user explicitly approves the exact plan.

If the CLI/API docs differ from this pack, the official docs win. Report the difference and wait.

STOP before creating resources. Wait for explicit approval.
