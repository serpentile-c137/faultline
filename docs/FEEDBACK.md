# Feedback and change log

The product owner requested two changes during development. These are first-party requests. No independent participant results were available for this release.

| Request | Change | How to verify |
|---|---|---|
| Explain components and support custom services | 822bad0 added info buttons and editable presets with rate, delay and cost | Open the client info button, then create a custom gateway. Save and reload its design. |
| Offer hints when someone gets stuck | 91842d2 added three optional clues with a paused incident clock | Ask for a hint during Flash sale. Repair compute, then check the new clue for storage. |

## Five-minute playtest

1. Start [Flash sale](https://serpentile-c137.github.io/faultline/#drill=0) without the solution guide.
2. Find the first bottleneck. Use hints if needed. Record whether you recovered and where you hesitated.
3. Branch from the first second. Change one component and explain the resulting difference in failed requests.
4. [Report the experience](https://github.com/serpentile-c137/faultline/issues/new?template=playtest.yml). The issue is public. Omit identifying information.

For each report, reproduce the observation, record the relevant commit or open question, and repeat the task after any fix. Automated checks are separate from participant observations.
