# Prompt 3 — Build the Customer Experience

Proceed only after the user has approved the final architecture.

Implement only the approved customer-facing MVP:
- enquiry form;
- stable enquiry identity;
- assigned follow-up message shown in a simulated inbox;
- service details for Prime Studio's Professional Photography Session;
- fixed price and a small set of demo appointment slots;
- booking confirmation.

Brand exactly:
- Prime Studio
- Professional Photography Session
- “Your world, our lens.”

Requirements:
1. Use the approved stack and design contract.
2. Do not create a business-owner CRM/dashboard.
3. Do not add payment or external messaging.
4. Keep control and personalised message layout identical; only copy differs.
5. Personalise only with facts supplied by the customer.
6. Do not create a local random assignment fallback.
7. Until Flagsmith is correctly configured, build the UI against an explicit development fixture that is clearly marked as non-experiment and cannot emit experiment exposures or conversions. Do not present fixture mode as a live experiment.
8. Handle loading, error, no-slot and booking-persistence failure states.
9. Do not send `booking_confirmed` until the booking is successfully persisted.
10. Prevent duplicate booking/conversion on double-click/retry.
11. Write tests for the flow and identity persistence.

Do not create or start Flagsmith resources in this prompt. Do not deploy.

Run relevant checks and report exact results. STOP for review.
