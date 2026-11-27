# Prompt 1 — Audit Workspace and Validate Specifications

Read `06_Antigravity_Prompts/00_GLOBAL_RULES.md` and every specification/reference file in this pack.

Do not implement anything.

Tasks:
1. Inspect the current workspace and report whether it is empty or contains an existing app. Do not overwrite or delete anything.
2. Check the current official Flagsmith docs relevant to this project, especially the coding-agent setup guide, Run an Experiment, warehouse, metric, experiment and CLI pages.
3. Verify that every Flagsmith-specific statement in this pack still matches the current official docs. Produce a verification table with: claim, official URL/section, verified/changed/unverified, notes.
4. Identify any missing information or conflicts. Do not resolve them by guessing.
5. Review product scope and experiment integrity. Flag any design choice that could cause contamination, such as exposure being recorded before the message is shown, identity changing on refresh, or the two variants differing in more than message copy.
6. Return a concise architecture/stack recommendation, but do not install packages or create files.
7. Confirm whether the current Flagsmith Development environment has a warehouse connection. Use only documented and safe read-only checks. Do not create resources, change flags, or start an experiment. Do not print secrets. If this cannot be verified, say so and stop that part.

Deliver:
- workspace audit;
- documentation verification matrix;
- proposed stack and rationale;
- open questions/blockers;
- explicit list of actions not taken.

STOP. Wait for user review and approval before moving to Prompt 2.
