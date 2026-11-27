# Hypothesis and Metrics

## Primary question

Does a personalised follow-up message increase the proportion of enquiry identities that make a confirmed booking compared with a generic follow-up message?

This is a hypothesis to evaluate, not a result or a simulator setting. The neutral synthetic model must not encode an expected uplift.

## Metric definition

| Field | Value |
|---|---|
| Metric name | Confirmed Booking Conversion Rate |
| Event name | `booking_confirmed` |
| Aggregation | Occurrence |
| Direction | Up |
| Hypothesised direction | Increase |
| Primary outcome | Confirmed booking per exposed identity |

The official Flagsmith metric documentation describes Occurrence as whether an event is seen at least once per identity. It is the appropriate proposed aggregation for a conversion identity that either booked or did not book.

## Why not clicks?

A click or booking-start event is not the business outcome. The primary metric must fire only after the booking is confirmed.

## Guard against false conversions

- Do not fire on clicking “Book”, opening the booking page, choosing a slot or submitting an incomplete form.
- Fire after the booking creation succeeds.
- Prevent duplicate conversion sends caused by double-clicks/retries.
- Use the same identity used for exposure.
- Use the exact case-sensitive event name configured in the Flagsmith metric.

## Sample size caution

The current Flagsmith Statistics Glossary says a metric remains in “Collecting data” until every arm has at least 50 identities and, for conversion metrics, at least 5 conversions. Treat this as a documented platform threshold, not a guarantee that the study is sufficiently powered for a business decision. Confirm the current page again when interpreting results.

## Decision discipline

A 50/50 assignment does not guarantee a 50/50 observed sample in a small sample. Check the SRM warning and investigate material imbalance before trusting results. A result that is inconclusive is a valid result.

For the primary synthetic run, both arms must use the same neutral booking-outcome model. The hypothesised direction must never be used to choose booking probabilities, seeds, sample sizes, stopping points or any other simulator setting.
