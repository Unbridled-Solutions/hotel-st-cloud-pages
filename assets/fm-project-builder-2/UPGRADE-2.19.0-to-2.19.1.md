# Upgrade: Project Builder 2.19.0 → 2.19.1

**Date:** 2026-12-21. **Update package:** `fm-project-builder-update-2.19.0-to-2.19.1.zip` (changed files since 2.19.0). If 2.19.0 is not installed, use the FULL zip instead.

What changes (owner-approved fixes from the Dec 13 review, `HANDOFF.md` §55):
- **Supplier quotation PDFs read every line**, including a SKU that wraps onto two lines (Braddy's Delilah House quotation #2026123018: 14 lines, $3,799.02, read 13 on 2.19.0). A short read can't be added by accident: the review offers **Add the missing line** first, and adding short is a deliberate "Add 13 lines anyway ($32.21 short)" with a second confirm.
- **Dashboard and Deposits due count only issued invoices on signed jobs.** Unsigned quotes show separately as "Quotes out: $X, not owed yet". Jobs imported from the old tool count as issued.
- **Confirm deposit received needs a verified payment.** Until then: "Deposit recorded, waiting for verification by someone else", and the factory order stays locked. Full access can override under **More**, with a reason that is logged.
- **One status:** "Paid, waiting for verification" everywhere; Next up never says "Collect…" on a $0 balance.
- **Reconcile** flags payments with no check number or reference, and unverified payments.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, never delete uploads or signing history, ask the owner before touching existing data. 2.19.1 stores nothing new except `history[].override` when someone uses the override. Existing jobs read as before; nothing is rewritten on load. **The existing Delilah House job is not fixed by this update**; the owner has Kristy start a fresh project instead (see Checks).

## Install
1. Back up, then copy the files in this zip over 2.19.0.
2. Check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c).
3. **Cache:** the live page already uses `?v=2191`, so use a new value, e.g. `?v=21911`, on these script tags: `fm-phase2-supplierpdf.js`, `fm-phase2-books.js`, `fm-phase1-ledger.js`, `fm-phase2-steps.js`, `fm-phase2-invoicing.js`, `fm-phase2-store.js`, `phase2-app.js`, `phase2-flows.js`, `phase2-invoicing.js`. Leave the others.
4. Update the version in your page title to **2.19.1**.

## Changed files
`src/fm-phase2-supplierpdf.js`, `src/fm-phase2-books.js`, `src/fm-phase1-ledger.js`, `src/fm-phase2-steps.js`, `src/fm-phase2-invoicing.js`, `src/fm-phase2-store.js`, `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-invoicing.js`, `tests/books.test.js`, `tests/ledger.test.js`, `tests/steps.test.js`, `tests/invoicing.test.js`, `tests/store.test.js`, `tests/supplierpdf.test.js`, new `tests/fixtures/braddy-delilah-quotation.js`, plus `MANIFEST.json`, `HANDOFF.md` (§55), `RELEASE-NOTES.md` and this note.

## Server work
None. Nothing new is loaded from outside.

## Tests
Run every file in `tests/` with node. Expect **34 files, 378 tests, all passing**. They passed under JavaScriptCore where this was built; Node couldn't run there, so please run them under Node and report the result.

## Checks after installing
- [ ] Page title says **Project Builder 2.19.1**; existing jobs, contracts and invoices are unchanged.
- [ ] **Dashboard:** "Coming due in 14 days" says "Signed jobs only · Quotes out: $X, not owed yet". No unsigned quote is listed as overdue or as "Deposit needed".
- [ ] **Deposits due** lists only invoices on signed jobs, with the "Quotes out … not owed yet" line under the list.
- [ ] **Reconcile:** a payment with no check number shows "has no check number"; an unverified payment shows "isn't verified yet".
- [ ] On a test job: record the deposit as one person. Next up says "Deposit recorded, waiting for verification by someone else", the invoice reads "Paid, waiting for verification", and the factory order stays locked. Verify it as a second full-access person: Next up says "Deposit paid and verified. Confirm it to unlock the factory order".
- [ ] **More › Confirm deposit received before it's verified…** asks for a reason, and Activity logs the name and reason. Void the test job afterwards.
- [ ] **Owner acceptance:** Kristy starts a fresh **Delilah House** project and uploads quotation #2026123018: all **14** SKUs come in (including SPRAYPAINT-VDH 1 × $32.21), adding up to **$3,799.02**.
- [ ] The release notes page shows 2.19.1 at the top.
