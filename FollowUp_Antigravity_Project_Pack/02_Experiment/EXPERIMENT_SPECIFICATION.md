# Experiment Specification

## Experiment name

**FollowUp Personalised Messaging Experiment**

## Hypothesis

Potential customers who receive personalised follow-up messages based on their original enquiries will have a higher confirmed-booking conversion rate than those who receive generic follow-up messages.

This is the question being tested, not an assumed truth. The synthetic traffic model must not encode this expected direction or any other treatment effect. For the primary synthetic run, both arms use the same booking-outcome model and the simulator assumes no causal effect.

## What changes

Only the content of the follow-up message changes.

### Control: `control`

A courteous generic message that acknowledges the enquiry and invites the customer to proceed.

Example:

> Hello Sarah, thank you for your interest in Prime Studio. We're following up on your enquiry about a Professional Photography Session. We'd be happy to help you book a session. Let us know if you'd like to proceed.

### Treatment: `personalised`

A courteous message that references the customer's actual stated purpose or needs.

Example (only if the customer actually supplied this information):

> Hello Sarah, thanks for enquiring about a Professional Photography Session for your LinkedIn profile. You mentioned wanting polished, professional photos that represent you well. We'd love to help you get the right shots. You can review the available sessions and choose a convenient time.

These are illustrative copy examples, not fixed production strings. The treatment must not invent customer details.

## Controlled conditions

Both groups must receive the same:
- service;
- price;
- appointment slots and availability;
- booking form and number of steps;
- confirmation behaviour;
- message channel and display position;
- overall tone and level of politeness;
- access to the same information and calls to action.

No discounts, urgency claims, extra perks or preferential slots in one group.

## Randomisation and exposure

- Assignment unit: one individual enquiry.
- The same enquiry must retain the same identity and assigned variation on revisit.
- A single enquiry must never be deliberately assigned to both variants.
- Flagsmith assigns the variation. The application must not implement its own random split.
- Use the Flagsmith experiment flag call at the point the customer actually sees the assigned follow-up message, so the SDK records exposure at the correct moment.
- Do not evaluate the experiment flag prematurely on a hidden page or before the customer can see the message.
- If the chosen app architecture separates evaluation from rendering, follow the exact documented Flagsmith pattern for evaluating normally and recording exposure at display time.
- The reserved control key is `control`; the treatment key is `personalised`. Verify the exact keyed variation setup in current Flagsmith docs/CLI before making changes.

## Primary metric

- Name: **Confirmed Booking Conversion Rate**
- Event: `booking_confirmed`
- Aggregation: `occurrence`
- Direction: `up`
- Expected direction on experiment: `increase`
- Interpretation: whether each exposed identity generated the event at least once.

A confirmed booking counts only after the application has successfully persisted/created the booking and reached its confirmation state.

## Secondary events

`booking_started` may be tracked for funnel diagnostics only if it is useful and its semantics are clearly documented. It is not the primary success metric and must not replace `booking_confirmed`.

Do not create optional metrics unless the official setup and the product implementation justify them and the user approves the added scope.

## Identity consistency

The exact same stable identity must be used for:
1. Flagsmith experiment exposure;
2. `booking_confirmed` conversion event.

The identity should represent an enquiry, not merely a browser session. Persist it so a reload/revisit does not silently create a new experimental participant. Do not put personal information such as a customer's name or email into the identity string; use a generated opaque identifier.

## Assignment configuration

Proposed experiment configuration:
- flag: `followup_message_experiment`;
- control key: `control`;
- treatment key: `personalised`;
- treatment allocation: 50%;
- control receives the remainder;
- rollout: 100% of eligible traffic.

The exact API/CLI payload, variation weight handling and experiment configuration must be verified against the current official Flagsmith coding-agent setup documentation. Do not infer the request shape from this prose.

## Results

Use Flagsmith's own experiment results as the authoritative result. The app may link to or explain the Flagsmith experiment, but must not create a competing result engine.

Interpretation must include:
- number of exposed identities per variation;
- conversion rate;
- lift;
- credible interval;
- chance to beat control;
- sample ratio mismatch (SRM) warning, if shown;
- result freshness / last computed time.

Do not call a variant a winner unless Flagsmith reports a winning result according to its current documented status logic. If results are collecting data, inconclusive, or losing, report that accurately.
