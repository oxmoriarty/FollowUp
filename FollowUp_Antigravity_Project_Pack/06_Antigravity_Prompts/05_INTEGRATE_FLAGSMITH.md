# Prompt 5 — Implement and Verify Flagsmith Integration

Proceed only after explicit approval of the exact resource-creation plan and code-change plan.

Implement the approved integration using only currently documented Flagsmith SDK methods.

Mandatory checks:
1. Browser SDK package and version support experimentation and events.
2. Events enabled during client initialisation.
3. Stable enquiry identity established before experiment evaluation.
4. Experiment flag evaluation occurs exactly when the assigned message is actually rendered/experienced. Use the documented React `useExperiment` or JavaScript `getExperimentFlag` pattern as appropriate. If evaluation and display are separate, use the documented normal flag evaluation plus `trackExposureEvent` pattern.
5. Render the correct message by the returned variation value. Do not implement a separate assignment algorithm.
6. Track `booking_confirmed` only after booking persistence succeeds, using the same identity.
7. Event key exactly matches the metric definition, including case.
8. Follow the SDK's documented event flush lifecycle.
9. Browser code contains no management token or private key.
10. Do not invent a manual `experiment_exposed` event; SDK exposure mechanism is the documented exposure mechanism.

Add integration tests/mocks only where they do not pretend to verify live Flagsmith behaviour. Separately document the live verification steps.

Run typecheck, tests and production build. Report exact output and any unresolved issues.

Do not start the experiment in this prompt. STOP for review.
