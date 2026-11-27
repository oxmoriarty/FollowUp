# Product Requirements

## Objective

Demonstrate an instrumented, reproducible experiment comparing generic and enquiry-personalised follow-up messages for Prime Studio's Professional Photography Session.

## Actors

- **Potential customer:** submits an enquiry, sees one follow-up message, and may confirm a booking.
- **Demo operator/judge:** uses the interactive customer journey and can inspect the Flagsmith experiment/results.
- **Simulation operator:** runs a reproducible synthetic traffic script to exercise the actual Flagsmith experiment pipeline.

## Required customer experience

1. A customer enters/submits a short enquiry with their name and reason/context for wanting a session.
2. The application creates or retrieves a stable identity for that enquiry.
3. Flagsmith assigns the identity to the running experiment.
4. The customer sees exactly one assigned follow-up message in a simulated inbox.
5. The customer can continue to the service details and booking slots.
6. The customer selects an available slot and confirms.
7. A booking confirmation is shown only after the booking record has been successfully created.
8. The application records `booking_confirmed` with the same Flagsmith identity.

## Booking requirements

- One service only: **Professional Photography Session**.
- A single fixed price, configured in one obvious place and displayed consistently.
- A small, finite list of demo appointment slots.
- No payment collection or payment gateway.
- No external email, SMS, or WhatsApp sending.
- Booking must be idempotent within the demo session: repeated clicks must not create duplicate confirmed bookings or duplicate conversion events.
- A booking is the primary conversion even though no payment is taken. Describe it accurately as a **confirmed booking**, never as a purchase or paid order.

## Enquiry fields

Keep the form short. Collect only fields required to create the demo enquiry and personalise the message:
- customer name;
- reason/use case for the photography session, selected or written by the customer;
- optional short detail the customer chooses to provide.

Do not fabricate customer attributes or insert details the customer did not provide.

## Demo data

Use clearly identified fictional names and data. Provide at least one ready-to-run sample enquiry so a judge can experience the flow quickly. Sample data must not be mistaken for real customers.

## Exclusions

No CRM pipeline, staff management, customer segmentation, user accounts/passwords, payment processing, inventory, external messaging, multi-service catalogue, complex calendar integration, analytics dashboard that duplicates Flagsmith, or unrelated features.
