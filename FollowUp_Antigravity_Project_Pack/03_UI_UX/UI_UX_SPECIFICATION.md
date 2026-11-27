# UI/UX Specification

## Brand

- Product: FollowUp
- Business: Prime Studio
- Service: Professional Photography Session
- Tagline: “Your world, our lens.”

## Design direction

Clean, modern, photography-led and trustworthy. Use a light interface with white/off-white surfaces, restrained dark text, and a considered blue accent. Avoid generic dashboard styling: this is a customer-facing booking journey, not a CRM admin console.

Use Lucide icons if an icon is useful and the dependency is appropriate to the chosen stack. Avoid decorative icon clutter.

## Customer journey screens

1. **Enquiry** — concise introduction, service identity and a short enquiry form.
2. **Inbox / Follow-up** — simulated message display. Show only the assigned variant. Make the message the visual focus.
3. **Service details** — Professional Photography Session, concise description, fixed price, clear next step.
4. **Choose a slot** — small list/grid of available appointment slots.
5. **Booking confirmation** — clear confirmation details, service, date/time and Prime Studio branding.

The flow should be short enough to complete during a live judging demo.

## Message presentation

- Clearly indicate this is a simulated inbox for the demo; do not imply a real email or WhatsApp was sent.
- Do not expose both variants to the same customer.
- Avoid a UI toggle that lets a customer switch between control and treatment.
- An operator-only development aid may show the assigned variation if it does not alter the customer's experience or contaminate the experiment.
- Personalised copy must reflect only the actual enquiry data.

## Consistency

The only difference between variants is message content. Keep layout, typography, CTA, spacing and position identical.

## Accessibility and responsive behaviour

- Mobile-first responsive layout, but desktop must be polished for judging.
- Visible focus states, semantic labels, keyboard-accessible controls and adequate contrast.
- Loading, error, empty-slot and success states must be designed.
- Disable or safely guard the confirmation action while a booking request is processing.
- Do not show a successful confirmation state if persistence fails.

## Out of scope

No multi-page admin dashboard, complex analytics panels, staff portal, CRM tables or unrelated marketing pages.
