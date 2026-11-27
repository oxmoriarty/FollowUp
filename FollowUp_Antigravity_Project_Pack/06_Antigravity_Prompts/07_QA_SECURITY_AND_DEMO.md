# Prompt 7 — QA, Security and Demo Readiness

Proceed only after implementation and simulator are approved.

Run a complete QA pass:
- stable identity after refresh;
- no identity leakage between separate enquiries;
- same enquiry never intentionally sees both variants;
- exposure recorded only when message is actually shown;
- control and treatment differ only in message copy;
- personalised message uses only supplied enquiry information;
- same service, price, slots, layout and booking friction;
- successful booking sends exactly one `booking_confirmed`;
- failed booking sends no conversion;
- same identity used for exposure and conversion;
- no duplicate booking or event from repeated confirmation;
- SDK buffered events are flushed/closed correctly;
- Flagsmith unavailable/error state does not silently randomise or masquerade as a valid experiment;
- simulator identities are unique and synthetic;
- no secrets in repository, build output, logs or screenshots;
- no paid services or unapproved dependencies.

Run tests, type checks, lint if configured, production build and a manual end-to-end browser test. Report actual commands and exact outcomes.

Prepare:
- README setup guide;
- `.env.example` with placeholders only;
- secret-handling notes;
- Flagsmith experiment link instructions (do not invent the URL if IDs are unknown);
- 2–3 minute demo outline;
- screenshot checklist.

Do not claim an experiment is running unless Flagsmith reports its status as running. Do not claim a winner unless the Flagsmith result says so.

STOP for review.
