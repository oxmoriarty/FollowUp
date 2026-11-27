# Flagsmith Official Documentation — Required Reading

**Verification date:** 27 November 2026  
**Rule:** These are the authoritative references for Flagsmith integration. Antigravity must re-open relevant pages at implementation time and check for changes.

## Experimentation setup

1. **Set Up an Experiment with a Coding Agent**  
   https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent  
   Verified details: beta feature; connected warehouse prerequisite; supported SDK minimum versions; CLI v2+; documented sequence for flag, metric, experiment, code approval, start and optional test traffic. It explicitly instructs the agent to stop on errors rather than guess.

2. **Run an Experiment**  
   https://docs.flagsmith.com/experimentation/run-an-experiment  
   Verified details: identity requirements; SDK versions; event-enabled initialisation; exposure recording; conversion tracking; buffered-event flush/close; event matching and troubleshooting. In particular, evaluating the experiment flag records exposure, so evaluate it at the moment the user actually experiences the variation.

3. **Connect a Warehouse**  
   https://docs.flagsmith.com/experimentation/connect-a-warehouse  
   Verified details: each environment needs a warehouse before experiment creation; the Flagsmith-managed warehouse is hosted by Flagsmith on Cloud; own ClickHouse/Databricks/PostgreSQL on Cloud requires Scale-Up or Enterprise according to this page. Do not infer any plan entitlement beyond this page.

4. **Create Metrics**  
   https://docs.flagsmith.com/experimentation/create-metrics  
   Verified details: metrics aggregate events per identity; Occurrence records whether an event happened at least once; event name must exactly match the event sent; event delivery is at least once, and Occurrence is not affected by duplicate deliveries in the same way as Count/Sum/Mean.

5. **Create an Experiment**  
   https://docs.flagsmith.com/experimentation/create-an-experiment  
   Required for current experiment resource fields, rollout, allocation, metric attachment and start behaviour.

6. **Statistics Glossary**  
   https://docs.flagsmith.com/experimentation/statistics  
   Verified details: reserved `control` key; treatment variants; identity/exposure concepts; lift; 95% credible interval; chance to beat control; winning/losing/inconclusive thresholds; SRM; collecting-data floor; Occurrence definition.

## CLI and SDK references

7. **Flagsmith CLI**  
   https://docs.flagsmith.com/integrating-with-flagsmith/CLI  
   Use the current official command reference. Do not infer command syntax from memory.

8. **JavaScript/React SDK reference**  
   https://docs.flagsmith.com/clients/javascript  
   Re-check exact install, initialise, identity, experiment flag and event methods.

9. **Node.js SDK reference**  
   https://docs.flagsmith.com/clients/nodejs  
   Re-check exact Node SDK API and shutdown/flush semantics.

10. **Flagsmith API overview**  
    https://docs.flagsmith.com/integrating-with-flagsmith/flagsmith-api-overview  
    Distinguishes public environment keys used by SDKs from secret management API credentials.

## Hackathon references

11. **Toggle Wars overview and judging**  
    https://www.wemakedevs.org/hackathons/flagsmith

12. **Hackathon rules**  
    https://www.wemakedevs.org/hackathons/flagsmith/rules

13. **Hackathon resources**  
    https://www.wemakedevs.org/hackathons/flagsmith/resources

14. **How to Win Toggle Wars**  
    https://www.wemakedevs.org/blogs/how-to-win-toggle-wars

## Important verified Flagsmith facts

- Experimentation is marked Beta in the official docs.
- The coding-agent workflow requires a connected warehouse and Flagsmith CLI v2+.
- Browser/React experimentation support is documented for `@flagsmith/flagsmith` 12.4.0+.
- Node.js experimentation support is documented for `@flagsmith/nodejs` 9.1.0+; the older `flagsmith-nodejs` package is not the documented supported package.
- Exposure and conversion are joined by identity.
- Getting the experiment flag records exposure; do this where the variation is actually experienced.
- Conversion event names are case-sensitive and must match the metric exactly.
- SDK events are buffered; follow the chosen SDK's documented flush/close procedure.
- The official glossary currently describes a minimum of 50 identities per arm and 5 conversions for conversion metrics before results leave “Collecting data”. Verify this page again when interpreting live results.
- The official glossary defines winning as more than 95% chance to beat control, losing as less than 5%, otherwise inconclusive. Re-check current documentation before stating a verdict.
- Do not treat a synthetic result as real-world causal proof.

## Documentation integrity

Do not copy third-party documentation wholesale into this pack. The pack summarises only the facts needed for this project and links to the official source pages.
