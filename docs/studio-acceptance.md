# sankofa-water-pwa acceptance through bEtaMobiX

Track remaining work in [issue #25](https://github.com/Sankofa-Digital-Studio/sankofa-water-pwa/issues/25). The input to this integration is [PR #24](https://github.com/Sankofa-Digital-Studio/sankofa-water-pwa/pull/24) at `d3b3ae5182dfc23055e15f58f91913d17db09821`. Record the exact deployed integration revision separately before testing.

The guided repair branch includes #23. Retain #12 for reconciliation of its remaining material. The email callback test checks the visible error message independently from the Next.js route announcer.

## Verification

Run Jest and the browser tests with synthetic fixtures. Check /try and /demo.html, returned evidence, offline recovery, separate profiles and the signed-out /field redirect. Test live PKCE only with a separately authorized isolated account.

## Evidence and status

Open bEtaMobiX Custom Test Studio and use Import test cases at `/intake/index.html`. Use a current, repository-qualified manifest. Keep CI reports and the 24-case acceptance plan in separate sessions. The project runners execute automated checks. Studio imports their reports locally.

Use an authorized wireless Studio session on the phone. Record case ID, source, tested SHA, route, device model, browser and OS version, UTC time, outcome and redacted evidence. Never include secrets or private records. Leave unperformed checks pending. Export with filters cleared before switching sessions or closing the browser.

Physical acceptance remains open. A passing build does not establish release readiness.
