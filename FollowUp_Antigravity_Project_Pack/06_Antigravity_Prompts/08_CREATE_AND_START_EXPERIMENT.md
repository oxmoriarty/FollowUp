# Prompt 8 — Create/Start Experiment (Explicit High-Risk Gate)

This prompt must not be run until the user has reviewed and explicitly authorised the final exact action plan.

First re-open and verify all relevant official Flagsmith docs. Confirm:
- correct project and Development environment;
- connected warehouse;
- correct flag and keyed variations;
- correct metric and exact event key;
- correct experiment and allocations;
- app integration tests passed;
- browser exposure and conversion have been verified;
- synthetic traffic plan is approved;
- no credentials will be exposed.

Show a final pre-flight report. Do not proceed if any item is unknown or failing.

Then ask for explicit confirmation before:
1. creating any missing Flagsmith resources;
2. starting the experiment (a separate confirmation immediately before start).

Use only the documented CLI/API commands and payloads. Verify the resulting resource fields and verify the experiment status is `running` using the documented process. If any command fails, stop and report exact error. Do not retry with guessed syntax or alternative undocumented endpoints.

After the experiment is running, offer the approved synthetic traffic run. Do not launch it without confirmation. After traffic is sent, follow the documented refresh/read results procedure and link to the exact experiment using IDs returned by Flagsmith.

Never imply synthetic results are real-world evidence.
