# External evaluation release gate

This is a synthetic product evaluation, not an authorized municipal deployment. Open `/critic` on the review preview. The exercise itself needs no account. Use only fictional data.

## A first review

1. Open the burst pipe example. Investigate the warning, book a demo crew and move them near the pipe. Tick the three things the crew should show.
2. Ask for corrections once, then resubmit and accept the example. Check the job on the dashboard. The example only records actions in the browser.
3. Read any of the five proposed fixes. Say in your own words what the problem is, what the team could try and how you would know it helped. Open the technical notes if you need more detail.
4. Return to feedback. Write down the step where you got stuck, what you expected and which device or browser you used. Download the feedback file and give it to the person who invited you.

## Acceptance gate
- CI runs from root and all quality checks pass against the exact candidate commit.
- Public routes work unauthenticated on the hosted candidate; protected operations remain separate.
- Evaluate on desktop and physical Android/iOS devices; check keyboard access, zoom, navigation and reconnect behaviour.
- Confirm simulated events do not cause any live dispatch or payments.
- Verify source labels and assumptions; do not present simulated savings as outcomes.
- Resolve database preview integration before evaluating real-data workflows. Do not migrate or seed production for critique.
- Obtain independent evaluator feedback, including failed tasks and severity. Do not substitute internal approval for outside feedback.

The owner must explicitly approve public distribution of a tested preview and any subsequent pilot involving real infrastructure.

## Stakeholder meetings

Use the [meeting guide](stakeholder-meeting.md) and open the stakeholder demo at /stakeholder-demo.html. The scenarios use fictional data. A mine or industrial meeting is for discovery with site operations, maintenance and safety staff.
