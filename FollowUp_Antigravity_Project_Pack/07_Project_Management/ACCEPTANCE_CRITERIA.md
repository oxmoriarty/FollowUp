# Acceptance Criteria

## Product

- Prime Studio branding is consistent.
- Service name is exactly Professional Photography Session.
- Tagline is exactly “Your world, our lens.”
- Customer can complete enquiry → message → service → slot → confirmation.
- No payments or external messaging.
- Responsive, accessible, clear loading/error/success states.

## Experiment integrity

- Flagsmith assigns the variation.
- One stable identity per enquiry.
- One variant per identity.
- Exposure is recorded when the message is actually experienced.
- Variants differ only in message copy.
- Conversion event is `booking_confirmed`.
- Conversion occurs only after successful booking persistence.
- Exposure and conversion use the same identity.
- No custom random split or competing analytics engine.

## Neutral synthetic simulation

- All synthetic identities, bookings, events and outputs are clearly labelled **SYNTHETIC**.
- The simulator uses actual Flagsmith assignment and currently documented SDK event methods.
- One unique opaque synthetic identity per enquiry.
- The primary model assumes no treatment effect.
- Exactly the same shared booking-outcome model and baseline probability apply to every identity in both arms.
- The outcome generator cannot access variation assignments, Flagsmith responses, experiment results or arm-level metrics.
- All booking outcomes are generated before variation assignments are retrieved.
- Identity and outcome generation use separate, domain-separated seeded random streams.
- Sample size, seed, shared baseline probability and all model settings are fixed and recorded before the run; the probability requires explicit approval.
- No seed/probability/sample-size tuning, result-based stopping, result-based extension, favourable rerun selection or adaptive outcome generation.
- No hardcoded target conversions, lift, winner or statistical conclusion.
- Same approved inputs reproduce the same identities and outcomes.
- SDK events are flushed/closed using the currently documented lifecycle.
- Local simulator diagnostics are not presented as Flagsmith's authoritative experiment result.
- Synthetic results are never described as real-world customer evidence or causal proof.

## Engineering

- Tests, type checks and production build pass.
- No secrets committed or logged.
- No paid services or upgrades without approval.
- No undocumented Flagsmith methods/endpoints/commands.
- README and demo instructions are complete.
