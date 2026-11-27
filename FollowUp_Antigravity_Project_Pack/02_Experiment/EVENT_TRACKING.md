# Event Tracking Contract

## Flagsmith experiment exposure

Do **not** invent or manually send a custom event named `experiment_exposed` unless the official SDK documentation specifically requires it for the chosen integration. Flagsmith documents exposure recording through its experiment flag evaluation call (`getExperimentFlag` / React `useExperiment`) at the moment the identity actually experiences the variation. For split evaluation/display flows, use the documented normal flag evaluation plus `trackExposureEvent` pattern.

The app must not fire exposure merely because a route loaded if the message is not actually visible.

## Primary conversion

Event key: `booking_confirmed`

Send only after:
1. a valid slot has been selected;
2. the customer has completed the confirmation action;
3. the booking has been successfully created/persisted;
4. the UI is transitioning to or displaying the confirmed state.

The event must be sent with the same enquiry identity used for exposure. The event name must exactly match the metric's configured event name, including case.

## Optional secondary event

`booking_started` may be recorded at the point a customer genuinely begins the booking step. It is diagnostic only. Do not use it as the primary metric.

## Event delivery

Flagsmith SDK events are buffered and sent in batches. Implement the documented flush/close lifecycle for the exact SDK and runtime selected. Do not assume a browser unload event reliably completes a network request; follow the SDK documentation and verify with an end-to-end test.

## No custom analytics replacement

Do not build a second experiment tracker or calculate assignment/conversion outcomes independently. Local app state may be used for booking UX and debugging, but Flagsmith owns experiment assignment, exposure and authoritative results.
