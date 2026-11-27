# FollowUp — Antigravity Project Pack

**Business:** Prime Studio  
**Service:** Professional Photography Session  
**Tagline:** “Your world, our lens.”  
**Product:** FollowUp  
**Hackathon:** WeMakeDevs × Flagsmith Toggle Wars — Track 01: Test Something Real  
**Pack prepared:** 27 November 2026

## Start here

1. Read `01_Project/PROJECT_OVERVIEW.md`.
2. Read all product, experiment, UI and architecture specifications.
3. Read `05_Official_References/FLAGSMITH_OFFICIAL_DOCUMENTATION.md`.
4. Give Antigravity the prompts in `06_Antigravity_Prompts/` **one at a time and in order**.
5. Do not allow implementation until you have reviewed and approved the specifications and proposed architecture.

## Non-negotiable documentation rule

Flagsmith's official documentation is the authority for all Flagsmith capabilities, APIs, SDK methods, CLI commands, configuration, event semantics, experiment setup and results interpretation. Antigravity must open and verify the relevant official documentation at the time it works. It must not invent methods, endpoints, request fields, SDK behaviour, plan entitlements or workarounds.

If documentation is unclear, contradictory, unavailable, or does not verify a proposed operation, stop and report:
- the exact question or blocker;
- the official documentation page checked;
- what the documentation actually says;
- the exact error/output, if applicable;
- what decision is needed.

Do not silently proceed using guesses.

## Pack contents

- `01_Project/` — product overview, requirements, scope, decisions.
- `02_Experiment/` — hypothesis, variants, metric and event specification.
- `03_UI_UX/` — experience requirements, flows and visual direction.
- `04_Architecture/` — proposed architecture, identity/data and simulation constraints.
- `05_Official_References/` — official links and verified integration facts.
- `06_Antigravity_Prompts/` — gated prompts for Antigravity.
- `07_Project_Management/` — acceptance criteria, testing and submission checklist.

## Important account setup note

The Flagsmith project and Development environment already exist. The managed warehouse page previously showed that a test event was on its way while counters remained at zero. This pack does **not** assume the warehouse is connected. Before creating a metric or experiment, Antigravity must verify the environment's warehouse connection using the official documented process. If no connection is present, stop. Do not upgrade plans or enter payment details to work around this.

## What this pack does not do

It does not create Flagsmith resources, authenticate the CLI, install dependencies, deploy the app, start an experiment, or claim any experiment results. Those actions happen later, only through the gated prompts and after required approvals.
