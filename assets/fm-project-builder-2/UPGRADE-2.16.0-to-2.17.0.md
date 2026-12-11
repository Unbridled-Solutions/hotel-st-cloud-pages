# Upgrade: Project Builder 2.16.0 → 2.17.0

**Date:** 2026-11-21. **Update package:** `fm-project-builder-update-2.16.0-to-2.17.0.zip`. It holds the 29 files changed since 2.16.0, including this note.

1. Start from 2.16.0. If you haven't installed 2.16.0 yet, install `fm-project-builder-update-2.10.0-to-2.16.0.zip` (sent Nov 20) first, then this one.
2. Copy these files over it.
3. Check them against `MANIFEST.json`.

Nothing was deleted. A fresh start can use `fm-project-builder-2.17.0-FULL.zip` instead.

## Read first (owner): updates never overwrite data
This applies to this update and every update after it. The full rule is HANDOFF §0 rule 9.
1. **Back up the database and file storage before installing.** Keep the backup until the owner confirms.
2. **Never reset, reseed or re-import over live data.** Create the live store with `FMStore.create({ live: true, journal, … })`. Leave **Reset sample data** off the live site.
3. **New fields get defaults; existing records stay as they are.** 2.17.0 adds these, and never fills them in on old records:
   - on payments: `by` and `at` (who recorded it, when), `verified: { by, at }` and `receipt: { how, by, at, to }`. An older payment with no `by` counts as already checked, so nothing old shows as "to verify".
   - company setting **`priceBook`** (Full access only, logged; shape in HANDOFF §48). None saved means the suggested markups and the default 28% target / 20% minimum margin.
   - on estimate lines: **`book: true`** on lines added from 2.17.0 on, meaning the markup came from the price book. Missing means an older line.
4. **Nothing in 2.17.0 rewrites existing data.**
   - **No line is re-priced.** Lines already on a job keep their markup; only new lines take the price book's markup. Priced-line math is unchanged: unit price = unit cost × (1 + markup).
   - **No invoicing math changed.** Amounts, the tax split, balances and due dates are untouched. Verify and receipt only add their own fields.
   - The estimate approval fingerprint is unchanged, so existing approvals stay valid.
   - Contract and Customer Sales Agreement legal wording is unchanged.
5. Never backfill an approval onto a signed job. Never delete uploads, signed copies or signing history.
6. If anything seems to need changing existing data, **ask the owner first.**

Every earlier rule still applies:
- The new tool lives at `/projectbuilder`.
- `/quote` stays live and unchanged.
- The feature flag is `fm_phase1`.
- Legacy data is read-only.
- Styles stay scoped to `.fm-p1`.

No customer PDFs this time.

## What's in it

| What | Where |
|---|---|
| New Project needs only the customer and a project name; signer, email, address and install date wait until the contract (FMSteps 1.1.0 `missing()`) | HANDOFF §47 |
| **Invoices & payments** page (`#/invoices`, FMInvoicing 1.1.0): what to send, payments to verify by a second person with Full access, receipts, overdue, a trace of every invoice. Close-out (FMCloseout 1.2.0) also waits on verification and the finance package | §47 |
| Every customer email in the brand voice (FMEmails 1.1.0); `compose()` also returns `html` with the logo. Signature: sender, logo, then the shop line under it | §47, §48 |
| Darker sidebar (Juniper Shadow), scoped `.fm-p1` | §47 |
| **Price book** (`#/pricebook`, FMPriceBook 1.0.0): markups by kind of cabinet or part from the SKU, special SKUs, target and minimum margin, seeded from past jobs | **§48** |
| **Estimate Review like TJ's** (FMEstimate 1.1.0 `review(job, rec, { book })`, `CHECK_GROUPS`): approve at the top, margin against the target, grouped checks with fixes, a full lines table; deep link `#/job/<id>/estimate/review` | **§48** |
| **Approve the estimate from the contract's Price and scope step**, so the contract is never stuck | **§48** |

## New files

| File | What |
|---|---|
| `src/fm-phase2-pricebook.js` | `FMPriceBook` 1.0.0, pure: kinds from the SKU, the working book, markup ↔ margin at the manufacturer discount, learning from past jobs, validated changes |
| `preview/phase2-pricebook.js` | The Price book page (Company → Price book) |
| `tests/pricebook.test.js` | 6 tests |

## Changed files

| File | Why |
|---|---|
| `phase2.html` | Loads the two price book scripts; styles for Invoices & payments, the darker sidebar, the new Review and the Price book (all `.fm-p1`) |
| `src/fm-phase2-estimate.js` | 1.1.0: `review()` takes the price book (groups, per-line cost/price/margin/kind/book markup, off-book fixes, target check); `approve()` passes it through |
| `src/fm-phase2-store.js` | `saveSetting('priceBook', { book, text })`, validated, Full access, logged; payments recorded with `by`/`at` |
| `src/fm-phase2-invoicing.js` | 1.1.0: the desk, invoice trace, verify and receipt |
| `src/fm-phase2-closeout.js` | 1.2.0: waits on payments to verify and the finance package |
| `src/fm-phase2-steps.js` | 1.1.0: `missing()` for what's needed before the contract |
| `src/fm-phase2-emails.js` | 1.1.0: brand-voice templates, `html` with the logo, shop line under the logo |
| `src/fm-phase2-sign.js` | Signing emails in the brand voice and signature |
| `src/fm-phase1-docs.js` | One warm line in the handoff packet |
| `preview/phase2-estimate.js` | The new Review (step 4), lines take the price book's markup, Review and approve button |
| `preview/phase2-contract.js` | Approve the estimate from Price and scope |
| `preview/phase2-flows.js` | New Project asks at the right time; the approve blocker links to the Review |
| `preview/phase2-app.js` | Price book and Invoices & payments in the menu and routes |
| `preview/phase2-invoicing.js` | The Invoices & payments page, verify and receipt |
| `preview/phase2-emails.js`, `preview/phase2-sign.js`, `preview/phase2-group3.js` | Brand-voice wording; payments carry who and when |
| `tests/closeout.test.js`, `tests/emails.test.js`, `tests/invoicing.test.js`, `tests/steps.test.js` | Updated and new checks |
| `HANDOFF.md`, `HERMES-LAUNCH.md`, `RELEASE-NOTES.md`, `MANIFEST.json` | §47–§48, Current state, test table, the release notes entry, hashes |

## Server work
- **None new for the price book, the Review or approving from the contract.** All of it runs in the page and saves through the store.
- From §47: when the live email is connected, the payment receipt goes out the same way invoices do (`/api/projectbuilder/invoices/send`). Until then it opens the team's mail app and marks it sent.
- For real email, pass `opts.logoUrl` to `FMEmails.compose` with an absolute URL for `assets/brand/fm-tagline-juniper.png`.
- Everything still open from 2.16.0 stays open (the Wholesale Cabinets inbox §46, sales tax §42, signing endpoints, file storage, the journal, the CSP).

## Tests
Run every file in `tests/` with node. Expect **33 files, 337 tests, all passing** (table in HERMES-LAUNCH.md). New: `pricebook.test.js` 6. Changed counts: `closeout` 11, `emails` 6, `invoicing` 8, `steps` 5.

## Checks after installing (staging)
- [ ] Existing jobs, payments, invoices, files and Job P&L numbers are unchanged, and no estimate line changed its markup.
- [ ] Company → Price book opens with "0 of 12 kinds set by the team"; Keep sets one, and the activity log shows it.
- [ ] A new line on an estimate takes its markup from the price book.
- [ ] Estimate → Review: Approve at the top, margin against the target, grouped checks, the lines table.
- [ ] Contract → Price and scope: **Approve this estimate** works and the contract can continue.
- [ ] Invoices & payments: a payment recorded by one person can be verified only by another with Full access.
- [ ] An email preview shows the sender, the logo, then the shop line.
- [ ] The release notes page shows the 2.17.0 entry at the top.
