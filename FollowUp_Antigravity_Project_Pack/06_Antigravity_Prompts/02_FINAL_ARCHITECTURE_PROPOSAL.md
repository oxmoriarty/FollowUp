# Prompt 2 — Produce Final Architecture Proposal (No Implementation)

Proceed only after Prompt 1 has been reviewed and approved.

Using the approved product/experiment specifications and verified official documentation, prepare a final architecture proposal.

Cover:
1. frontend framework/build tooling and why it is appropriate;
2. exact Flagsmith browser SDK package/version range and documented initialisation approach;
3. exact experiment identity lifecycle;
4. exact point at which exposure is recorded;
5. exact point at which `booking_confirmed` is tracked;
6. booking persistence choice and limitations;
7. simulation runtime and exact documented Flagsmith SDK support;
8. secrets/environment configuration;
9. failure states and how the app avoids falsely claiming an exposure/conversion;
10. test strategy and local run/deploy strategy, including any free-tier assumptions that have been verified.

For every Flagsmith method, API endpoint, CLI command or payload, cite the exact official documentation URL and section. If the docs do not verify it, mark it unresolved.

Do not install packages, modify files, create Flagsmith resources, or start the experiment.

Deliver a diagram (Mermaid is acceptable), data model, environment variable plan, dependency plan and risks.

STOP and wait for explicit approval of the architecture.
