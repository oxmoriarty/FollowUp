# MVP Scope and Locked Decisions

## Locked product decisions

| Decision | Approved value |
|---|---|
| Product | FollowUp |
| Business | Prime Studio |
| Service | Professional Photography Session |
| Tagline | “Your world, our lens.” |
| Experiment | Generic vs Personalised Follow-up Messages |
| Primary conversion | Confirmed booking |
| Primary event key | `booking_confirmed` |
| Experiment flag (proposed name) | `followup_message_experiment` |
| Control variation key | `control` |
| Treatment variation key | `personalised` |
| Allocation | 50/50, subject to Flagsmith's supported experiment configuration |
| Rollout | 100% of eligible experiment traffic, subject to verified Flagsmith configuration |
| Identity unit | One stable identity per enquiry |
| Customer message channel | Simulated inbox in the web app |
| External messaging | None |
| Payments | None |
| Synthetic traffic | Allowed, clearly labelled, and must use real Flagsmith assignment/event instrumentation |

## Scope boundary

Build only the customer enquiry → assigned follow-up → service → slot → confirmed booking journey, plus a reproducible synthetic traffic tool and concise experiment handoff.

## Explicitly not approved

- A homemade A/B assignment engine.
- Client-side hardcoded 50/50 random assignment.
- A fabricated experiment results dashboard.
- Claims that simulated outcomes prove real-world uplift.
- A discount or better offer in one variant.
- Different prices, service quality, booking slots or booking friction between variants.
- Real outbound messages.
- Payment processing.

## Open implementation decisions

Antigravity may recommend a lean technical stack after inspecting the environment and current official documentation. It must not treat a proposed stack as pre-approved. It must present trade-offs and ask for approval before implementation.

The booking persistence mechanism must be proposed and justified. If it is only local browser storage, explain the limitations for multiple devices, deployment and demo resets. Do not add a paid database or service without explicit approval.
