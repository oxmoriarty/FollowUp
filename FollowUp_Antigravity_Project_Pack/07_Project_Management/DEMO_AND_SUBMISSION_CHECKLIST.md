# Demo and Submission Checklist

## Demo sequence (target 2–3 minutes)

1. Introduce FollowUp and Prime Studio: Professional Photography Session — “Your world, our lens.”
2. State the hypothesis: personalised follow-up may increase confirmed bookings.
3. Submit a sample enquiry with an explicit customer purpose.
4. Show the assigned message in the simulated inbox. Explain that only one variant is shown.
5. Complete the booking and show the confirmed booking state.
6. Open the Flagsmith experiment and point out the control/treatment, exposures and confirmed-booking metric.
7. If synthetic traffic is used, clearly state that all participants and outcomes are synthetic. Explain that the primary simulator assumes no treatment effect, applies the same pre-approved booking probability to both arms, and generates outcomes independently of Flagsmith assignments.
8. Explain that the observed difference, if any, can arise from random sampling and is not evidence of real-world customer behaviour.
9. State the actual Flagsmith result honestly: winning, losing, inconclusive or still collecting data. Do not imply the simulator was designed to produce that result.

## Repository

- [ ] Public GitHub repository
- [ ] Clear README and local setup
- [ ] Flagsmith setup/integration explanation
- [ ] Environment variable template without secrets
- [ ] Tests and build instructions
- [ ] Neutral synthetic traffic instructions and all pre-run assumptions
- [ ] Screenshots or short GIF where useful
- [ ] No credentials or customer PII

## Video

- [ ] Short, clear narration
- [ ] Show the customer journey
- [ ] Show Flagsmith assignment and results
- [ ] Explain the primary conversion event
- [ ] Disclose synthetic traffic and the null-effect simulation assumption
- [ ] Avoid claiming causal proof or real-world uplift from simulated outcomes

## Submission

Re-check the current official hackathon rules and submission form before submitting. Do not rely on a stale deadline or guessed submission URL.
