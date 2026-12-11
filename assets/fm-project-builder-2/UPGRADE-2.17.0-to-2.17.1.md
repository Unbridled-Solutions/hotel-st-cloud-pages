# Upgrade: Project Builder 2.17.0 → 2.17.1

**Date:** 2026-11-22. **Update package:** `fm-project-builder-update-2.17.0-to-2.17.1.zip`. It holds the 13 files changed since 2.17.0, including this note.

1. Start from 2.17.0 (already on staging). If a server still has 2.16.0, install the 2.16.0 → 2.17.0 update first, then this one.
2. Copy these files over it.
3. Check them against `MANIFEST.json`.

Nothing was deleted. A fresh start can use `fm-project-builder-2.17.1-FULL.zip` instead.

## Read first (owner): updates never overwrite data
This applies to this update and every update after it. The full rule is HANDOFF §0 rule 9.
1. **Back up the database and file storage before installing.** Keep the backup until the owner confirms.
2. **Never reset, reseed or re-import over live data.** Create the live store with `FMStore.create({ live: true, journal, … })`. Leave **Reset sample data** off the live site.
3. **New fields get defaults; existing records stay as they are.** 2.17.1 adds only:
   - **`docHtml`** on signing requests sent from 2.17.1 on, while `FM_CONFIG.filesEndpoint` isn't set: the frozen document the customer signs. Older requests stay as they are.
   - **`email: { to, subject, text, html }`** on the `POST /api/projectbuilder/invoices/send` request body.
4. **Nothing in 2.17.1 rewrites existing data.** No invoicing math changed, no line is re-priced, contract and agreement wording is unchanged.
5. **Never delete uploads, signed copies or signing history.** Signing requests sent before 2.17.1 need to be re-sent by the team (Void or Fix signers, then send again); keep the old ones and their history.
6. If anything seems to need changing existing data, **ask the owner first.**

Every earlier rule still applies: the new tool lives at `/projectbuilder`; `/quote` stays live and unchanged; the feature flag is `fm_phase1`; legacy data is read-only; styles stay scoped to `.fm-p1`.

No customer PDFs this time.

## What's in it (HANDOFF §49)

| Fix | Where |
|---|---|
| Drawing approval: a version saved after the card first showed can be approved in person or by email | `preview/phase2-designs.js` |
| E-sign: the document travels with the request (`docHtml`) until the server file store is connected; the sign page shows the document, its initial boxes and a working Start, or says plainly that it didn't load | `preview/phase2-sign.js`, `preview/phase2-app.js` |
| Email logo: always a full web address (`FMEmails.logoUrl`, 1.1.1); the invoice send carries the finished email; document logos use `FM_CONFIG.logoBase` | `src/fm-phase2-emails.js`, `preview/phase2-emails.js`, `preview/phase2-invoicing.js`, `src/fm-phase1-quote.js` |

## Changed files
`preview/phase2-designs.js`, `preview/phase2-sign.js`, `preview/phase2-app.js`, `preview/phase2-invoicing.js`, `preview/phase2-emails.js`, `src/fm-phase2-emails.js`, `src/fm-phase1-quote.js`, `tests/emails.test.js`, `HANDOFF.md`, `HERMES-LAUNCH.md`, `RELEASE-NOTES.md`, `MANIFEST.json`, and this note. `phase2.html` is unchanged (same fingerprint, 7951b8d6…d21c).

## Server work
1. **Invoice email:** `POST /api/projectbuilder/invoices/send` now carries `email: { to, subject, text, html }`. Send that subject, text and HTML as they are. Its logo is a full address, so it shows in the inbox. Without `email` (an older page), keep today's behavior but use the full logo address.
2. **Logo address:** on staging it's `https://tools.fremontmakers.com/assets/fm-project-builder-2-staging/assets/brand/fm-tagline-juniper.png`. Optionally set `FM_CONFIG.logoUrl` to the final live address. Any other email the server sends (countersign, reminders) should use a full address too.
3. **File store (to finish e-sign properly):** build §32's file storage and set `FM_CONFIG.filesEndpoint`. The page calls `PUT <filesEndpoint>/<key>` (body = the file, logged-in team only) and `GET <filesEndpoint>/<key>`. The public sign page may `GET` only `sign-*` keys for the request its token opens. Until then, `docHtml` covers it.
4. **Privacy, before go-live:** the public sign page loads the whole app and the whole bundle without a login. Serve it only its one request and document.

Everything still open from 2.17.0 stays open (the Wholesale Cabinets inbox §46, sales tax §42, the journal, the CSP).

## Tests
Run every file in `tests/` with node. Expect **33 files, 338 tests, all passing**. Changed count: `emails` 7.

## Checks after installing (staging)
- [ ] Existing jobs, payments, invoices, files and Job P&L numbers are unchanged.
- [ ] On a job with no saved versions, open Elevations, press **Save version**, choose **Approved in person**, and save: it's approved, no error.
- [ ] Send a new contract or drawing approval for signing; open the link in a private window: the document shows, **Start** goes to the first initial box, and initialing works.
- [ ] Re-send the request that didn't work before (Wendy's), without deleting the old one.
- [ ] Send a test invoice email to yourself: the logo shows under the name, the shop line under the logo.
- [ ] The release notes page shows the 2.17.1 entry at the top.
