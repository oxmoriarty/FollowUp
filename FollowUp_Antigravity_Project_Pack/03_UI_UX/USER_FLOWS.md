# User Flows

## Main customer flow

`Enquiry form → enquiry identity established → Flagsmith variation retrieved at message display → one follow-up message shown → service details → choose slot → confirm booking → booking persisted → booking_confirmed sent → confirmation screen`

## Returning customer / refresh

- Reuse the same enquiry identity.
- Retrieve the same Flagsmith assignment for that identity while the experiment is running.
- Do not create a second identity merely because the browser refreshed.
- Avoid a second booking and duplicate conversion event if the same booking has already been confirmed.

## Error paths

- Flagsmith unavailable: do not silently assign a random variant. Show a controlled unavailable/retry state or a clearly labelled non-experiment demo mode that cannot send experiment conversions. The exact fallback must be approved in the architecture.
- No available slots: explain that no demo slots are available; do not create a booking.
- Booking persistence failure: show an error and do not send `booking_confirmed`.
- Event send failure: do not falsely claim the experiment recorded the conversion. Keep booking state distinct from event delivery and surface an actionable diagnostic. Use the SDK's documented retry/flush behaviour; do not invent one.
- Missing/invalid experiment variation: stop the experimental message path and surface a diagnostic rather than substituting a random assignment.

## Neutral synthetic simulation flow

`Operator freezes and records run settings → separate seeded streams generate synthetic identities and booking outcomes before any Flagsmith assignment is retrieved → Flagsmith assigns each identity → assigned message is displayed and exposure recorded → pre-generated outcome is executed → successful simulated bookings are persisted and booking_confirmed is sent → SDK events are flushed/closed → Flagsmith results are retrieved and reported honestly`

The booking-outcome generator must never receive or inspect the variation. It uses one shared, pre-approved baseline probability for all identities. No treatment effect is assumed. The sample size, seed and model parameters are fixed before the run and cannot be tuned after seeing results.

All synthetic identities, bookings, events and output must be clearly labelled **SYNTHETIC**. The simulator must not claim that its outcomes represent real customer behaviour.
