# Upgrade: Project Builder 2.16.0 → 2.17.3 (one package)

**Date:** 2026-12-05. **Update package:** `fm-project-builder-update-2.16.0-to-2.17.3.zip`. It holds the 40 files changed since 2.16.0, including this note. It **replaces** every earlier update after 2.16.0 (2.17.0, 2.17.1, 2.17.2, and the one-package 2.16.0 → 2.17.2 zip): install this one zip instead of those.

Staging's page title says **2.16.0**, so start there:
1. Back up (below).
2. Unzip this over the 2.16.0 install and copy the files over it.
3. Check every file against `MANIFEST.json` (SHA-256).
4. Do the server steps below.

Nothing was deleted. A fresh start can use `fm-project-builder-2.17.3-FULL.zip` instead.

## Read first (owner): updates never overwrite data
HANDOFF §0 rule 9, for this and every update.
1. **Back up the database and file storage before installing.** Keep the backup until the owner confirms.
2. **Never reset, reseed or re-import over live data.** Create the live store with `FMStore.create({ live: true, journal, … })`. Leave **Reset sample data** off the live site. Staging data now holds real entries made Dec 4 (Willow Creek Change Order 2); a reset or re-import would lose them.
3. **New fields get defaults; old records stay as they are.** Added in 2.17.x, never backfilled:
   - change orders added as signed outside the tool (2.17.3): `kind: 'outside'`, `outside: { method, signedOn, enteredBy, enteredOn }`;
   - payments: `by`, `at`, `verified: { by, at }`, `receipt: { how, by, at, to }` (an older payment with no `by` counts as already checked);
   - company setting `priceBook` (HANDOFF §48);
   - estimate lines: `book: true` on lines added from 2.17.0 on;
   - signing requests: `docHtml` while `FM_CONFIG.filesEndpoint` isn't set;
   - `POST /api/projectbuilder/invoices/send` body: `email: { to, subject, text, html }`.
4. **Nothing rewrites existing data.** No line is re-priced, no invoicing math changed, approvals stay valid, contract and agreement wording is unchanged. The only stored value 2.17.2 touches is the store's `today` clock, which only moves forward to the real date.
5. Never delete uploads, signed copies or signing history. If anything seems to need changing existing data, **ask the owner first.**

Every earlier rule still applies: the tool lives at `/projectbuilder`; `/quote` stays live and unchanged; feature flag `fm_phase1`; legacy data (`ns=fm-quotes`) is read-only; styles stay scoped to `.fm-p1`.

## What's in it

| Version | What | Details |
|---|---|---|
| 2.17.0 | New Project asks only for customer and project name; **Invoices & payments** page with second-person verify and receipts; brand-voice emails with the logo; darker sidebar; **Price book**; Estimate **Review** like TJ's; approve the estimate from the contract | `UPGRADE-2.16.0-to-2.17.0.md`, HANDOFF §47–§48 |
| 2.17.1 | Drawing approval of a later saved version; e-sign carries the document (`docHtml`) so the sign page works; email logo always a full web address | `UPGRADE-2.17.0-to-2.17.1.md`, HANDOFF §49 |
| 2.17.2 | **Record payment** refused any date after Nov 5 as "in the future" (saved data kept `today: 2026-11-05`). Store gains `today()`/`setToday()`; the app moves it to the real date on load | `UPGRADE-2.17.1-to-2.17.2.md`, HANDOFF §50 |
| 2.17.3 | **Add a signed change order**: a change order signed outside the tool is added already executed (amount as signed, date signed, signed copy) and goes straight through. A change order marked signed from an uploaded copy keeps its date signed | `UPGRADE-2.17.2-to-2.17.3.md`, HANDOFF §51 |

The four per-version notes are included for detail; this note is the one to follow.

## Server work (all of it, in order)
1. **`phase2-app.js` create line.** Your staging copy has its own line:
   `var store = ST.create({ live: LIVE, seed: SEED, storage: (window.FM_CONFIG && window.FM_CONFIG.storage) || ST.browserStorage('fm_phase2_preview') });`
   The new `preview/phase2-app.js` (2.17.0–2.17.3 add the Price book and Invoices routes, the sign page document and the `setToday` call) must keep **your** create line. Put this directly after it:
   `if (store.setToday) store.setToday(TODAY);`
   Keep `live-boot.js` as it is (it gives `FM_SAMPLE.today` as today in Denver).
2. **Invoice email** (2.17.1): `POST /api/projectbuilder/invoices/send` now carries `email: { to, subject, text, html }`. Send that subject, text and HTML as they are. Without `email` (an older page), keep today's behavior with the full logo address.
3. **Logo address** (2.17.1): on staging, `https://tools.fremontmakers.com/assets/fm-project-builder-2-staging/assets/brand/fm-tagline-juniper.png`. Optionally set `FM_CONFIG.logoUrl` to the final live address. Any other email the server sends should use a full address too.
4. **Still open, not needed for this install:** file store for e-sign (§32, `FM_CONFIG.filesEndpoint`; `docHtml` covers it until then); serve the public sign page only its one request before go-live; Wholesale Cabinets inbox §46; sales tax §42; the journal; the CSP.

## Tests
Run every file in `tests/` with node. Expect **34 files, 346 tests, all passing**. Changed counts since 2.16.0: `pricebook` 6 (new), `signed-elsewhere` 7 (new), `closeout` 11, `emails` 7, `invoicing` 8, `steps` 5, `store` 20.

## Checks after installing (staging)
- [ ] Your page title (set on your side; it says 2.16.0 today) says **Project Builder 2.17.3**.
- [ ] Existing jobs, payments, invoices, files and Job P&L numbers are unchanged, and no estimate line changed its markup.
- [ ] Willow Creek (FM-2609-276) › Change orders still shows **Change order 2, $451.70** (entered Dec 4) and Change order 1.
- [ ] Willow Creek › Invoices › Invoice 2 › **Record payment** with a date of 2026-12-01 is accepted (open the form and check; don't save it — the owner records the real check). A date after today is still refused and names today's date.
- [ ] Company → Price book opens; Invoices & payments opens.
- [ ] A signed job › Change orders shows **Add a signed change order** beside **New change order**; pressing **Add it as signed** with nothing filled in lists what's missing. Don't save one on a real job.
- [ ] Send a test signing link to yourself and open it in a private window: the document shows and **Start** works.
- [ ] Send a test invoice email to yourself: the logo shows.
- [ ] The release notes page shows 2.17.3, 2.17.2, 2.17.1 and 2.17.0 at the top, newest first.
