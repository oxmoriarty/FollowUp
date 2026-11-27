# Global Rules for Antigravity — Read Before Every Prompt

You are working on FollowUp, a Flagsmith Toggle Wars Track 01 project.

## Absolute source-of-truth rule

For every Flagsmith-related decision, use current official Flagsmith documentation only:
- https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent
- https://docs.flagsmith.com/experimentation/run-an-experiment
- https://docs.flagsmith.com/experimentation/connect-a-warehouse
- https://docs.flagsmith.com/experimentation/create-metrics
- https://docs.flagsmith.com/experimentation/create-an-experiment
- https://docs.flagsmith.com/experimentation/statistics
- https://docs.flagsmith.com/integrating-with-flagsmith/CLI
- the official SDK docs linked from the Run an Experiment page.

Open and verify the relevant pages at the time of work. Do not rely solely on this pack if the live docs have changed.

Never invent SDK methods, endpoints, API payloads, CLI commands, event semantics, feature support, pricing/plan entitlements, or dashboard controls. Do not use unofficial tutorials as authority for Flagsmith behaviour.

If something cannot be verified, stop and report the exact uncertainty. If a command fails, stop and show the exact error with secrets redacted. No undocumented workaround.

## Security

Never print, commit, or copy CLI credentials, management tokens or private API keys into source files. Never ask the user to paste a secret into chat. Use documented local authentication and environment variables. Browser code may use only the public client-side environment key where the official docs permit it.

## Product invariants

- FollowUp is the product.
- Prime Studio is the photography business.
- Service: Professional Photography Session.
- Tagline: “Your world, our lens.”
- Customer POV, not business-owner dashboard POV.
- Experiment: generic vs enquiry-personalised follow-up.
- Primary metric: confirmed booking conversion (`booking_confirmed`, Occurrence, Up).
- One stable identity per enquiry.
- Flagsmith owns assignment, exposure and experiment results.
- No custom random A/B split.
- Synthetic traffic is the primary experiment traffic and must be labelled clearly.
- The primary simulator uses a neutral null-effect model: identical booking-outcome generation for both arms, with no assumed treatment effect.
- The outcome generator must not receive or inspect Flagsmith variation assignments or experiment results.
- Generate outcomes before retrieving variation assignments, using a separate seeded random stream from identity generation.
- Freeze and record sample size, seed and all model parameters before a run. The shared baseline booking probability requires explicit approval.
- Never tune settings, seeds, sample sizes, stopping points or reruns to obtain a preferred result.
- Never claim synthetic outcomes establish real-world customer behaviour or causal effects.
- No payment, no external message delivery, no paid infrastructure without explicit approval.

## Workflow discipline

Execute only the task in the current prompt. Do not skip ahead. Do not start the experiment or deploy unless a prompt explicitly authorises that action and the user has approved it.
