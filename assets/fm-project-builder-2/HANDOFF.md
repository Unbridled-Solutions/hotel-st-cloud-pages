# Handoff to Hermes: Project Builder Phase 1 + 2

**From:** Fremont Makers (Linds) via Claude · **Date:** 2026-11-21 · **Package version:** 2.17.0

## Current state (2.17.1, Nov 22 2026)

*Rewritten each release, so you don't need the history below. The numbered sections are the detail.*

> **New in 2.11.0 (Nov 6):**
> - **§34: signing in the tool, with a certificate of completion,** plus a guided "sign outside the tool, then upload" path. This replaces Dropbox Sign: the owner put the API on hold ($75/month). Reminders on days 3 and 7, links expire after 30 days.
> - **§32:** supporting documents in the Documents tab, the Braddy change order 1 PDF (VSB30 3 → 2 confirmed by the owner), and change orders for every kind of change (add, swap, return, backorder, damage, our mistake, other).
> - §33: the Dropbox Sign plan, **on hold. Don't build it.**
>
> 27 test files, 289 tests.
>
> **New in 2.11.1 (Nov 9):**
> - **§0 rule 9: updates never overwrite data**, for this and every future update. Back up first, never reset or reseed live data, create the live store with `FMStore.create({ live: true })`.
> - **§35:** the customer's signing page stands alone, with a confirmation and no way into the tool. Change orders get **Upload SKUs** and **Paste SKUs**.
>
> **New in 2.12.0 (Nov 12), §36:** "Need an update?": a button on every page for the team to report problems and ideas, emailed to the owner (same design and email request as TJ's Log & Timber).
>
> **New in 2.13.0 (Nov 19), §37–§41:**
> - Designs library and the customer's design approval before pricing; the step-by-step estimate with approval; New Project can start without cabinets (sketch, design, previous order).
> - The contract builder with the agreement updating beside it; stronger e-signing (welcome, initials on four sections, countersign notices, thank-you pages).
> - Invoices issued on full signature and sent to the customer and to finance (Sara Thorp).
> - Change orders for additional products, the whole order or every house; supplier PDFs read in the browser (text or OCR).
> - Group 2: five project steps with Next up, the Today list, nothing lost on save, search, salesperson, drawing approval.
> - Elevations: drag uppers up and down; Add check #.
>
> 2.12.0 also carries everything from 2.11.0 and 2.11.1, which weren't installed separately.
>
> **New in 2.14.0 (Nov 19), §42:** job costs from supplier invoices (Job P&L uses what was actually paid), the order board, close-out with the handoff packet, review and referrals, and sales tax from the site address (**needs a server endpoint from Hermes**). Assembly labor stays untaxed (owner).
>
> **New in 2.15.0 (Nov 19), §43:** from the owner's review of 2.14.0: **Start: + Project / + Design** at the top of the menu, click anywhere on a row to open it, the design (3D view) on a project's Overview, new change orders open at the top, **emails to the customer** (ten templates suggested at each step, editable under Company → Email templates), and the order board says how to fix a blocked move. No new server work. 29 test files, 305 tests.
>
> **New in 2.16.0 (Nov 20), §44–§46:**
> - **§44:** from the owner's review of 2.15.0: change orders end in **Finalize**, then Download the invoice and Get it signed; who signs is fixed in place, with **Fix a mistake** to pull a request back; invoices and change orders look like the original Fremont Makers change order, with lines grouped by color; **cabinet colors** from fremontmakers.com/catalog (`FMColors`, company setting `cabinetColors`).
> - **§45:** shipping, receiving and damage claims (Phase A): a Shipping tab on every job, reading Wholesale Cabinets emails, receiving on a phone with the 5-day window, claims with a printable packet, the Shipping page. Jobs gain `supplierOrders` and `claims`.
> - **§46:** **the Wholesale Cabinets inbox.** Emails forwarded from hello@fremontmakers.com to fremontmakers@gmail.com go on their jobs. The page side is done (`FMMailIn`); **the server work is yours**: read that inbox through the Gmail API every 5 minutes and run each message through `FMMailIn.ingest` → `store.addMailIn` → `autoFile`/`file`. Steps in §46 "Server work".
> - Additive only: new company data `mailIn` and the setting `cabinetColors`; nothing existing is rewritten. 32 test files, 325 tests.
>
> **New in 2.17.0 (Nov 21), §47–§48:**
> - **§47:** New Project needs only the customer and a project name (signer, address and install date wait until the contract); **Invoices & payments** like TJ's, with payments verified by a second person and receipts; every customer email rewritten in the brand voice, signed with the logo; a darker sidebar.
> - **§48:** the **price book** (Company → Price book, `FMPriceBook`, setting `priceBook`): markups by kind of cabinet or part, special SKUs and the target and minimum margins, seeded from past jobs. The estimate's **Review** now looks like TJ's (approve at the top, margins against the target, grouped checks with fixes, a full lines table), and the estimate can be **approved from the contract's Price and scope step**. The email signature is now name, logo, then the shop line.
> - Additive only: new payment fields `by`/`at`/`verified`/`receipt`, the setting `priceBook`, and the line flag `book`. No priced line is re-priced; no invoicing math changed. No new server work beyond §47's receipt email. 33 test files, 337 tests.
>
> **New in 2.17.1 (Nov 22), §49:** three fixes from staging.
> - **Drawing approval:** saving a version after the approval card first showed no longer blocks **Approved in person / by email** with "Save the design as a version first".
> - **E-sign on staging:** the frozen document now travels with the signing request (`docHtml`) until the server file store is connected (`FM_CONFIG.filesEndpoint`), so the customer's page shows the document, its initial boxes and a working **Start**. Requests sent before 2.17.1 must be **re-sent**.
> - **Email logo:** the logo in every email is a full web address (from `FM_CONFIG.logoUrl` or `logoBase`), and the live invoice send now carries the finished email (`email: { to, subject, text, html }`). The sign page's logo uses `logoBase` too.
> - Additive only. Server work: send the `email` the page provides; build `filesEndpoint` (§49). 33 test files, 338 tests.


- **What this is:** a new Project Builder: Phase 1 quote and ledger math, plus the Phase 2 app `phase2.html`. **Nothing is live.** Follow `HERMES-LAUNCH.md`.
- **Where it goes (owner, Nov 5):**
  - The new tool goes at **`tools.fremontmakers.com/projectbuilder`**, behind the `fm_phase1` flag.
  - The existing tool **stays live at `/quote`, unchanged**. It becomes "do not use" for the team from the switch-over day.
  - See `HERMES-LAUNCH.md` §0.
- **Real data (new in 2.10.0, §31):**
  - `src/fm-phase2-legacy.js` (`FMLegacy.read`) reads the old tool's real cloud bundle: the project list, one record per project, builder-order houses as their own records, payments in slots 1–3, change orders inside the job.
  - Tested on a Nov 5 copy, it gives the same jobs, balances and gross profit the package was built on.
  - It replaces the guessed field names in §4.
- **Company books:**
  - Job P&L with every charge broken out, and net cabinet cost (§30).
  - **New: Company P&L and Balance sheet**, carried over from the old tool with the owner's numbers. Only Full access can edit them, and every change is logged (`src/fm-phase2-company.js`, §31).
- **Data brought up to Nov 5:**
  - Penrose invoice 3 was paid Nov 4 (check 2980).
  - Willow Creek change order 1's invoice was paid Oct 28 (check 5568).
  - That change order's real cost is $5,388.73.
  - The Penrose supplier refund means the shop absorbed $62.91.
- **Screens:**
  - **Sidebar:** Projects (All projects, Elevations, Customers, Field measure); Company books (Dashboard, Pipeline, Deposits due, Reconcile, Job P&L, Company P&L, Job balances, Balance sheet, Reports & exports); Company (Users).
  - **Elevations** have Elevation / Layout / 3D views, and can be sketched without SKUs (§30).
- **Pricing:**
  - Set per job, never per customer: 35% markup · 12% discount off cost · 2% G&A · 7.9% tax · 50/50.
  - Assembly is hours × $20.50.
  - Change orders can have their own pricing (§29).
- **Contracts:**
  - Every packet prints the full approved Customer Sales Agreement.
  - The deposit is due on signing.
  - Elevations can go out marked preliminary.
  - The schedule can be adjusted after signing (§29).
- **Server work still to do (yours):** sign-in and access levels, the shared database, file storage with SHA-256, the supplier PDF import, the public signing page (§34, §35), the "Need an update?" email (§36), the sales tax lookup (§42), field-measure sync, and **locking the old tool's open data address** behind sign-in (`HERMES-LAUNCH.md` §0, §2).
- **Tests:** 28 files, 298 tests, all passing (`HERMES-LAUNCH.md` §1).
- **Waiting on the owner:**
  - Tayler's email
  - the accountant: sales tax on lump-sum bid pages, the Balance sheet's $100,000 difference, loan principal on the P&L
  - the field measure defaults (§24)
  - the switch-over day
- **Since 2.9.0:** see `UPGRADE-2.9.0-to-2.10.0.md`, §30 and §31.

> **Start here: `HERMES-LAUNCH.md`.** Nothing is live yet (owner, Oct 28): Phase 1 and Phase 2 launch together, beside the existing tool. The launch guide lists the order of work.
>
> **2.0.0 adds the Phase 2 app** (`phase2.html`): sidebar with Projects and Company Books; All projects; a job page with tabs; New Project, change order and contract flows; payments; and six books pages designed fresh (Dashboard, Pipeline, Deposits due, Reconcile, P&L, Balance sheet). New: `src/fm-phase2-store.js`, `src/fm-phase2-books.js` (+12 tests), `preview/phase2-app.js`, `preview/phase2-flows.js`. Documents now show only the "making freedom" logo and leave more room above the initials line. See **§22**.
>
> **1.10.0 lets you open invoices, the contract packet and attached files from a job** (owner request). New `src/fm-phase1-docs.js` (`window.FMDocs`, 8 tests): invoice pages (share of the current total, due, paid with check #, PAID stamp), payment schedule, contract packet (summary, schedule, invoices, quote pages; bid jobs print the lump-sum page), all with the logo top left. Print styles added to `src/fm-phase1-print.css`. The preview has Open buttons and an in-page viewer with Print. See **§21**.

> **1.5.5 also records owner question 4:** factory order and delivery dates are filled in but treated as changeable estimates; nothing is automated off them. See **§8, question 4**. **And question 6:** new quotes use the corrected math (§12).
>
> **1.9.1 puts every Penrose SKU on the Braddy job** (owner request, from the 8:34 PM recording): all 18 lines verified against the quote screen, assembly $40 × 16 h, and the two cabinets Change Order 1 removed. Preview and test data only (`preview/braddy-penrose-order.js`, `preview/app.js`, `preview.html`, `tests/braddy.test.js` now 9); no shipped code changed. See **§14**.
>
> **1.9.0 uses the official Fremont Makers logo** (owner-supplied, recolored to the palette): `assets/brand/` has the F/M mark, the full "ESTD 2019" logo, the name with "making freedom", and the name alone, each in Juniper Shadow (#243A32) and Canyon Cream (#EFE8DA), trimmed to the artwork. Printed documents use the Juniper mark + lockup; screens use `.fmp1-logo` (theme CSS), which turns Juniper on Paper and Cream on Dark by itself. **Phase 1 files changed: `src/fm-phase1-quote.js` (1.4.2), `src/fm-phase1-print.css`, `src/fm-phase1-theme.css`, plus the new `assets/brand/` folder.** Redeploy those and serve `assets/brand/` next to `src/`. See **§20**.
>
> **1.8.1 puts the Fremont Makers logo top left on the Final Job Quote** (owner request): the F/M mark plus "FREMONT MAKERS · making freedom", where only the words were printed before. **This changes two shipped Phase 1 files: `src/fm-phase1-quote.js` (1.4.1, new `logoHTML`) and `src/fm-phase1-print.css`.** Redeploy both; nothing else changes. Every other customer document should use the same `logoHTML`. See **§12, Print layout**.
>
> **1.8.0 adds the Phase 2 change order flow** (from the owner's 8:57 PM recording): a Change orders tab on the job in four steps, whole-order PDFs split by color, adding never lowers a quantity, wrong-color cabinets flagged, priced with the job's own settings, nothing preselected, and **each change order gets its own invoice** (question 2, decided). `src/fm-phase2-changeorder.js` 0.2.0 (14 tests), `docs/change-order-flow.html`. Phase 2 only; no Phase 1 code changed. See **§19**.
>
> **1.7.0: owner decided question 7.** Bid-priced jobs print a lump-sum page (quantities, no prices, one agreed price); Penrose comes over at its signed total with one internal grandfathered line. New: `src/fm-phase2-bid.js`, `tests/bid.test.js` (6). Updates the New Project prototype's "Priced by bid" option. Phase 2 only; no Phase 1 code changed. See **§18**.
>
> **1.6.0 adds the Phase 2 plan for courtesy change orders** (no charge to the customer, cost absorbed by the shop, still on paper). From the owner's 8:34 PM recording of Penrose Change Order 1. New: `src/fm-phase2-changeorder.js`, `tests/changeorder.test.js` (8), and CO 1 in the Penrose data. Corrects §14 finding 2 and narrows owner question 8. Phase 2 only; no Phase 1 code changed. See **§17**.
>
> **1.5.5: supplier quote import lives only in the New Project flow and the change order flow** (owner decision), built once and shared, with no standalone Import Supplier Quote button. Handoff only; no code changed. See **§15, "Importing supplier quotes"**.
>
> **1.5.4: owner decided question 11.** Deposit due on signing, last payment at install, payments between spread evenly (already how `defaultDueDates` works). All owner questions for the contract flow (9–12) are now decided. Handoff only; no code changed. See **§16**.
>
> **1.5.3: who signs for Fremont Makers is picked per job, and question 12 is decided (upgrade the Dropbox Sign plan).** Each job stores `fmSigner` (name, email), chosen from the owner's list of approved signers; the ready check blocks a missing or unapproved signer, and the request, the frame and paper uploads all use that person (`src/fm-phase2-contract.js` 0.4.0-phase2, 22 tests). See **§16**.
>
> **1.5.2: owner decided question 10.** Fremont Makers countersigns every contract, after the buyer. `signatureRequest` now refuses to build a request without the company signer, and a paper upload needs the countersignature confirmed (`src/fm-phase2-contract.js` 0.3.0-phase2, 21 tests). The company signer's name and email are still to come from the owner. See **§16**.
>
> **1.5.1: owner decided question 9.** A job becomes Contracted only when everyone has signed, in Dropbox Sign or by uploading a wet-signed copy. Adds `recordPaperSigned` to `src/fm-phase2-contract.js` (now 0.2.0-phase2), 4 more tests (20), and the paper upload to the prototype. Phase 2 only; no Phase 1 code changed. See **§16, "Signed on paper"**.
>
> **1.5.0 adds the Phase 2 plan for contracts and e-signature with Dropbox Sign (HelloSign)**, including opening Dropbox Sign in a frame inside the job. New: `src/fm-phase2-contract.js`, `tests/contract.test.js` (16), `docs/contract-esign-flow.html`. Phase 2 only: nothing new ships in Phase 1, and no Phase 1 code changed. See **§16** and owner questions 9–12 (9 now decided).
>
> **1.4.1 adds the approved Phase 2 plan for the New Project flow** (five steps on one page, pricing set on each job, never per customer). Documentation and a reference prototype only (`docs/new-project-flow.html`); no Phase 1 code changed, nothing new ships. See **§15**.
>
> **1.4.0 adds the Braddy Builders · Penrose contract (FM-2609-314) and attaches the signed contracts to both jobs.** Every Penrose SKU, invoice and the Oct 9 supplier order are in `preview/braddy-penrose-order.js`; the quote module now handles "no charge" lines and a fixed assembly amount; each job in the preview has a Documents panel. The Penrose quote has a $2,188.06 gap and an unrecorded total change. See **§14**. No ledger, activity or theme logic changed.

> **1.3.1 (after Phase 1 went live) adds the Paper / Dark switch:** a two-button switch at the top of Phase 1 screens. Paper is the Canyon Cream background; Dark is now the Juniper Shadow green (#243A32) instead of near-black. See **§13**. Changed files: `src/fm-phase1-theme.css` (dark colors + switch styles), new `src/fm-phase1-theme-toggle.js`, new `tests/theme.test.js`, and the two preview pages. No ledger, pricing or quote logic changed.

> **1.3.0 fixes the customer-facing Final Job Quote:** every printed number now adds up (unit × qty, lines → Cabinets, summary → total), the manufacturer discount no longer shows a misleading "12%", and each house fits on one letter sheet (the packet drops from 27 sheets to one per page). Signed totals are kept, with any difference of a few cents shown as a rounding line. See **§12**. This replaces the packet guidance in §11.

> **1.2.0 adds the full Willow Creek order:** all 10 houses, 154 SKU lines, with unit cost, markup %, sell, manufacturer discount, assembly (rate × hours), G&A and tax, plus a pricing module that reproduces the signed contract to the cent. See **§11**.

> **1.1.0 adds Phase 1.1: activity timeline and audit trail** (team notes, factory delays, shipped/delivery/customer updates, tracked payment-schedule changes with owner approval, append-only hash-chained log). See **§10**.
> **⚠ Prerequisite for §10:** each employee must sign in, and the log must be stored on a **shared server database**. Today the Project Builder keeps its data in one browser's IndexedDB, where "who did it" can't be trusted and notes wouldn't reach other computers. Confirm with the owner how logins and a shared database will work before building §10. The ledger (§2) has no such dependency and can ship first.
>
> **1.0.1 change:** Invoice shares are measured against the **current contract total** (original + counted change orders), per the owner's decision. See §2, row 4.
**Target:** `tools.fremontmakers.com/projectbuilder` (owner, Nov 5), beside the existing Project Builder at `tools.fremontmakers.com/quote`, which stays live and unchanged.

---

## 0. Rules (read before anything else)

The existing Project Builder is in daily use and **must not be overridden, replaced, or changed in behavior.** Phase 1 ships *beside* it.

1. **Additive only.** Do not edit, rename, or delete any existing file, route, component, stylesheet, or data store of the current tool.
2. **Separate route.** Mount the new Project Builder at **`/projectbuilder`** (owner, Nov 5; it replaces the earlier suggestion `/project-builder/`). The current tool's URLs (`/quote`, `/contract`, `/elevation`, `/sales-agreement`) keep working exactly as today and are never redirected. From switch-over the team stops using `/quote` (do not use), but it stays up (`HERMES-LAUNCH.md` §0).
3. **Feature flag, off by default.** Phase 1 is reachable only when `fm_phase1=on` (env var or per-user setting). Turning the flag off must leave the site exactly as it is now.
4. **Read-only on legacy data.** Phase 1 reads the existing project records and never writes to them. The ledger never mutates its inputs; test `adapter never mutates legacy records` enforces this.
5. **Separate storage.** Anything Phase 1 saves (change-order links, stage history) goes in a **new** store named `fm_phase1`, keyed by legacy job code. Never write to the current tool's IndexedDB/database.
6. **Scoped styles.** All CSS is under `.fm-p1` with `--fmp1-*` variables. Don't add global rules, and don't load the theme on current-tool pages.
7. **Nothing is deleted.** A change order that was saved as its own project is *linked* to its parent in `fm_phase1`. The original record stays where it is.
8. **Owner sign-off before the flag is turned on for anyone but Linds.**
9. **Updates never overwrite data (owner, Nov 9; applies to every future update).** Live jobs, payments, change orders, documents, signatures, users and company books are the team's records. Installing a package changes code only.
   - **Back up the database and file storage before every update**, and keep the backup until the owner confirms the update is good.
   - **Never reset, reseed or re-import over live data.** `FMStore.seed`, the sample files (`preview/sample-data.js`, `willow-creek-full-order.js`, `braddy-penrose-order.js`, `company-books.js`) and `tests/fixtures/` are for the preview, the tests and the one-time first import only. Create the live store with `FMStore.create({ live: true, … })`: it skips the preview's seed corrections (`upgrade()`) and refuses **Reset sample data**. Don't show that button on the live site.
   - **New fields are added, never replaced.** If a release needs a data change, add the new field with a default and leave existing values alone. If the release says an existing record should change (a correction the owner made), make that change through the tool as a logged edit with the owner's OK. Never write it straight to the database.
   - **Uploaded files, signed copies, certificates and signing events are never deleted or replaced.** "Remove" hides a file and keeps it.
   - **The old tool's data stays read-only** (rule 4).
   - If an update seems to need changing or removing existing data, **stop and ask the owner first.**

If any step below seems to require breaking a rule, stop and ask the owner.

---

## 1. What's in this package

| Path | What it is | Ships? |
|---|---|---|
| `src/fm-phase1-ledger.js` | All Phase 1 rules as pure functions. UMD: `require()` in Node, `window.FMPhase1` in a browser. No DOM, storage, or network. | **Yes** |
| `src/fm-phase1-activity.js` | Phase 1.1 activity timeline and audit trail. Pure functions; depends on the ledger. `window.FMActivity` in a browser. | **Yes** (§10) |
| `src/fm-phase1-theme.css` | Colorado palette, scoped to `.fm-p1`. Light + dark. | **Yes** |
| `tests/ledger.test.js` | 23 tests, no dependencies. `node tests/ledger.test.js` | CI |
| `tests/activity.test.js` | 13 tests. `node tests/activity.test.js` | CI |
| `src/fm-phase1-pricing.js` | House pricing (cost × markup, mfr discount, assembly, G&A, tax), matching the current tool's math. `window.FMPricing`. | **Yes** (§11) |
| `preview/willow-creek-full-order.js` | Every Willow Creek SKU by house, with cost, markup and the contract's printed figures. | Test fixture / import seed |
| `tests/pricing.test.js` | 11 tests. `node tests/pricing.test.js` | CI |
| `src/fm-phase1-theme-toggle.js` | Paper / Dark switch: applies `data-fm-theme` to a `.fm-p1` element and remembers the choice under its own key. `window.FMTheme`. | **Yes** (§13) |
| `tests/theme.test.js` | 5 tests. `node tests/theme.test.js` | CI |
| `src/fm-phase1-quote.js` | Final Job Quote math where every printed number adds up, signed-total reconciliation, printed-math checker, and the customer document renderer. `window.FMQuote`. | **Yes** (§12) |
| `src/fm-phase1-print.css` | One-house-per-letter-sheet layout for the quote document, scoped to `.fm-p1-doc` (plus a global `@page`, so load it on Phase 1 print pages only). | **Yes** (§12) |
| `tests/quote.test.js` | 15 tests, run against all five Willow Creek models. `node tests/quote.test.js` | CI |
| `preview/braddy-penrose-order.js` | Braddy Penrose: every SKU, invoices, supplier order, and the source-document list (with checksums) for both jobs. | Test fixture / import seed (§14) |
| `tests/braddy.test.js` | 9 tests. `node tests/braddy.test.js` | CI |
| `quote-preview.html`, `preview/quote-preview.js` | Quote check demo: each signed house quote's errors next to the corrected letter-size document. | Reference |
| `preview.html`, `preview/app.js` | Working demo of the Phase 1 screens on sample data. Use as the UI reference. | Reference |
| `preview/sample-data.js` | Records copied from the Oct 27 recording, in a **guessed** legacy shape (see §4). | Test fixture |
| `src/fm-phase2-contract.js` | Phase 2 contract logic: ready check, invoice dates and amounts, Dropbox Sign request bodies, frame options, callback events → job status. `window.FMContract`. | Phase 2 (§16), don't ship yet |
| `tests/contract.test.js` | 22 tests. `node tests/contract.test.js` | CI |
| `src/fm-phase2-sign.js` | Signing in the tool: requests, consent, signatures, reminders, expiry, signing outside the tool, the certificate of completion. `window.FMSign`. | Phase 2 (§34) |
| `preview/phase2-sign.js` | Contract tab signing card, change order signing block, the signing page `#/sign/<link>`. | Preview (§34) |
| `tests/sign.test.js` | 15 tests. `node tests/sign.test.js` | CI |
| `docs/change-order-flow.html` | Phase 2 change order flow proposal with a working prototype on Penrose. | Reference (§19), don't ship |
| `src/fm-phase2-changeorder.js` | Phase 2 change orders: the flow (merge, color check, whole-order split, pricing with the job's settings, own invoice; §19) and courtesy change orders (real cost, absorbed cost, owner approval, customer page without costs; §17). `window.FMChangeOrder`. | Phase 2 (§17), don't ship yet |
| `tests/changeorder.test.js` | 14 tests. `node tests/changeorder.test.js` | CI |
| `src/fm-phase2-bid.js` | Phase 2 bid pages (lump sum, no prices) and grandfathered signed totals for jobs brought over. `window.FMBid`. | Phase 2 (§18), don't ship yet |
| `tests/bid.test.js` | 6 tests. `node tests/bid.test.js` | CI |
| `docs/contract-esign-flow.html` | Phase 2 contract and e-sign proposal with a working prototype (Dropbox Sign simulated). | Reference (§16), don't ship |
| `docs/new-project-flow.html` | Approved Phase 2 New Project flow: findings, the five steps, and a working prototype that prices Penrose with `src/fm-phase1-quote.js`. Open through a static server from the package root. | Reference (§15), don't ship |
| `assets/brand/fm-{mark,full,tagline,wordmark}-{juniper,cream}.png` | Official Fremont Makers logos, recolored to Juniper Shadow and Canyon Cream, trimmed (§20). | **Yes** (serve next to `src/`) |
| `src/fm-phase1-docs.js` | Customer documents opened from a job: invoice, payment schedule, contract packet, bid quote page. `window.FMDocs`. Depends on the ledger and quote modules. | **Yes** (§21) |
| `tests/docs.test.js` | 9 tests. `node tests/docs.test.js` | CI |
| `HERMES-LAUNCH.md` | The launch guide: what to build, in what order, for Phase 1 + 2. | Read first |
| `phase2.html`, `preview/phase2-app.js`, `preview/phase2-flows.js` | The Phase 2 app preview: the screen reference for everything in §15–§22. | Reference |
| `src/fm-phase2-store.js` | Phase 2 data store: starts from legacy records (read-only), attaches change orders, pluggable storage, logged changes, payments. `window.FMStore`. | **Yes** (§22) |
| `src/fm-phase2-books.js` | Company Books: dashboard, pipeline, deposits due, reconcile, P&L, balance sheet. `window.FMBooks`. | **Yes** (§22) |
| `tests/books.test.js`, `tests/store.test.js` | 6 + 6 tests. | CI |
| `MANIFEST.json` | File list with SHA-256 checksums. | — |

Hosted preview: https://claude.ai/artifact/KuXs8ucoLNU8SkyjimgVcq (private; the owner can share it). It's the same files as `preview.html`. You can also open `preview.html` locally through any static server.

---

## 2. What Phase 1 changes

| # | Problem today | Phase 1 behavior | Function |
|---|---|---|---|
| 1 | Change Order 1 (+$8,740.71) never reaches Willow Creek's contract total. The job still reads $72,147.34. | Signed, invoiced, and paid COs add to the contract. Draft, sent, and void COs don't. | `contractSummary` |
| 2 | The CO is saved as its own **Proposed** project ("Willow Creek Change Order 10/23/26", FM-2610-475), which inflates Proposed and understates Contracted. | Detect COs saved as projects, propose a parent, and let the owner attach them. Once attached, the record is hidden from Phase 1 lists. | `detectLegacyChangeOrders`, `attachChangeOrder` |
| 3 | The packet's model totals are a penny off from the app's (e.g. San Luis $12,171.93 vs $12,171.94). | A model total is the sum of its house totals, and the packet must print the same values. | `modelTotals`, `compareModelTotals` |
| 4 | Invoices labeled "50%" don't match their amounts, and nothing shows what share of the job each invoice covers. | Show every invoice's real share of the **current contract total** (original + signed/invoiced/paid COs). Change-order invoices use the same basis, so a job's shares add up to 100% when billing matches the contract. Flag labels that disagree by more than 0.25 points. Draft, sent, and void COs don't change the basis. | `invoicePercent` |
| 5 | Status is a set of radio buttons, so one click can send a signed job back to Proposed. | Stage moves forward through actions that each need a date (or a reason). Guards block impossible moves. Contracted jobs lock line items. | `availableActions`, `applyAction`, `canEditLineItems` |

Stages: Quote → Contract signed → Deposit paid → Factory order placed → Delivered → Final payment → Complete, plus Lost.
Backward moves are limited to **Void contract** (only when no payments exist) and **Reopen quote** (from Lost). Both require a reason and are logged.

### Expected numbers (sample data, today = 2026-10-27, after attaching the CO)

| Figure | Current tool | Phase 1 |
|---|---|---|
| Contracted | $83,120.45 | **$91,861.16** |
| Proposed | $8,740.71 | **$0.00** |
| Outstanding balance | not shown | **$47,767.46** |
| Overdue | not shown | **$8,740.71** (CO 1 invoice, due Oct 26) |
| Willow Creek current total | $72,147.34 | **$80,888.05** = 72,147.34 + 8,740.71 |
| Willow Creek balance | — | **$45,523.72** |

---

## 3. Integration steps for Hermes

1. **Find the real data shape.** The current tool stores projects in the browser's IndexedDB under `https://tools.fremontmakers.com` (and/or a backend, if one exists). Export a copy from the owner's account. **Read only.**
2. **Write the adapter mapping.** `normalizeLegacyProject()` assumes the field names in §4. Change only the adapter so it reads the real fields. Leave the rest of the ledger as is. Re-run the tests against a fixture built from the real export.
3. **Create the `fm_phase1` store** (IndexedDB DB `fm_phase1`, or a table with the same name on the backend):
   - `co_links` · `{ legacyJobCode, parentJobCode, number, date, reason, status, linkedAt, linkedBy }`
   - `stage_history` · `{ jobCode, from, to, date, reason, by, at }`
   - `stage_current` · `{ jobCode, stage }`. Overrides the stage derived from legacy status. If missing, use the derived stage.
   On load: legacy records → `jobsFromLegacy` → apply `co_links` with `attachChangeOrder` → apply `stage_current`.
4. **Build the screens** at `/project-builder/phase1/`, wrapped in `<div class="fm-p1">`. Match `preview.html` (All projects with KPIs, the CO decision panel, the job header with stage bar and money strip, the CO ledger, invoices with real %, model totals). Use the Project Builder's existing fonts. Phase 1 changes color only.
5. **Packet totals.** Don't edit the current contract-packet template. If the packet needs fixing in Phase 1, render a *new* Phase 1 packet page that calls `modelTotals()`, and ask the owner before linking it anywhere.
6. **Add the flag** `fm_phase1`, default off. Add a link to Phase 1 from the current tool **only** if the owner approves. A link is the only change allowed on current-tool pages.
7. **Test.** `node tests/ledger.test.js` must print `23 passed, 0 failed`, `node tests/activity.test.js` must print `13 passed, 0 failed`, `node tests/pricing.test.js` must print `11 passed, 0 failed`, `node tests/quote.test.js` must print `15 passed, 0 failed`, `node tests/docs.test.js` must print `9 passed, 0 failed`, `node tests/theme.test.js` must print `5 passed, 0 failed`, `node tests/braddy.test.js` must print `9 passed, 0 failed`, `node tests/contract.test.js` (Phase 2 logic) must print `22 passed, 0 failed`, `node tests/changeorder.test.js` (Phase 2 logic) must print `14 passed, 0 failed`, and `node tests/bid.test.js` (Phase 2 logic) must print `6 passed, 0 failed`, `node tests/books.test.js` must print `7 passed, 0 failed`, and `node tests/store.test.js` must print `6 passed, 0 failed`. Then work through §5 on staging.
8. **Reconciliation report before launch.** For every real project, list Current tool total vs Phase 1 total, plus the reason for each difference (attached CO, etc.), and send it to the owner. Every difference must be explained by a Phase 1 fix.
9. **Ship** to staging, get owner sign-off, then turn on the flag for the owner only, and later for the team.

---

## 4. Assumed legacy field names (superseded by §31)

> **Superseded in 2.10.0:** the real data shape is now known and read by `FMLegacy.read` (§31). The table below is kept for history.

| Phase 1 reads | Assumed legacy field | Example |
|---|---|---|
| job code | `jobCode` | `FM-2609-276` |
| customer | `customer` | `Willow Creek Estates` |
| project name | `projectName` | `Penrose` |
| status | `status` ∈ Proposed / Contracted / Completed / Lost | `Contracted` |
| contract total | `total` (dollars) | `72147.34` |
| quote / delivery date | `quoteDate`, `deliveryDate` | `2026-10-01` |
| houses | `houses[] { jobCode, name, model, color, lines, total, address }` | 10 rows |
| invoices | `invoices[] { label, due, amount, status: Paid/Due, paidDate, check }` | — |
| change log | `changeLog[] { date, what, amount, reason }` (the "Project summary" table) | `Change order 1` |
| signer / email | `signerName`, `buyerEmail` | `for HelloSign` (placeholder, flagged) |
| CO parent link (if it exists) | `parentJobCode` or `kind: 'change_order'` | — |

Notes on how the adapter derives values:
- The first non-change-order invoice is treated as the **deposit**. Invoices whose label contains "change order" are CO invoices.
- **Contracted** maps to *Deposit paid* when the deposit invoice is paid, otherwise to *Contract signed*. Factory order and delivery aren't recorded today, so they start unset.
- Money becomes integer cents at the boundary (`toCents`). All math is done in cents.

---

## 5. Acceptance checklist

- [ ] Flag off: the site is identical to today (visual diff of current-tool pages shows no changes).
- [ ] Current-tool data is byte-identical before and after using Phase 1 (compare exports).
- [ ] Tests: ledger 23, activity 13, pricing 11, quote 14, theme 5, braddy 8 passed, 0 failed.
- [ ] The Willow Creek CO is detected with **high** confidence, shows the Oct 23 vs Oct 26 date conflict, and the owner picks the date.
- [ ] After attaching: the §2 figures match exactly, and FM-2610-475 is gone from Phase 1 lists but still present in the current tool.
- [ ] Willow Creek invoices show ✓ "add up to the contract total of $80,888.05".
- [ ] Willow Creek invoice shares, measured against the current total $80,888.05: Invoice 1 **43.72%** and Invoice 2 **45.47%** (both flagged "label says 50%"), CO 1 invoice **10.81%**. Shares total **100.00%**.
- [ ] Before the CO is attached, the same invoices show 49.02% / 50.98% / 12.12% (over 100%), which matches the billing warning.
- [ ] Braddy (no COs): 48.88% / 30.67% / 20.45%, each flagged against its 50/30/20 label.
- [ ] Model totals for Willow Creek: Cimarron $14,307.62 · Mesa $14,995.50 · Pinyon $15,583.96 · San Luis $12,171.94 · Sangre $15,088.32 · order $72,147.34.
- [ ] Stage actions: a date is required, Confirm final payment is blocked with "Balance of $45,523.72 is still open", Void is blocked once payments exist, and Reopen requires a reason.
- [ ] Line items can't be edited on contracted or lost jobs. The message points to a change order.
- [ ] Needs-attention list shows: no install address on 10 of 10 houses, a bad buyer email, and Braddy Invoice 1 paid with no check #.
- [ ] Light and dark both pass WCAG AA for text (see §7). Keyboard focus is visible.
- [ ] Phone width (≈400px): no sideways page scroll. Tables scroll inside their own box.

---

## 6. Rollback

Turn off `fm_phase1`. Because Phase 1 never writes to legacy data, rollback needs no data restore. The `fm_phase1` store can stay (it's inert) or be dropped.

---

## 7. Colorado palette

| Token | Hex | Use |
|---|---|---|
| Juniper Shadow | `#243A32` | Primary buttons, headings ink base |
| Canyon Cream | `#EFE8DA` | Page background |
| Pinyon Needle | `#56654A` | Paid / good |
| Gambel Oak | `#A47A4F` | Accent fills, progress, focus ring. **Text uses `#7A5634`.** |
| Arkansas Blue | `#587B83` | Contracted / info fills. **Text uses `#3E5D64`.** |
| Mining Rust | `#8A4F38` | Overdue, warnings, destructive |

Contrast was checked for every text pair, all at or above 4.5:1. For example: ink on cream 12.1, cream on juniper 10.0, oak text 6.0, info text 5.5, rust on alert tint 4.9, faint text 4.9+. Raw Gambel Oak (3.2) and Arkansas Blue (3.8) are **not** used for small text.

---

## 8. Questions for the owner (answers change behavior)

1. ~~Invoice percent basis~~ **Decided 2026-10-27:** use the *current* total, including change orders. Implemented in 1.0.1.
2. ~~Change order billing~~ **Decided 2026-10-27:** each change order gets its own invoice, due on signing; the original invoices don't change. A credit (negative change) is applied to the next unpaid invoice or refunded. See §19.
3. ~~Void / reopen~~ **Decided 2026-10-28:** everyone with **Full access** can void or override a contract and reopen a lost project; every such action is logged with who did it. For now all four users have Full access (§23). A Coordinator level with limits can be added later from the Users page.
4. ~~Factory order and delivery dates~~ **Decided 2026-10-27:** fill them in on every job, but treat them as **estimates that change often**. Rules: both dates are editable at any time by any signed-in employee; each shows "estimated" until someone marks it "confirmed"; a blank date shows "not set yet" and never blocks anything; every change is logged with who and why (activity log, §10: `recordFactoryDelay` already does this for delays). Nothing is automated off these dates yet: no reminders, no overdue warnings, and invoices are never moved automatically (moving one stays a proposed schedule change that needs owner approval, §10). The stage bar uses the events (factory order placed, delivered), not the dates.
5. ~~Reprinting a signed quote~~ **Decided 2026-10-27:** reprints of signed quotes show the corrected math with the visible "Rounding adjustment (to signed total)" line. Don't reprint the old page as it was. See §12.
6. ~~New quotes on the corrected math~~ **Decided 2026-10-27:** yes. Every new quote is priced with `FMQuote.priceHouse` (§12), where every printed number adds up, even if a house total moves a few cents compared with the old method. This covers quotes made in the Phase 2 New Project flow (§15) and the change orders priced from them. Signed quotes keep their signed totals (question 5). The existing tool itself is not changed (§0).
7. ~~Bid-priced jobs~~ **Decided 2026-10-27:** a bid prints as a lump-sum page (cabinets and quantities, no prices, one "Agreed bid price"); the itemized pricing stays internal. Penrose is a one-off: it comes over at its signed total with one internal "grandfathered" line, and isn't reprinted. Going forward the corrected math (question 6) keeps itemized quotes adding up. See §18.
8. **Penrose paperwork (§14, §17):** the two no-charge cabinets turned out to be Change Order 1, a courtesy (no action needed beyond §17). Part (a) decided 2026-10-27: the +$245.57 is part of the agreed (grandfathered) Penrose price; no change order (§18). (b) **Decided 2026-10-29:** Wholesale Cabinets did **not** credit the removed DC324 ×2 and VDC12 ×1; the shop absorbed the full **$1,652.70** as a courtesy because the cabinets were backordered. Recorded as final (not an estimate) in `preview/braddy-penrose-order.js` (`supplierCredit: 0`).
9. ~~When does a job become Contracted~~ **Decided 2026-10-27:** only when everyone has signed, either all signatures in Dropbox Sign or a wet-signed copy uploaded to the job. Issuing or sending a contract never makes it Contracted. See §16.
10. ~~Countersignature~~ **Decided 2026-10-27:** Fremont Makers countersigns every contract, after the buyer. **Who signs is chosen job by job** from the approved signers: Kristy Slaughenhaupt, Tayler Slaughenhaupt, Lindsay Wyss and Tim Slaughenhaupt (owner, Oct 28). See §16 and §23.
11. ~~Deposit dates~~ **Decided 2026-10-27:** the deposit is due on signing, the last payment at install, and any payment between is spread evenly. Every date stays editable. Replaces today's rule of counting back 90 and 45 days from install. See §16.
12. ~~Dropbox Sign plan~~ **Decided 2026-10-27:** yes, upgrade to a paid API plan and register the API app for fremontmakers.com. See §16.

## 9. Not in Phase 1 / 1.1

- **Phase 2 (wayfinding and clutter):** left sidebar splitting Projects from Company Books; the job header on every project tab; All Projects with one Open button plus a ⋯ menu, Balance and Next step columns, and builder-order houses folded under their job; Invoices grouped by job and sorted by due date.
- **New Project flow (Phase 2, approved 2026-10-27):** one full page in five steps, autosaved as a draft, with pricing set on each job and never per customer. Full plan and acceptance checks in **§15**. Supplier quote import lives only here and in the change order flow.
- **Contract and e-sign (Phase 2, proposal):** a Contract tab with a ready check, in-page review, and Dropbox Sign by email or in a frame; Contracted only when everyone has signed. See **§16**.
- **Courtesy change orders (Phase 2, proposal):** no-charge changes, such as a backordered cabinet swapped, recorded with the cost the shop absorbed, owner approval and an optional buyer acknowledgement. See **§17**.
- **Change order flow (Phase 2, proposal):** a Change orders tab on the job, four steps, its own invoice per change order. See **§19**.
- **Phase 3 (new tools):** Record payment panel with check photo, quote margin and "at cost" flags, autosave with versions, contract packet builder with e-signature checks.

---

## 10. Phase 1.1: activity timeline and audit trail

**Prerequisite:** employee sign-in plus a shared server database (see the note at the top). Without both, ship §2 only.

### What it does
One timeline per job, newest first, holding three kinds of entries:

| Kind | Entry types | Written by |
|---|---|---|
| System events | `stage_changed`, `co_attached`, `payment_recorded`, `delivery_date_changed`, `schedule_change_*` | The app, automatically, when the thing happens |
| Structured updates | `factory_delay`, `factory_shipped`, `delivery_issue`, `customer_contact` | Staff, through short forms |
| Notes | `note` (optionally pinned) | Staff, free text; internal only |

- **Factory delay:** vendor, original and new ship dates, reason, whether the customer was told. It moves the job's delivery date by the same number of days and marks the job **Delayed** in All Projects. It *suggests* moving unpaid invoices due on the old delivery date, and the user chooses. **Shipped** clears the delay.
- **Payment schedule changes:** records who asked (customer or employee), the reason, and before/after for every invoice. Paid invoices are locked. Invoices must add up to the current contract total. Date-only changes apply right away (still logged). Changes that **move money between invoices** wait for an **owner** to approve or reject (a rejection needs a reason). Approval re-checks the job as it is at that moment.
- **Corrections:** entries are never edited or deleted. `correct()` adds a correction entry that points at the original. The timeline shows the corrected text and keeps the original visible. Unpinning is a correction too.
- **Export:** `exportCSV(log, jobCode)` lists id, time, employee, role, type, summary, before, after, and hash.

### Server requirements (Hermes)
1. **Store:** add an `activity` table/store to `fm_phase1`. It's **append-only**: grant INSERT and SELECT only, with no UPDATE or DELETE for the app's database user.
2. **Who and when come from the server.** Set `actor` from the signed-in session and `at` from the server clock. Ignore any actor or time sent by the browser. Roles: `owner`, `staff` (owner-only approvals are enforced in `decideScheduleChange`; enforce the same rule on the server).
3. **Hash chain:** the module chains entries (`prevHash` → `hash`) with a fast browser hash so the preview can show tampering. On the server, recompute each hash with **SHA-256** over the same canonical JSON, and run `verify` nightly with an alert if it fails.
4. **Ordering:** assign ids and `prevHash` on the server inside a transaction, so two people saving at once can't fork the chain.
5. **Hooks:** call `logStageChange`, `logChangeOrderAttached` and `logPayment` wherever Phase 1 performs those actions. The current tool's own actions are **not** logged (it isn't changed). Import its existing paid invoices once as `payment_recorded` entries by the "Imported from current tool" actor, the way the preview does.
6. **Payment schedule in the current tool:** its "Revise payment schedule" window stays as is. Phase 1.1's tracked version lives only on Phase 1 screens.

### Acceptance (sample data, after attaching CO 1)
- [ ] An entry without an employee or a server timestamp is refused.
- [ ] Logging a delay of Nov 14 → Dec 2 moves Willow Creek's delivery Nov 20 → **Dec 8** and offers to move Invoice 2's due date; the job shows **Delayed** until marked shipped.
- [ ] Moving Invoice 2 to Dec 8 applies immediately and logs request and change with before/after.
- [ ] Staff moving $1,000 from Invoice 2 to the CO invoice creates a pending request; staff can't approve it; an owner can. Afterwards: $35,783.01 / $9,740.71, shares 44.24% / 12.04%, still adding to $80,888.05.
- [ ] Editing a paid invoice is refused ("…has a payment recorded and is locked").
- [ ] Changing one stored entry, or deleting one, makes `verify` fail at that entry.
- [ ] CSV export of a job includes every entry with employee and hash.

---

## 11. Full Willow Creek order: every SKU by house, with pricing

### Sources
- **Willow Creek Full House Order.pdf** (contract packet, 27 pages): SKU, qty, sell per line, and each house's cabinets, mfr. discount, assembly, G&A, tax and total.
- **Screen recording, Oct 27 10:02 AM**: each house's Quote screen in the current tool, showing unit cost, markup %, and assembly rate × hours.

Both were transcribed into `preview/willow-creek-full-order.js`. Houses 1 and 2 of each model are identical line for line, so the file stores one set of lines per model and lists all 10 houses with their job codes.

### How the current tool prices a house (confirmed against every figure)
| Step | Rule |
|---|---|
| Line sell | unit cost × qty × (1 + markup%) |
| Cabinets | Σ line sell |
| Mfr. bulk discount 12% | 12% × Σ (unit cost × qty). Taken off **cost**, and passed through to the customer price |
| Assembly | hourly rate × hours |
| G&A 2% | 2% × (cabinets − discount + assembly) |
| Tax 7.9% | 7.9% × (cabinets − discount). Product only, not assembly or G&A |
| Total | product + assembly + G&A + tax |

**Rounding:** the current tool carries full precision and rounds only for display. `priceHouse(..., {mode:'legacy'})` (the default) does the same and reproduces **all 154 lines and all 35 house-level figures** (7 per model) exactly. `reconcileWithContract()` returns `[]`.

### Per model (each × 2 houses)
| Model | Color | Lines | Markup (most lines) | Mfr. cost | Cabinets | Assembly | House total | Cabinet margin |
|---|---|---|---|---|---|---|---|---|
| San Luis | Bayview White Shaker | 12 | 70% (F342 50%, TUK 0%) | $3,370.79 | $5,704.40 | $20.50 × 12.5 h | $6,085.97 | 40.9% |
| Mesa Ridge | Moss Green Shaker | 15 | 19% (F342 10%, TUK 0%) | $6,192.16 | $7,353.73 | $22.25 × 10.25 h | $7,497.75 | 15.8% |
| Sangre Vista | Bayview Wood Shaker | 19 | 42% (F342, TUK 0%) | $5,168.09 | $7,313.50 | $20.50 × 9 h | $7,544.16 | 29.3% |
| Pinyon Crest | Moss Green Shaker | 15 | 18% (F342, TUK 0%) | $6,523.40 | $7,687.01 | $22.25 × 9 h | $7,791.98 | 15.1% |
| Cimarron Peak | Bayview White Shaker | 16 | 72% (SM8(SCR) 58%, F342, TUK 0%) | $3,959.33 | $6,765.70 | $20.50 × 11.5 h | $7,153.81 | 41.5% |
| **Order** | | **154** | | | | | **$72,147.34** | |

### Findings for the owner (no action taken)
1. **Printed pages that don't add up by 1¢.** Because the tool rounds only for display, three models print figures that add up 1¢ off their own total: Mesa Ridge lines add up to $7,497.74 vs $7,497.75, Pinyon Crest to $7,791.97 vs $7,791.98, and Cimarron Peak to $7,153.82 vs $7,153.81. The **totals are what was signed**, so leave them alone. `roundingGapCents` flags this on each house.
2. **Superseded by §12.** `mode:'cents'` rounds each line and subtotal first, but a line with qty > 1 can still print unit × qty ≠ line total (e.g. 2 × $124.61 next to $249.23). Use `FMQuote` (§12) for anything printed. The original note: `mode:'cents'` rounds each line and subtotal first so every page adds up. For this order it would move Mesa Ridge by −2¢ and Cimarron Peak by +2¢ per house (net $0.00 on the order). **Never re-price a signed contract with it.** Owner to decide whether new quotes switch.
3. **Markups vary a lot across one builder order:** 18–19% on the Moss Green models and 70–72% on Bayview White, which works out to 15–42% cabinet margin. That may be intentional pricing, but it's worth a look.
4. **Lines sold at cost (0% markup):** TUK on every model, plus F342 on Sangre Vista, Pinyon Crest and Cimarron Peak. The quote screen flags these as "at cost".
5. **Two assembly rates:** $20.50/h (San Luis, Sangre Vista, Cimarron Peak) and $22.25/h (Mesa Ridge, Pinyon Crest).

### Integration
- **Phase 1 screens:** show the Houses & SKUs table on the builder-order job (see the preview). It's read-only, and contracted houses stay locked (§2, fix 5).
- **Change orders:** a CO's line diff should be priced with the same `priceHouse` and the house's own markup and settings, so CO amounts follow the contract's math.
- **Packet:** superseded by §12. Print house quotes with `FMQuote` + `reconcileToSigned`, so the total matches what was signed *and* the page adds up. Use `FMPricing` legacy mode to confirm the signed figures (`reconcileWithContract`), not to print them.
- **Real data:** the current tool already stores cost, markup and labor per house. Map those fields in the adapter (§4) and the fixture becomes test-only.

### Acceptance
- [ ] `reconcileWithContract(order)` returns `[]` (154 lines + 35 house figures).
- [ ] Order total $72,147.34; model totals San Luis $12,171.94 · Mesa Ridge $14,995.50 · Sangre Vista $15,088.32 · Pinyon Crest $15,583.96 · Cimarron Peak $14,307.62.
- [ ] Each house shows all its SKUs with qty, unit cost, markup, and sell; 0% lines flagged.
- [ ] Mesa Ridge, Pinyon Crest and Cimarron Peak show the 1¢ "lines add to …" note.

---

## 12. Final Job Quote: printed math, discount label, one page per house

**Owner request (2026-10-27):** fix the house-quote math customers see, the discount label, and the print layout. **Use `src/fm-phase1-quote.js` (`FMQuote`) and `src/fm-phase1-print.css` for every printed house quote.** This replaces the packet guidance in §11.

### What's wrong on the signed packet today
`verifyPrinted()` finds arithmetic a customer could catch with a calculator on **every** model:

| Model | Problems | Examples |
|---|---|---|
| San Luis | 5 | 2 × $123.17 = $246.34, printed $246.33; discount label |
| Mesa Ridge | 8 | 4 × $24.29 = $97.16, printed $97.15; lines add to $7,353.72 vs Cabinets $7,353.73; summary $7,497.74 vs total $7,497.75 |
| Sangre Vista | 4 | 3 × $53.97 = $161.91, printed $161.92 |
| Pinyon Crest | 7 | lines add to $7,687.02 vs Cabinets $7,687.01; summary $7,791.97 vs total $7,791.98 |
| Cimarron Peak | 8 | 2 × $124.61 = $249.22, printed $249.23; summary $7,153.82 vs total $7,153.81 |

Cause: the tool computes line = cost × qty × (1 + markup) at full precision, rounds the line, then prints unit = line ÷ qty rounded separately.
Every model also prints **"Mfr. bulk discount (12%)"** right under Cabinets, where it reads as 7.0–10.2%, because the 12% is of *your cost*, not of the price shown.

### The fix (`priceHouse`)
| Printed row | Rule |
|---|---|
| Unit price | round(unit cost × (1 + markup)) to the cent |
| Line total | unit price × qty, exactly |
| Cabinets | Σ printed line totals |
| Mfr. bulk discount | round(12% × Σ cost). **Printed without a %.** The internal note says "12% of your cost $3,959.33 (not of the customer price)" |
| Product subtotal | Cabinets − discount. **New printed row**, so the G&A and tax %s can be checked |
| Assembly labor | Σ round(rate × hours) |
| G&A (2% of product + labor) | round(2% × (product + labor)) |
| Tax (7.9% of product) | round(7.9% × product) |
| Contracted total | product + labor + G&A + tax, exactly |

Cost, markup, margin and the discount basis are **never printed** (a test enforces this). A missing site address prints **"Not set"** in rust, not "—". When the signer differs from the buyer, both are shown.

### Signed contracts are not repriced
The corrected math lands within a few cents of what was signed (per house: San Luis −2¢, Mesa Ridge +7¢, Sangre Vista −3¢, Pinyon Crest −4¢, Cimarron Peak +1¢). `reconcileToSigned(priced, signedTotalCents)` keeps the **signed total** and adds one visible row, **"Rounding adjustment (to signed total)"**, so the page still adds up. A difference over $1.00 is refused ("needs a change order, not a rounding adjustment"). **Owner decision (2026-10-27, §8 question 5):** every reprint of a signed quote uses this: corrected math, the visible rounding row, and the signed total. Never reprint the old page with its arithmetic errors.

**New quotes and change orders** use `priceHouse` directly, with no adjustment row. Switching is owner question 6.

### Print layout (`fm-phase1-print.css`)
- One `<article class="fm-p1-doc">` per house; each starts a new sheet. US letter, 0.45in/0.55in margins, compact 9.5pt rows, a one-row header, and a totals block that can't split from the table.
- Measured in Chrome at 96 dpi: **26 SKU lines fit on one sheet** (plan on 25). Willow Creek's longest house (Sangre Vista, 19 lines) uses 9.15in of 11in, so **all 10 houses fit on one sheet each**. Today each house spills onto a mostly blank second sheet (27 sheets for 15 pages).
- Longer quotes continue onto a second sheet with the column headings repeated.
- The CSS includes a global `@page` rule, so load it **only** on Phase 1 print pages, never on current-tool pages (§0 rule 6).
- **Logo top left (owner request; official artwork since 1.9.0):** every sheet starts with the official Fremont Makers F/M mark next to the "FREMONT MAKERS / making freedom" lockup, in Juniper Shadow, from `FMQuote.logoHTML(meta)` (images in `assets/brand/`; set `meta.logoBase` if they're served from another path, e.g. `/project-builder/phase1/assets/brand/`). With the logo, every Willow Creek house still fits on one sheet (Sangre Vista 9.01in measured) and the 26-line capacity holds.
- **Every customer document uses the same `logoHTML` top left:** quotes, contract packet pages, payment schedule, invoices, change orders, and bid pages (§16–§19). Today's contract packet and invoices print the name as centered text only.

### Integration
1. Packet page: for each house, `FMQuote.priceHouse(inputFromOrderModel(...))` → `reconcileToSigned(..., signedTotal)` → `renderHouseQuoteDoc(..., meta)`. Map the real stored fields in the adapter as in §4; `inputFromOrderModel` shows the shape.
2. Quote screen (internal): show `internal.discountNote`, `internal.atCostLines` and `internal.marginPct` next to the totals.
3. Run `verifyPrinted` on anything about to be printed or sent, and block sending if it returns problems.
4. Keep `FMPricing` (§11) to confirm signed figures (`reconcileWithContract`).

### Acceptance
- [ ] `verifyPrinted` on each model's signed packet finds 5 / 8 / 4 / 7 / 8 problems (San Luis, Mesa Ridge, Sangre Vista, Pinyon Crest, Cimarron Peak), including the discount-label problem on all five.
- [ ] `verifyPrinted` on every corrected quote returns `[]`.
- [ ] Cimarron Peak corrected rows: Cabinets $6,765.70 · Mfr. bulk discount −$475.12 · Product subtotal $6,290.58 · Assembly $235.75 · G&A $130.53 · Tax $496.96 · Total $7,153.82. Reconciled to signed: a −$0.01 rounding row, total $7,153.81.
- [ ] Mesa Ridge reconciled: a −$0.07 rounding row, total $7,497.75.
- [ ] The customer document contains no cost, markup or margin. The discount reads "Mfr. bulk discount" with no %.
- [ ] Printed from Chrome on US letter, the Willow Creek packet uses one sheet per house.

---

## 13. Paper / Dark switch (1.3.1)

**Owner request (2026-10-27, after Phase 1 went live):** add a Paper / Dark option at the top so the team can switch between the cream background and the green one, the same way the existing tool's Paper / Dark buttons work.

### What it does
- **Paper** = Canyon Cream (#EFE8DA) background, the current look. **Dark** = Juniper Shadow green (#243A32) background with cream text. This replaces the old near-black dark colors.
- Two-button switch, same labels as the existing tool. It opens on **Paper** (the existing tool's default) unless the person picked Dark before.
- Each person's choice is remembered in their browser under its **own** key, `fm_phase1_theme`. It never reads or changes the existing tool's theme setting (§0 rule 1). If storage is blocked (private browsing), the switch still works for that visit.
- Printed and PDF documents (`.fm-p1-doc`) stay white paper in both modes.
- Contrast: every text pair in the Dark palette is at least 4.5:1 (e.g. cream on Juniper 10.0:1, faint text on the darkest panel 4.8:1).

### Integration
1. Load `src/fm-phase1-theme-toggle.js` before the Phase 1 screen scripts, along with the updated `src/fm-phase1-theme.css`.
2. On page load: `FMTheme.init(phase1RootEl)`, where `phase1RootEl` is the outermost `.fm-p1` element. Make that element span the full page width and height so the background covers the whole screen (see `#fmp1-root` in `preview.html`).
3. Put `FMTheme.toggleHTML(FMTheme.get(phase1RootEl))` in the Phase 1 header, top right, then call `FMTheme.bind(headerOrRootEl, phase1RootEl)` once.
4. Optional: to start new users on whatever they chose in the existing tool, read that setting **read-only** and pass it as `FMTheme.init(el, { fallback: 'paper' | 'dark' })`. Never write to the existing tool's setting.

### Acceptance
- [ ] A first visit opens on Paper. Clicking Dark turns the whole Phase 1 page Juniper green; reloading keeps Dark.
- [ ] The existing tool's own Paper / Dark setting is unchanged after using the switch.
- [ ] Printed quotes are white in both modes.
- [ ] `node tests/theme.test.js` → 5 passed.

---

## 14. Braddy Builders · Penrose (FM-2609-314) and attached contracts (1.4.0)

**Owner request (2026-10-27):** "here's the existing contract including invoices for both Braddy Builders and Willow Creek, to upload and attach as makes sense."

### What was added
- `preview/braddy-penrose-order.js`: every line of the signed Penrose Final Job Quote (18 lines), unit costs from the 11:20 AM recording, Braddy's settings (**5%** mfr. discount of charged cost, **5%** G&A, **8.7%** tax, 30% markup, 50/30/20), the three invoices, Wholesale Cabinets order #1000173203, and the **source documents for both jobs** with page counts, sizes and SHA-256 checksums.
- `src/fm-phase1-quote.js`:
  - **No-charge lines** (`noCharge: true`) print "No charge", stay out of the discount base (as in the current tool), and are tracked internally as `noChargeCostCents`.
  - Assembly can be a fixed amount (`assembly.total`) when rate × hours isn't known.
- Preview: each job has a **Documents** panel listing its signed originals and what checking them found.
- `tests/braddy.test.js`: 8 tests.

### Attaching the documents in the live system
The PDFs are **not in this zip** (8.4 MB + 2.6 MB + 0.6 MB). The owner sends them separately. Attach each to its job's files in Phase 1 storage (`fm_phase1`, never the current tool's), and confirm the checksum matches:

| Job | Document | File | SHA-256 (first 16) |
|---|---|---|---|
| FM-2609-314 | Signed contract packet (8 pp) | `FM-2609-314 · Braddy Builders.pdf` | `40370de19e9cafdd` |
| FM-2609-314 | Wholesale Cabinets order #1000173203 (1 p) | `Updated Braddy WholesaleCabinets-1000173203 (2).pdf` | `33091aa2e103f2ac` |
| FM-2609-276 | Signed contract packet (27 pp) | `Willow Creek Full House Order.pdf` | `9c415ace06e94d51` |

Full checksums are in `preview/braddy-penrose-order.js` → `documents`. Store the files unchanged. Signed originals are never edited or re-generated.

### Every SKU on the job (1.9.1, owner request)
From the 8:34 PM recording of the quote screen, every Penrose line is in `preview/braddy-penrose-order.js` and matches that screen line for line: 18 lines (16 charged, 2 no charge), cost of charged lines **$5,766.96**, assembly **$40/hr × 16 h = $640.00** (now stored as rate × hours). Change Order 1 removed **DC324-VDH ×2** and **VDC12-VDH ×1**; those are on the job as removed lines (their cost was never shown). The printed line totals add to $7,423.83 while the screen and contract say $7,423.84 (finding 4 below). In the preview, the Penrose job now has a Cabinets & SKUs panel (`renderJobSkus` in `preview/app.js`); build the same panel for every single-house job.

### Findings for the owner (no action taken)
1. **The signed quote doesn't add up by $2,188.06.** Cabinets $7,423.84 − discount $288.35 + assembly $640.00 + G&A $388.77 + tax $620.79 = **$8,785.05**, but the printed total is **$10,973.11**. The page's footnote says the job was priced by bid. Decided: lump-sum bid pages going forward; Penrose grandfathered as signed (§18).
2. **Two cabinets at $0.00.** VDC42RS ×1 and DC224 ×2 (ordered Oct 9, $1,652.70 by card). **Update from the 8:34 PM recording:** they are on Change Order 1 (Oct 14), a **courtesy** swap for backordered DC324 ×2 and VDC12 ×1, at no charge to Braddy. The paper trail exists, but the cost the shop absorbed isn't recorded on it. See **§17**.
3. **The total changed after the deposit.** Invoice 1 ($5,363.77) is 50% of **$10,727.54**. The total became $10,973.11 (+$245.57) and the remaining $5,609.34 was split 60/40 into Invoices 2 and 3. There's no change order. Decided: part of the agreed Penrose price, no change order (§18).
4. **Same arithmetic issues as Willow Creek:** 5 lines where unit × qty ≠ line total, lines add to $7,423.83 vs Cabinets $7,423.84, and "Mfr. bulk discount (5%)" reads as 3.88%.
5. **Invoice 1 was paid with no check number** (already on the Needs-attention list).

### Acceptance
- [ ] `node tests/braddy.test.js` → 9 passed.
- [ ] The Penrose job shows a **Cabinets & SKUs** panel: all 18 lines (cost, markup, sell; the two no-charge lines tagged "CO 1"), charged cost $5,766.96, assembly $40 × 16 h = $640, and the two cabinets removed by Change Order 1 (DC324 ×2, VDC12 ×1).
- [ ] Penrose: `verifyPrinted` finds 8 problems, including "Summary adds up to $8,785.05, printed total $10,973.11".
- [ ] `reconcileToSigned` refuses Penrose ("differs … by $2,188.02 … needs a change order"). Don't print a rounding line for a gap this size.
- [ ] The Documents panel on each job lists its files with the findings above; each stored file's checksum matches.

---

## 15. Phase 2 plan: New Project flow (approved 2026-10-27)

**Status: approved by the owner. Phase 2 work, don't build it into Phase 1.** It replaces both of today's "new project" paths (single house and builder order). Reference prototype: `docs/new-project-flow.html` (open it next to the package; it prices the Penrose job live with `src/fm-phase1-quote.js`). The prototype saves nothing; its company defaults, addresses and builder model list are examples.

Phase 2 still follows §0: its own route (`/project-builder/phase2/new`), its own feature flag, and no writes to legacy data. Until the legacy tool is retired, a job created here is saved to the new store and shown alongside legacy jobs, not written into the old IndexedDB.

### What it fixes (from the 11:20 AM recording)
1. Cancel throws everything away: four pop-ups deep, no Back, no draft.
2. A single house is created with no customer ("—" in All Projects).
3. One 35% markup for every job; at-cost items zeroed by hand each time.
4. Customer, signer, email, address and dates are typed afterwards on the quote screen.
5. Identical houses are priced one at a time (Willow Creek: 10 PDF imports for 5 models).
6. Color is picked by hand and can disagree with the SKUs.
7. The price isn't visible until the quote exists.
8. No review, no confirmation of the job code, no record of who created it.

### The flow: one full page, five steps, autosaved as a draft
A sticky summary bar shows customer · project · homes · per-home total on every step. Back works on every step. The draft autosaves, so leaving and coming back keeps everything; "Discard draft" is an explicit action, never a side effect of Cancel.

| Step | What's on it | Rules |
|---|---|---|
| 1 Customer | Search or add a customer. Project name, signer, buyer email (for e-signature). | Customer holds **contact details only**. Choosing or changing the customer never changes any price. |
| 2 Homes | One home, or a builder order: model × quantity. | A builder order's houses of the same model share one cabinet list. |
| 3 Cabinets | Drop the supplier PDF **once per model** (or pick a recent one). Show lines read, and check that lines add up to the PDF total. Optional extra supplier orders can be added; their lines can be marked "No charge" (logged, printed as "No charge"). | Color is read from the SKU prefix (SBW Bayview White, UMO Moss Green, SWD Bayview Wood, VDH Dark Hickory) and shown, not picked; a mismatch is a warning. |
| 4 Price | **"This job's pricing" panel:** markup %, mfr. discount %, G&A %, tax %, assembly ($), payment plan (50/50, 50/30/20, 100%). "Copy from a past job" (optional). Checkbox "Sell common at-cost items at cost" (TU, TUK, PWB18K, F342). Line table with per-line markup. Live total, your cost, margin on product, flags. "Priced by bid" option. | See pricing rules below. |
| 5 Review | Customer, homes with address and color, per-home and order total, payment plan **in dollars**, delivery date. Create. | Create assigns the job code, saves as a Quote, shows a confirmation with the code, and logs "Project created by &lt;employee&gt;" in the activity log (§10). |

### Pricing rules (owner decision 2026-10-27)
- Markup, mfr. discount, G&A, tax, assembly and payment plan are **set on each job**. They start from **company defaults** and can be edited every time.
- They are **never stored on or loaded from the customer**. Don't add per-customer pricing defaults.
- Company defaults live in one company setting: **35% markup · 12% discount off cost · 2% G&A · 7.9% tax · $640 assembly · 50/50 payments** (confirmed by the owner, Oct 28). Every job can change them (pricing is set per job).
- "Copy from a past job" copies that job's signed settings (e.g. Penrose: 30% · 5% · 5% · 8.7% · 50/30/20) into this job only. Record which job it was copied from in the activity log.
- Changing the job's default markup or the at-cost box re-applies to every line **not edited by hand**. Lines edited by hand keep their markup and are tagged "edited".
- All totals come from `FMQuote.priceHouse` (§12 math), so the quote that's printed later matches what was shown here.
- **Priced by bid:** if a bid amount is entered, the customer gets the lump-sum bid page (cabinets and quantities, no prices, one "Agreed bid price"); the itemized pricing and the difference stay internal. Owner decision 2026-10-27 (question 7), see §18.

### Importing supplier quotes (owner decision 2026-10-27)
The supplier PDF import is **not a screen or toolbar button of its own** in Phase 2. It appears in exactly two places:
1. **New Project, step 3 (Cabinets):** drop the supplier PDF once per model, as above.
2. **The change order flow:** when cabinets are added or changed on a signed job, the supplier PDF is imported there, priced with that job's own settings, and becomes the change order's lines.

Build it once as a shared import component (read lines, check they add up to the PDF total, read color from the SKU, allow "No charge" lines) and use it in both places, so they behave the same. Don't carry over today's standalone "Import Supplier Quote" button on the Quote toolbar. The change order flow itself is still to be specified (waiting on the owner's recording).

### Acceptance (with the prototype's Penrose data)
- [ ] New job with company defaults: Penrose per-home total **$8,354.55**.
- [ ] Switching the customer (Braddy → Willow Creek) leaves the total at $8,354.55.
- [ ] "Copy from a past job → Penrose" sets 30 / 5 / 5 / 8.7 / 50/30/20 and the total becomes **$8,785.09**.
- [ ] Edit one line's markup by hand, then change the job's default markup: that line keeps its value and shows "edited"; all others change.
- [ ] Leaving mid-flow and coming back restores the draft at the same step.
- [ ] Create writes one activity entry naming the employee, and no legacy record is written.
- [ ] Supplier PDF import is reachable only from New Project step 3 and the change order flow; there's no other import button.

---

## 16. Phase 2 plan: Contract and e-signature with Dropbox Sign (1.5.0)

**Status: proposal for the owner, Phase 2. Don't build it into Phase 1.** Source: the owner's 1:47 PM recording of today's Issue Contract flow. Prototype: `docs/contract-esign-flow.html` (hosted: https://claude.ai/artifact/33oCDPwPYCvHjDvCLmdtxc). Logic: `src/fm-phase2-contract.js` (`window.FMContract`), 22 tests in `tests/contract.test.js`. Dropbox Sign was called HelloSign; the API host is still `api.hellosign.com`.

### What the recording shows
1. **A $0 contract was issued.** "Next: Issue Contract & Invoices" locked an empty quote (no customer, signer, project or cabinets) and printed a 6-page packet with "Contract total $0.00".
2. **The lock password is printed in the dialog's instructions.** Remove it from the UI now, even in the legacy tool if possible. Phase 2 replaces it with employee logins and permissions (§10 prerequisite).
3. **Dropbox Sign refused the request** ("upgrade to a paid API plan … or use the test_mode=1 parameter") in a browser `alert()`. The job had already moved to Contracted, so nothing was sent and nothing recorded the failure.
4. **Deposit dates count back from install** (install − 90 days, − 45 days, install). With install typed as 2028, the "50% today" deposit moved to Aug 2028; with a normal 2-week install it lands in the past.
5. **The packet opens in a separate tab** with print-only signature lines, and the job is Contracted before anyone signs.
6. **Buyer email is typed twice** (job header and dialog); the signer's name isn't sent; Fremont Makers never countersigns.
7. **Project Summary still says "proposed · $0.00"** after locking until the page reloads.

### The flow: a Contract tab on the job
1. **Ready check** (`FMContract.readiness(job, {today})`). Blockers: not Proposed; missing customer, signer, valid buyer email, project or install address (placeholder text counts as missing); no cabinet lines; total ≤ $0; quote arithmetic problems (`FMQuote.verifyPrinted`); plan ≠ 100%; missing, out-of-order or past due dates; install in the past. Warnings: install more than 12 months out; deposit due more than 30 days out; last invoice after install. Each item links to the New Project step that fixes it (§15).
2. **Review.** Packet preview inside the page. Schedule in dollars from `invoiceAmounts` (last invoice absorbs rounding). Default dates from `defaultDueDates`: **deposit due on signing, last payment at install, the ones between spread evenly** (owner decision 2026-10-27), all editable. Don't keep the old "90 and 45 days before install" rule.
3. **Send**, one of three ways (`signatureRequest(job, {mode,…})` builds the request body; the server sends it):

| Mode | Button | Dropbox Sign call | Frame? |
|---|---|---|---|
| `email` (default) | Send for signature | `POST /v3/signature_request/send` | No. Dropbox Sign emails the buyer. |
| `review` | Check, then send | `POST /v3/unclaimed_draft/create_embedded` (type `request_signature`, `requester_email_address`, `is_for_embedded_signing: false`) → open `claim_url` | **Yes.** Our employee checks fields and message, then presses Send inside the frame. |
| `in_person` | Sign here now | `POST /v3/signature_request/create_embedded` → `GET /v3/embedded/sign_url/{signature_id}` → open `sign_url` | **Yes.** The buyer signs on our screen or a tablet. Also used for the Fremont Makers countersignature. |

   Signers: buyer first (order 0), then Fremont Makers (order 1). **Owner decisions 2026-10-27: Fremont Makers countersigns every contract, and who signs is chosen job by job.** Several employees can sign. Keep an **approved signers** list (name, email) as a company setting only the owner can edit, and store the chosen person on the job as `fmSigner`. A "Signs for Fremont Makers on this job" picker sits in the Contract tab; the ready check (`readiness(job, { authorizedSigners })`) blocks a job with no signer or one not on the list, and `signatureRequest` uses `job.fmSigner` as signer 2 (it throws without one). The signer locks once the request is out or signed; to change it, cancel the request and send again. Log who was chosen and by whom. The countersignature is collected in the frame (`in_person` flow for signer 2) or by Dropbox Sign's email, after the buyer signs. The PDF carries hidden **text tags** (`FMContract.TAGS`, e.g. `[sig|req|signer1]`) with `use_text_tags` and `hide_text_tags`, so nobody places fields by hand. `metadata.fm_job_code` ties callbacks to the job.

4. **Track.** Pricing freezes when the request is created (`isQuoteFrozen`). Status changes only from verified Dropbox Sign events (`applyEvent`): sent → Out for signature; signed → Buyer signed; **all_signed → Contracted** (owner decision 2026-10-27: Contracted only when everyone has signed); downloadable → fetch the signed PDF and attach it to the job's Documents with its SHA-256. Declined or canceled → back to Proposed, quote unlocked. Invalid → show the error. Duplicate, late or other-request events are ignored. Every event goes to the activity log (§10).

### Signed on paper (owner decision 2026-10-27)
A wet-signed contract is the other way to reach Contracted. On the Contract tab, under "Signed on paper instead?":
1. **Print packet for signing** (only when the ready check passes; logged with the contract version).
2. Upload the signed copy: PDF, JPG, PNG or HEIC, up to 25 MB. Enter the date it was signed, and confirm the buyer signed and dated every signature line (and that Fremont Makers countersigned, which is always required).
3. **Record signed copy** calls `FMContract.recordPaperSigned(esState, upload, { today, ready, requireCountersign })`. It refuses an already-signed contract, a contract that fails the ready check, a wrong file type, an empty or over-25 MB file, a missing checksum, a missing or future signed date, an upload with no signed-in employee, and unchecked confirmations.
4. On success the e-sign state becomes `signed_on_paper` and the job **Contracted**; pricing stays frozen. The returned `document` is stored with the job's documents (same as §14: file plus SHA-256, computed in the browser and checked again on the server). The activity log records who uploaded it, the signed date and the checksum.
5. If a Dropbox Sign request is still out, `cancelRequestId` is set: the server calls `POST /v3/signature_request/cancel/{id}` so the buyer can't sign twice. Later Dropbox Sign events for that job are ignored.

Server: `POST /api/fm/contracts/:job/paper-signed` (multipart, behind employee login). Store the file in the new store's document storage, never in legacy records. Recompute the SHA-256 on the server and reject a mismatch.

### Opening Dropbox Sign in a frame (Hermes)
- Use the `hellosign-embedded` npm package: `new HelloSign({ clientId })` then `client.open(url, FMContract.embeddedOpenOptions({ clientId, testMode, container }))`. Pass `container` to put the frame inside the Contract tab instead of a pop-over. Listen for `finish`, `cancel`, `close` and `error` to update the page, but **only trust server callbacks** for status.
- Create a Dropbox Sign **API app** with domain `fremontmakers.com` (covers `tools.fremontmakers.com`). Embedded signing and requesting need the app **approved by Dropbox Sign** before production; until then use `test_mode`. `skipDomainVerification` only works with test-mode requests, so it is never set in production (`embeddedOpenOptions` enforces this).
- Allow the Dropbox Sign app domain in the page's Content-Security-Policy `frame-src` (check the host in a real `sign_url`).
- A `sign_url` is valid for 60 minutes and only once. Request it from the server **when the signer clicks**, never ahead of time. `signature_id` doesn't expire.

### Server (Hermes)
- The API key lives on the server only. Endpoints, behind employee login: `POST /api/fm/contracts/:job/send` (mode), `POST /api/fm/contracts/:job/sign-url` (signer), `POST /api/fm/contracts/:job/cancel`, and the public callback `POST /api/fm/esign/callback`.
- Callback: multipart POST with the event in the `json` field. Verify `event_hash` = HMAC-SHA256 of `event_time + event_type` with the API key (or the SDK's `EventCallbackHelper.isValid`). Reply **HTTP 200 with body `Hello API Event Received`** (`FMContract.CALLBACK_ACK`), or Dropbox Sign retries.
- Store per job in the new store: `signature_request_id`, `signature_id` per signer, e-sign state, seen event keys, contract version. Never write e-sign data into legacy records.
- If a Dropbox Sign call fails, keep the job as it was, show the error in the page (no `alert()`), log it, and offer Retry.

### Owner actions before this can go live
- **Upgrade the Dropbox Sign API plan** (approved by the owner 2026-10-27). The recording's error means the account is on the free API plan, which only allows test requests.
- Create the API app for `fremontmakers.com` and request approval for embedded signing.
- Give Hermes the list of employees approved to sign for Fremont Makers (names and emails).
- Owner questions 9–12 (§8) are all decided.

### Acceptance
- [ ] `node tests/contract.test.js` → 22 passed.
- [ ] The blank job from the recording can't be sent: 7 blockers (customer, signer, project, Fremont Makers signer, address, lines, -e total) and 2 warnings (install 24 months out, deposit not due until 2028).
- [ ] Penrose (as if unsigned, install Nov 9): ready; invoices $5,486.56 / $3,291.93 / $2,194.62 due Oct 27 / Nov 3 / Nov 9 2026.
- [ ] A refused send leaves the job unchanged, shows the reason in the page and logs it.
- [ ] The job becomes Contracted only on `signature_request_all_signed`; a decline unlocks the quote.
- [ ] Uploading a wet-signed PDF with the confirmations checked makes the job Contracted, adds the file with its SHA-256 to Documents, and logs the uploader; uploading while a request is out cancels it.
- [ ] Two jobs can have different Fremont Makers signers; someone not on the approved list is blocked by the ready check.
- [ ] No request can be sent without the company signer set; the job becomes Contracted only after the Fremont Makers countersignature.
- [ ] The blank job can't be recorded as signed on paper (ready check fails).
- [ ] Both frame modes open inside the Contract tab on `tools.fremontmakers.com` with domain verification on.

---

## 17. Phase 2 plan: Courtesy change orders (1.6.0)

**Status: Phase 2 proposal. Don't build it into Phase 1.** Source: the owner's 8:34 PM recording of Penrose Change Order 1 and the owner's note: the change was a **courtesy**, made because something was backordered; Fremont Makers absorbed the cost but wanted a paper trail. Logic: `src/fm-phase2-changeorder.js` (`window.FMChangeOrder`); the courtesy tests are 8 of the 14 in `tests/changeorder.test.js`. Penrose CO 1 is now in `preview/braddy-penrose-order.js` (`changeOrders`).

### What Penrose Change Order 1 shows today
- Oct 14, 2026. "This change $0.00", contract total unchanged at $10,973.11. **A swap:** DC324-VDH ×2 and VDC12-VDH ×1 removed; VDC42RS-VDH ×1 and DC224-VDH ×2 added.
- The printed reason is "SKUs updated Oct 2026". It doesn't say the cabinets were backordered or who approved giving the swap away.
- The added cabinets were entered at **$0.00 unit cost**. Their real cost is on Wholesale Cabinets order #1000173203 ($1,600.44 before discount; **$1,652.70 paid** by card), which isn't linked to the change order. So the job's margin and the P&L don't show what the shop absorbed. The note "SKU sell moved −$1,649.95 · shop ate it" is the *sell* of the removed cabinets, not what was spent.
- No buyer acknowledgement, although the buyer is getting different cabinets.

### Proposed: a "Courtesy" change order type
Created from the change order flow (the same place supplier quotes are imported, §15). It records:
1. **Why**: Backordered item substituted, Goodwill, Our mistake corrected at our cost, or Other (note required).
2. **What came off and what went on**, with quantities. Added cabinets carry their **real unit cost** (a $0 cost is refused).
3. **What the shop absorbed**: what was actually paid for the added cabinets (link the supplier order) minus any supplier credit for the removed ones. If the credit isn't known yet, the amount is marked as an estimate.
4. **Customer change $0.00; contract total unchanged.** In the ledger it's a change order with `amountCents: 0`, so the contract total and invoice shares don't move.
5. **Owner approval** (it gives money away), logged with the absorbed amount (`approve`). Same rule as schedule changes that move money (§10).
6. **Customer page** (`printed`): "Change Order N · Courtesy. No charge to you. Your contract total stays $X." Lists removed and added cabinets, added ones marked "No charge". **Never shows cost or the absorbed amount.**
7. **Buyer acknowledgement** (optional): send it through the same Dropbox Sign flow as contracts (§16) or upload a signed paper copy. It isn't billed, so it never changes the job's status.

Internally, the job header and the P&L show "Courtesy changes: N, $X absorbed" (`absorbedTotal`).

### For Penrose specifically
Recorded properly, CO 1 shows absorbed **$62.91**, final: the shop paid $1,652.70 for the added cabinets and Wholesale Cabinets refunded **$1,589.79** for the returned DC324 ×2 and VDC12 ×1 (owner, Nov 4; this replaces the Oct 29 "no credit"). Customer page unchanged: no charge, total $10,973.11.

### Acceptance
- [ ] `node tests/changeorder.test.js` → 14 passed (8 courtesy, 6 flow).
- [ ] Penrose CO 1 as entered today is refused: both added cabinets have $0 cost.
- [ ] With real costs and the supplier order linked: customer change $0.00, contract total $10,973.11, absorbed $1,652.70 (estimate).
- [ ] Only the owner can approve; approval writes one activity entry with the absorbed amount.
- [ ] The customer page shows the swap and "No charge" and contains no cost figures.

---

## 18. Bid-priced jobs and grandfathered prices (1.7.0)

**Owner decisions, 2026-10-27.** Logic: `src/fm-phase2-bid.js` (`window.FMBid`), 6 tests in `tests/bid.test.js`. Phase 2.

### Going forward: the corrected math prevents the gap on itemized jobs
- Every new quote is priced with `FMQuote.priceHouse` (question 6), so the printed lines, summary and total always agree. Checked against all five Willow Creek models: each is within a few cents of its signed total (a rounding line at most), so **no grandfathered line is ever needed for an itemized job**.
- A gap only appears when a job is **priced by bid**, i.e. the total is agreed first rather than built from the lines. That's a choice, not a math error, so the page has to be designed for it.

### Bid-priced jobs print a lump-sum page (question 7, option C)
`bidPage(priced, bidCents)`:
- **Customer page:** every cabinet with SKU and quantity, **no prices**, then one line: "Agreed bid price $X" (with "includes assembly and Colorado sales tax"). The page adds up and doesn't show the margin.
- **Internal job page:** the full itemized pricing, the bid, and the difference ("Bid is $X above the itemized price").
- In the New Project flow (§15) the "Priced by bid" option produces this page. Don't print a "Bid adjustment" line to the customer.
- Owner to confirm with the accountant whether Colorado sales tax must be shown as its own amount on a lump-sum bid; if so, print "of which sales tax $X" under the bid price.

### Penrose comes over as signed, with one grandfathered line (one-off)
Braddy · Penrose is under way and no questions are expected, so it isn't re-papered. When it's brought into the new tool (`grandfather(priced, signedCents, meta)`):
- Its lines are recomputed with the corrected math: **$8,785.09**.
- It keeps its signed total **$10,973.11**.
- The **$2,188.02** difference is stored as one internal line, "Agreed price (grandfathered from signed contract, 2026-09-16)", and logged. It isn't reprinted to Braddy.
- Differences of $1 or less stay a rounding line (§12), so the grandfathered line is used only for real agreed-price gaps. Penrose is the only known case.

### Acceptance
- [ ] `node tests/bid.test.js` → 6 passed.
- [ ] Penrose bid page: 18 rows with quantities, "Agreed bid price $10,973.11", no prices or margin anywhere on the customer page.
- [ ] Penrose brought over: total $10,973.11, itemized $8,785.09, one grandfathered line of $2,188.02, internal only.
- [ ] No Willow Creek house needs a grandfathered line.

---

## 19. Phase 2 plan: Change order flow (1.8.0)

**Status: Phase 2 proposal. Don't build it into Phase 1.** Source: the owner's 8:57 PM recording of today's change order pop-up. Prototype: `docs/change-order-flow.html` (hosted: https://claude.ai/artifact/CfcVwt8kJzNyiLTPjEXAM1). Logic: `src/fm-phase2-changeorder.js` 0.2.0 (`mergeLines`, `colorCheck`, `splitByColor`, `priceChange`, `choosePrice`, `invoiceFor`, plus the courtesy functions from §17), 14 tests in `tests/changeorder.test.js`.

### What the recording shows
1. **A whole-order PDF went into one house.** "Willow Creek Change order 10/23/26" has Bayview White (SBW), Bayview Wood (SWD) and Moss Green (UMO) lines for several houses; all 14 lines were added to Cimarron Peak 2 (SBW).
2. **The target house was switched on the price step** (to Mesa Ridge 1, UMO), but the cabinets and totals stayed Cimarron Peak 2's ("FM-2609-781 stays $7,153.81"). The review then showed Mesa Ridge's materials.
3. **"Add to the existing list" lowered a quantity:** SM8(SCR)-SBW went 3 → 1.
4. **Added lines took the 35% "All markup" default** while the house's lines were at 72%.
5. **"Courtesy · this change $0" was preselected** for a $7,466.38 change.
6. **A typed amount ($7,800) skipped discount, G&A and tax** ("bulk 0% · G&A 0% · tax 0%"), with "skus updated" as the only reason.
7. **"Keep in payment schedule" was preselected** for billing.
8. **It's a pop-up off All Projects**, with no buyer email; an earlier Willow Creek change order still sits in All Projects as its own "project" (FM-2610-475, $8,740.71, Proposed). Phase 1 already detects and attaches those (§2).

### The flow: a Change orders tab on the job, four steps
1. **What and why.** Opened from the job (or a house), so the target can't drift. On a builder order, pick the house(s); a **whole-order PDF is split by color** (`splitByColor`) and each color group is assigned to the houses that use it (e.g. SBW → San Luis, Cimarron Peak). Reason: Customer request, Site or plan change, Backordered item substituted, Our mistake, Other (+ note, required).
2. **Cabinets.** The shared supplier import (§15). **Adding never lowers a quantity** (`mergeLines` mode `add`); taking cabinets off is an explicit −. Added / removed / changed are shown in color. **Wrong-color cabinets are flagged** (`colorCheck` against the house's SKU suffix) and block Next unless someone ticks "keep anyway", which is logged.
3. **Price.** Priced with **this job's own settings** (per-job markup, discount, G&A, tax; corrected math §12) via `priceChange`: added cabinets minus removed ones. **Nothing is preselected** (`choosePrice`): Charge it, Courtesy (§17, owner approves), or Agreed amount (needs a reason; the difference from the priced change is recorded). If a removed cabinet has no recorded cost, "Charge it" is disabled.
4. **Invoice and send.** **Each change order gets its own invoice** (owner decision 2026-10-27, question 2; `invoiceFor`), due on signing; the original invoices don't change. A negative change is a credit against the next unpaid invoice (or refunded). Courtesy: no invoice. Preview the customer page, then send through Dropbox Sign or print for signing (§16). The change order counts toward the contract total, and its invoice becomes Due, **when it's signed** (the Phase 1 ledger already counts only signed / invoiced / paid change orders).

### Acceptance (prototype, Penrose)
- [ ] `node tests/changeorder.test.js` → 14 passed.
- [ ] "Add a cabinet": BC24 3 → 4 and WF342 2 → 1, priced at **$420.49** with Penrose's 30 / 5 / 5 / 8.7; own invoice "Change order 2 · $420.49", due on signing; contract once signed $11,393.60.
- [ ] "Penrose CO 1": courtesy, no invoice, customer page says no charge and the total stays $10,973.11; "Charge it" disabled because DC324 / VDC12 cost wasn't recorded.
- [ ] "Wrong-color PDF": W3024-SBW on a Dark Hickory (VDH) house is flagged and blocks Next.
- [ ] Nothing on the price step is selected until the person chooses.

---

## 20. Fremont Makers logo (1.9.0)

The owner supplied the official logos (Oct 27). They're in `assets/brand/`, recolored from black/white to the Colorado palette and trimmed to the artwork:

| File | Use | Size (px) |
|---|---|---|
| `fm-mark-{juniper,cream}.png` | F/M mark. App header, favicons, small spaces, top left of documents. | 218 × 322 |
| `fm-tagline-{juniper,cream}.png` | FREMONT MAKERS + "making freedom". Next to the mark on documents. | 955 × 509 |
| `fm-wordmark-{juniper,cream}.png` | FREMONT MAKERS only. Next to the mark in the app header. | 955 × 326 |
| `fm-full-{juniper,cream}.png` | Full logo with "ESTD 2019". Login page, emails, cover sheets. | 1290 × 523 |

**Juniper** (#243A32) goes on Canyon Cream or white (Paper theme, every printed document). **Cream** (#EFE8DA) goes on Juniper (Dark theme).

### How to use
- **Printed / customer documents** (quotes, contract packet, payment schedule, invoices, change orders, bid pages): `FMQuote.logoHTML(meta)` at the top left. It renders **only the "FREMONT MAKERS / making freedom" logo** in Juniper as `<img>` so it always prints. **Owner decision (Oct 28): no separate F/M mark next to it; one logo is enough.** The "Buyer initials / Date" line sits 26pt below the note above it.
- **Screens:** `<span class="fmp1-logo fmp1-logo--mark" role="img" aria-label="Fremont Makers"></span>` (also `--wordmark`, `--tagline`, `--full`). It uses the image as a mask filled with the theme's ink color, so it is Juniper on Paper and Cream on Dark with no image swap. The mask URLs in `fm-phase1-theme.css` are `../assets/brand/…`, so serve `assets/brand/` beside `src/`.
- Don't stretch the files or put Juniper on Juniper; use the Cream version on dark backgrounds.

### Acceptance
- [ ] Every customer document shows only the "FREMONT MAKERS / making freedom" logo at the top left (no separate F/M mark), in Juniper, on screen and in print.
- [ ] The Phase 1 header shows the "making freedom" logo (`.fmp1-logo--tagline`) in Juniper on Paper and in Cream on Dark. The F/M mark files stay in `assets/brand/` for favicons and tiny spaces only.
- [ ] All 10 Willow Creek houses still print one per sheet.

---

## 21. Open invoices, the contract packet and attached files from a job (1.10.0)

**Owner request (Oct 27):** in a project you can open its invoices and its contract, not just see them listed. **Phase 1.** Logic: `src/fm-phase1-docs.js` (`window.FMDocs`), 8 tests in `tests/docs.test.js`. Styles: `src/fm-phase1-print.css`. UI reference: `preview.html` / `preview/app.js` (`openDoc`, `viewerHTML`, `fitViewer`).

### What opens
| Where on the job | Opens | Built with |
|---|---|---|
| Each invoice row (the label is a link) | That invoice as a letter page: contract total (with change orders), the invoice and its share of the current total, due date, paid date with check # ("no check number recorded" if missing), amount due, a **PAID** stamp when paid, the deposit note for invoice 1, and "billed separately" for a change order invoice. | `FMDocs.renderInvoiceDoc(job, inv, { today, index, count })` |
| **Open contract packet** (Invoices panel) | Summary page (original total, change orders, current total, paid, balance), payment schedule, every invoice, then the Final Job Quote page(s): one per house on a builder order; a bid-priced job (Penrose) prints the lump-sum bid page (§18). | `FMDocs.renderPacket(job, { today, quotes, agreementOnFile })` |
| **Open** on each attached file (Documents panel) | The stored signed original, exactly as signed. In the preview it shows the file name, size, pages and SHA-256, since the PDFs travel separately. | Your file storage (§14) |

Every page starts with the logo top left (§20). Nothing internal (cost, markup, margin) is printed. The packet doesn't reprint the agreement's legal terms; it says the signed agreement is attached to the job (or "not on file" when it isn't).

### Viewer (in the page, not a new tab)
- A full-screen dialog over the job (`role="dialog"`, `aria-modal`), title bar with **Print** and **Close**; Escape closes; focus moves to Close on open and back to the button that opened it.
- On narrow screens the letter pages are scaled to fit the width (`zoom`); print is always full size, one sheet per page.
- **Print** prints only the open document (`@media print` hides the rest of the page).
- Read-only: opening a document never changes the job.

### Acceptance
- [ ] `node tests/docs.test.js` → 9 passed.
- [ ] Page headers never overlap: the logo keeps its size and the title wraps beside it (long titles print smaller). A builder order's packet and schedule are titled with the customer ("Willow Creek Estates"), with the houses listed under Project.
- [ ] Penrose: Invoice 2 shows $3,365.60, 30.67% of the contract total, paid Oct 5 · check 2967, PAID, amount due $0.00. Invoice 1 says "no check number recorded". Invoice 3 shows $2,243.74 due.
- [ ] Penrose packet: 6 pages (summary, schedule, 3 invoices, lump-sum bid quote at $10,973.11). Willow Creek packet: 15 pages (summary, schedule, 3 invoices, 10 house quotes).
- [ ] Willow Creek's schedule flags "Invoices total $80,888.05; the contract total is $72,147.34" until the change order is attached (§2).
- [ ] Open / Close / Escape / Print work with the keyboard; on a phone the pages fit the width.

---

## 22. Phase 2 app: projects, flows and Company Books (2.0.0)

**Status: built as a working preview, ready to put on the server.** Phase 1 isn't live yet (owner, Oct 28); **Phase 1 and Phase 2 launch together**. Same rules as §0: beside the existing tool, its own route and flag, read-only on legacy data, its own storage.

**Preview:** `phase2.html` (hosted: https://claude.ai/artifact/LikgwGAFYVjSTXKP1ZqzkD). Screens: `preview/phase2-app.js` (shell, projects, job tabs, books, viewer) and `preview/phase2-flows.js` (New Project, change orders, contract). Logic, all tested: `src/fm-phase2-store.js` (6 tests), `src/fm-phase2-books.js` (6), plus the earlier Phase 2 modules (contract 22, change order 14, bid 6) and the Phase 1 modules.

### Layout
- **Left sidebar:** Projects (All projects, New project) and **Company books** (Dashboard, Pipeline, Deposits due, Reconcile, P&L, Balance sheet), with counts for overdue invoices and reconcile issues. Paper / Dark switch, "Signed in as", and the logo at the top. On a phone the sidebar becomes a wrapped row of links.
- **All projects:** search; filters (open quotes, in progress, complete, lost); stage, contract, balance and **next step** per job; builder-order houses folded inside their job.
- **Job page:** header that stays on every tab (stage bar, contract / paid / balance / next due, stage actions) and tabs: **Overview** (needs attention, this job's pricing, recent activity), **Cabinets**, **Change orders**, **Contract**, **Invoices** (open, record payment, contract packet), **Documents**, **Activity**.
- On a quote, the header shows **Send the contract** (opens the Contract tab). "Record signed contract" isn't offered: a job becomes Contracted only through signatures or an uploaded wet-signed copy (question 9).

### Company Books (designed fresh; owner, Oct 28)
These cover what the Project Builder knows: jobs, invoices, payments, job costs. Overhead, payroll and bank balances stay in the accounting system, and each page says so.

| Page | Shows | Function |
|---|---|---|
| Dashboard | Contracted this year, collected in the last 30 days, what customers owe (overdue part), coming due in 14 days, open quotes and win rate, gross margin; a **Needs attention** list (overdue invoices, factory orders waiting on a deposit, payments without a check #, invoices that don't match the contract); deliveries in the next 30 days with the balance still owed. | `FMBooks.dashboard` |
| Pipeline | **Redesigned (owner, Oct 28).** Four totals: quotes out (with how many need a follow-up after 30 days), in production, finishing up (each with what's still owed), and win rate. A bar shows where open work sits by value. Then one table per group: **Quotes out** (oldest first, "follow up" flag), **In production** (signed → factory ordered) and **Delivered, finishing up**, sorted by delivery date. Each row has a stage meter, value, collected % and what's owed, delivery date (estimate) and the next step; **Complete** and **Lost** are folded away. | `pipelineGroups` |
| Deposits due | Every unpaid invoice, soonest first: overdue, next 7 days, 8–30 days, later, no date. Flags deposits the factory order waits on. Record payment from each row. | `depositsDue` |
| Reconcile | Per signed job: invoices = contract? payments recorded with a check #? supplier cost on file? overpaid? marked final-paid with money still owed? Bank matching stays in the accounting system. | `reconcile` |
| P&L | For the period (this month, last month, this quarter, year to date, last 12 months): jobs contracted in the period with revenue (sales tax taken out), cabinet cost, courtesy absorbed, gross profit and margin; plus cash collected and its sales-tax share. | `profitAndLoss` |
| Balance sheet | Owed to you (unpaid invoices, overdue part); held for others (deposits on work not yet delivered, sales tax collected); signed work not yet invoiced. | `balanceSheet` |

Definitions: **revenue** = contract total − sales tax; **cost** = supplier price on the quote (replace with supplier invoices when they're recorded); **courtesy** = what approved no-charge change orders absorbed; a job counts in the period it was **contracted** (signed).

### The flows (all owner decisions applied)
- **New Project** (§15): 5 steps with a live total and a draft that survives leaving; pricing per job (defaults 35 / 12 / 2 / 7.9 / $640 / 50-50, or copy from a past job), per-line markup with "edited" lines kept, at-cost items, priced-by-bid option; Create gives the next job code (`FM-YYMM-NNN`), saves a Quote with its invoices (deposit due on signing, last payment at install), and logs who created it.
- **Contract** (§16): ready check, the Fremont Makers signer picked per job from the approved list, three ways to send, pricing frozen while out, Contracted only when everyone has signed or a wet-signed copy is uploaded; the deposit becomes due that day.
- **Change orders** (§17, §19): only on signed jobs; reason + note; cabinets ± and supplier PDF that only adds; wrong-color check; priced with the job's settings; nothing preselected; charged ones go out for signature and get their **own invoice** when signed (and add their sales tax and cost to the job's books); courtesy ones wait for the owner's approval and record what the shop absorbed.
- **Payments:** amount (not more than owed), date (not in the future), method, and a check number for checks; logged with who recorded it.

### What's simulated in the preview (Hermes builds these for real)
1. **Sign-in and access.** "Signed in as" is a picker; production needs real employee logins. Access levels are on the Users page (§23): today everyone has Full access, so anyone can approve courtesy change orders and void or reopen (question 3).
2. **Storage.** `FMStore.create({ storage })` takes `{ load(), save(state) }`; the preview passes browser storage. In production pass the shared server database, and record each `update()` / `addJob()` / `recordPayment()` as its own server write with the user and time (the activity log, §10).
3. **Dropbox Sign** (§16): the preview fires the same events `FMContract.applyEvent` reads; the server makes the real calls and receives the callbacks.
4. **Supplier PDF import.** The preview offers the sample orders. Port the existing tool's Wholesale Cabinets PDF parser (read the code; don't change the old tool) into one shared import used by New Project and change orders (§15).
5. **Files.** Signed PDFs and wet-signed uploads go to file storage with their SHA-256 (§14, §16).

### Acceptance (preview numbers)
- [ ] `node tests/books.test.js` → 7 passed; `node tests/store.test.js` → 6 passed.
- [ ] Pipeline (starting jobs): quotes out **$5,209.36** (the sample quote FM-2610-101, preview only); in production **$91,861.16** with **$47,767.46** still owed (Penrose 79.6% collected, Willow Creek 43.7%); Como House under Lost.
- [ ] Starting jobs: Willow Creek's change order is attached (contract **$80,888.05**); Penrose **$10,973.11** with its courtesy change order; Como House lost.
- [ ] Dashboard: contracted this year **$91,861.16**; customers owe **$47,767.46** ($8,740.71 overdue); needs attention: the overdue Willow change order invoice and Penrose invoice 1's missing check number.
- [ ] P&L year to date: Willow Creek gross profit **$25,436.33**, Penrose **$2,932.66** (after the $1,652.70 courtesy).
- [ ] New project for Braddy with the Penrose PDF: **$8,354.55** on defaults, **$8,785.09** after copying Penrose's settings; contract sent, signed by buyer and countersigned → Contracted, deposit due today.
- [ ] Change order on that job (+1 BC24, −1 WF342) prices at **$420.49**; once signed the contract is **$9,205.58**, it has its own invoice, invoices still match, and the job's tax becomes **$652.96** and cost **$6,062.83**.
- [ ] A courtesy change order waits for someone with Full access to approve it; once approved, the P&L shows what was absorbed.

---

## 23. Elevations and Users (2.1.0)

**Status: built in the Phase 2 preview, ready for the server.** Owner, Oct 28: the current Elevations screen was "a very first attempt" (recording 1:48 PM): boxes placed by hand that overlap, no snapping, wall-level settings only, SKUs listed with generic labels, and a print that isn't usable. The goal: pull the SKUs and their specs in from the supplier PDF, place them, draw them with measurements, show them in 3D, and export. It's used **while quoting**; the agreed SKUs and elevations go into the **contract packet**.

### Where the cabinets come from
- The job's quote lines, which came in from the supplier PDF in New Project (or a change order). Nothing is typed twice, and supplier import stays in those two places (owner decision, §15).
- **Sizes are read from each SKU code** by `FMElev.parseSku`: `W3042` wall 30″ × 42″ × 12″; `W362424` 36″ × 24″ × 24″; `WC2442` (Dark Hickory naming) wall; `B33` / `BC33` base; `SB36` sink base; `3DB24` 3-drawer base; `VS30` vanity sink base (21″ deep); `3VDB12` vanity drawers; `F342` / `WF342` 3″ filler 42″ tall; `U188424` tall utility; and others. Trim and accessories (`TKC`, `TUK`, `SM8(SCR)`, `ACM8`, `LACM8`, `OCM8`, `SCR`, `TK8`, `DWP3`, `WSV42`, `BSV`, `S2496`) are listed but not drawn.
- Codes the tool can only guess are marked **check size** (`DC224` is read as a 2-drawer base 24″ wide; `PWB18K`, `VDC42RS`, `FP9624-1.5`). Unknown codes (for example `FPV4296` from the recording) say **enter size**. A size entered once is saved on the job (`job.elevations.sizes`) and used everywhere on it.
- **Hermes:** when you port the Wholesale Cabinets PDF parser, keep the full SKU (with the color suffix); `parseSku` splits the suffix itself. If the PDF lists dimensions, pass them in as `sizes` and they win over the code.

### How it works (job → Elevations tab)
- **Rooms → walls.** Each wall has a length, ceiling, where it is in the room (back, left, right, front, for the 3D view), and heights: toe kick 4 1/2″, base 34 1/2″, countertop 1 1/2″ (36″ counter), 18″ to the uppers, soffit. Either end can be marked as a corner another wall's cabinets run into (it reserves 24″ at the base and 12″ at the uppers).
- **Two runs per wall, lined up automatically** left to right: an upper run and a base run. Nothing overlaps; an item can have "space before" it, and ← / → reorder. Uppers hang from one top line (the tallest 30″+ upper, or 42″ when the ceiling allows), so a short cabinet over the fridge or range lines up with the rest; uppers step past anything tall below them (pantry), but sit above a fridge.
- **Corner cabinets** (`layoutRoom`): blind corners (`BBC42`, `WBC2730`) and diagonal / lazy Susan corners (`LS36`, `BLS36`, `DCB36`, `WDC2430`). Put one at the end of a run where two walls meet and the wall it meets automatically sets aside its footprint (36″ for a 36″ lazy Susan, 24″ for a blind base, 24″ for a 24″ diagonal upper) and labels the corner. A corner cabinet in the middle of a run is flagged, and so are two walls whose base cabinets both run into the same corner.
- **Floor plan** (view beside 3D room): seen from above, with walls, windows, door swings, base cabinets and appliances (solid), uppers (dashed), diagonal corners drawn angled, the blind part of a blind corner dashed, each wall's length, each cabinet's width, and an island's distance from the back and left walls.
- **Islands and peninsulas:** a wall can be "Island or peninsula" with its length and its distance from the back and left walls (0 from a wall makes a peninsula). No uppers (flagged if added), a 10″ counter overhang on the seating side, and it shows in the floor plan, 3D and print.
- **Crown molding** is drawn on uppers (on the face when the uppers reach the ceiling) and in 3D. Per wall: Automatic (on when the quote has crown: ACM, LACM, CM, SCM), On or Off. **Trim check** in the From the quote panel: crown and toe kick feet quoted (8′ sticks unless the code says otherwise) vs about how much the drawings need, counting open-end returns plus 10% for cuts.
- **Staggered uppers:** each upper has "Raise / lower top" (+ raises, − lowers); a top that would go past the ceiling or soffit is flagged.
- **Sizes from the supplier PDF:** if an imported line has width / height / depth, those are used before the SKU code (`FMElev.sizesFromLines`), and staff-entered sizes still win. **Hermes:** have the PDF import keep those columns when the supplier prints them.
- **Drag cabinets along the wall** (`FMElev.moveItem`). Drop in open space and it lands there, snapping to a neighbor's edge, a wall end, or a window or door edge within 2″, otherwise to the nearest 1/4″; nothing else moves. Drop it onto other cabinets and it changes the order, with the rest closing up. While dragging, a label shows where it will land. A plain click still selects it. The selected item also has a **From left** box for typing an exact position. Every move is logged. Works with a mouse or a finger (horizontal drags; the page still scrolls vertically).
- **Appliances and spaces:** dishwasher, range, fridge, washer, hood, microwave, open space (marked "by others" on the print).
- **From the quote panel:** every quoted cabinet with placed / quoted (for example `W3342 2 / 2`), **Add** to the wall you're on, and **Place the rest on this wall** (adds what fits, in quote order; fillers and panels are left for you to put where a gap needs closing). Extras not on the quote are flagged.
- **Checks on each wall:** run too long for the wall, a few inches left at the end (add a filler), a cabinet covering a window or door, uppers hung too low over the counter, a tall cabinet that won't fit under the ceiling or soffit, a size that's needed. Click a cabinet in the drawing to select it.
- **Drawing:** front elevation with measurements: wall length, each upper and base width, base run total, and the heights (toe kick, base, counter, gap, uppers, ceiling); SKU on each cabinet, door and drawer faces, countertop, toe kick, windows and doors.
- **3D room:** every wall placed where it is in the room; drag to turn, tilt slider, turn buttons. For look and layout; measurements come from the wall drawings.
- **Versions:** "Save version" keeps a copy (who, when); "Go back to this" restores it while quoting.
- **Print / save PDF:** one sheet per wall (drawing + numbered cabinet list with W × H × D, anything still to resolve), then a floor plan and a 3D sheet per room, with the job header. **Save version** shows an "Open PDF of version N" button right away, and every saved version has its own Open PDF button. The viewer's button reads "Print or save PDF". If the page is in a frame that blocks the print window (the claude.ai preview does), it says so and offers **Download to print**: one HTML file with the pages, styles and logo built in that opens its own print window. On fremontmakers.com the button prints directly; keep the fallback anyway. Builder orders draw **per model** (San Luis, Mesa Ridge…).
- **Locking:** editable only while the job is a quote. Once the contract is out for signature it's locked with the price; after signing it's read-only and changes go through a change order (next item). Signed jobs with no drawings say "No elevations on file".
- **Layout checks (2.4.0, `FMElev.roomChecks`, run by `layoutRoom`):** planning advice shown under each wall drawing and for the whole room in the floor plan, kept apart from the errors above and never blocking anything. It checks:
  - **range:** at least 12″ of counter on one side and 15″ on the other; not under a window; a wall cabinet over it at least 30″ above the cooktop unless a hood or microwave is drawn
  - **sink base:** 18″ of counter on one side and 24″ on the other
  - **fridge:** 15″ of counter beside it, and a filler when it is tight to a wall
  - **dishwasher:** on the sink's run and within 36″ of the sink
  - **corners:** drawers, a dishwasher or a range right against a corner, or any cabinet right against a blind corner, needs a filler (about 3″)
  - **island walkways:** 42″ is usual, and under 36″ is flagged
  
  Counter on each side counts the touching countertop cabinets (and the dishwasher) plus a corner cabinet at the wall end. The rules live in `FMElev.RULE`; change them there if the shop's standards differ.
- **Change orders revise the drawings (2.4.0):**
  - When the contract is signed, the drawings are kept as an **As signed** version.
  - A change order that changes cabinets and is in force (signed by the buyer, or an approved courtesy) puts a banner on the Elevations tab, e.g. "Change order 1 changed the cabinets (−B18 ×1, +3DB18 ×1)". The status reads "Needs a revision", and the change order list says "Elevations need a revision for this change".
  - **Start revision** opens the drawings for editing. It takes the removed cabinets off the walls with the neighbors left where they are (`FMElev.reviseRooms`), and the quote list now shows the changed cabinets (`FMElev.applyLineChanges`), so the added ones are "to place".
  - **Save revision N** saves it as a version labeled "Revision N · change order M". That version becomes the current drawing set, and its PDF header says so.
  - **Cancel revision** puts the drawings back.
  - One revision at a time, in change order order.
  - **Hermes:** store `elevations.revision` (open) and `elevations.revisions[]` (done: n, coId, coNumber, version, who, when). Show the latest revision with the change order paperwork.
- **Undo and redo (2.5.0):** Undo / Redo buttons beside Save version, plus ⌘Z / Ctrl+Z and Shift+⌘Z / Ctrl+Y (typing fields keep their own undo). Every drawing edit can be undone: drags, adds, removals, sizes, wall and room settings, copies. The button's tooltip names the step, and each undo is logged ("Elevations: undid …"). It's per job, for the session, the last 50 steps. Starting, saving or canceling a revision clears it, and saving a version isn't an undo step. **Hermes:** keeping it in the browser is fine; the server just saves each result as usual.
- **Copy rooms (room templates, 2.5.0):** "Copy rooms from another model or job" under the room tabs while editing. It lists the other models on this job and every job with drawings. Walls, windows, doors and layout copy over with new ids (`FMElev.copyRooms`). Each cabinet is matched to this quote by its code, so a color change carries over (`B33-SBW` → `B33-UMO`). Codes this quote doesn't have keep their SKU, are named in the message, and show as extra on the quote list. A room name that's taken gets " (copy)". Staff-entered sizes come along. It can be undone.
- **Duplicate project (2.5.0):** a **Duplicate project** button on every job opens New Project already filled in.
  - **What it copies:** the customer, signer and email; one home or a builder order with each model and its house count; the cabinet lines after change orders; the job's pricing (each line keeps its own markup, so the copy prices the same; a job with per-model markup, like Willow Creek, keeps the company default for new lines); and the drawings.
  - **What starts blank:** the project name gets " (copy)"; the address and install date start blank.
  - **Adding cabinets:** it opens on the Cabinets step, which has a new **Add cabinets from another supplier PDF**. That adds to the list: a SKU already there gets its quantity raised. The original PDF picker still replaces the list.
  - **Creating it:** the new job gets the drawings (rooms keyed to its models' names), `duplicatedFrom`, and an Activity entry "Duplicated from FM-…". Added cabinets show as "to place" on Elevations.
  - **Old-tool jobs:** a job priced in the old tool says the new total uses the corrected quote math (question 6), so it can differ from the original.
  - **Unfinished draft:** if there's already a New Project draft, it asks before replacing it.
- **Fix (2.5.0):** change orders already reflected in a job's cabinet lines (the seeded Penrose CO 1, and any signed change order that rewrote the lines) carry `inLines: true`. The Elevations tab no longer applies them a second time; before this, Penrose would have shown VDC42RS ×2 and DC224 ×4.
- **Buy Wholesale Cabinets 2026 catalog (2.4.1):** read from the catalog PDF on buywholesalecabinets.com (Catalog page). Orders are the 2-letter door style, a dash, then the code: `SW` Shaker White, `GR` Shaker Gray, `CW` Charleston White, `SE` Shaker Espresso, `NB` Navy Blue, `TC` Treasure Chest, `AG` Green Shaker, `IB` Black Shaker. Width comes before height (`W1830` is 18″ wide, 30″ tall). Now read from the code:
  - **Wall:** `W…GD` glass doors; `DCW2430/36/42` diagonal corner; `WER2430/36/42` easy-reach corner; `AW1230/36/42` angle end; `MO3030/36/42` microwave; `WSD630` spice drawers; `WD1848/54/60` tower; `PR3015` plate rack; `WRC…` wine rack; `OE630/36/42` open end shelf.
  - **Base:** `BFH12–36` full-height doors; `ERB33/36` easy-reach corner; `CSB36` corner sink; `FSB36` farmhouse sink; `BWB18` waste basket; `MB30/33` microwave; `BT09`; `SPB6/9`; `BSDC6` (12″ wide); `BES12`; `BEC24`; `DFB18` (21″ deep).
  - **Tall:** `O308424…O339624` oven pantries.
  - **Vanity:** `VSD36/42/48`; `V3021DL/DR` combos.
  - **Fillers and panels:** `F396/F696` tall fillers (96″, on the floor, not the uppers); `DWR3` dishwasher return; `REPV2496/2796` refrigerator end panel (1 1/2″ thick).
  - **Listed, not drawn:** `FPV4296` (finish plywood panel 42″ × 96″ × 1/4″, which was "enter size" before); `USV`, `TDEP`, `WDEP`, `BDEP`, `VDEP`, `SBF4242`, `RS…`, `FS…`, `VA…`, `SD`, and moldings `CM8`, `RCM4S(LCM)`, `BCM8(DCM)`, `COV`, `FBM`, `LRM8`, `ALRM8`, `SHM`, `BAM`.
  - **Trim check:** `CM`, `RCM`, `BCM` and `COV` count as crown; all moldings are 8′ sticks.
  - **Blind corner base:** in the catalog the box is 3″ narrower than the code (`BBC36` is 33″, `BBC39` is 36″, `BBC42` is 39″) and installs in the code's width plus up to 3″ with a filler (not included). SW- codes are drawn at the box width; other suppliers keep the code width.
  - **Not in this catalog:** `DC224`, `DC324`, `PWB18K`, `VDC42RS` and `FP9624-1.5` (Dark Hickory, `-VDH`) stay marked "check size" until that supplier's spec sheet is in hand.
- **Supplier codes with the colorway first (2.4.0):** Buy Wholesale Cabinets SKUs like `SW-U188424` (White Shaker; utility 18″ × 84″ × 24″) read correctly. The prefix is treated as the color, and the code after it is read as usual. Their product pages list W × H × D for every item, and their 2026 catalog PDF (buywholesalecabinets.com, "Catalog") should confirm the codes that are still guesses.
- **Contract packet:** the elevation sheets follow the Final Job Quote, and the summary page says so. The Contract tab shows whether every quoted cabinet is on an elevation (a note, not a blocker).

### Files
`src/fm-phase2-elevations.js` (FMElev: sizes, layout, corners, checks, drag and drop, elevation / floor plan / 3D drawings, trim check, layout checks, change order revisions; **20 tests** in `tests/elevations.test.js`), `src/fm-phase1-docs.js` 1.1.0 (`renderElevationDocs`; packet takes `opts.elevations`), print styles in `src/fm-phase1-print.css`, screens in `preview/phase2-elevations.js`. Saved on the job as `job.elevations = { rooms: [{ id, name, set, walls: [...] }], sizes: {}, versions: [], revisions: [], revision: null }`.

### Users (owner, Oct 28)
- **Users page** (sidebar → Company → Users): **Kristy Slaughenhaupt** (kslaugh@unbridled.com), **Tayler Slaughenhaupt** (email later), **Lindsay Wyss** (lwyss@unbridled.com), **Tim Slaughenhaupt** (tslaugh@unbridled.com), all **Full access**: create and price projects, draw elevations, send, void or override a contract, reopen a lost project, approve courtesy change orders, record payments, manage users. Add, remove (never the last Full-access user or yourself), and set access. **Coordinator** is listed as "not set up yet"; add its limits when it's needed.
- **Signs for Fremont Makers:** a checkbox per user; the Contract tab's signer list is these users. **All four sign for Fremont Makers (owner, Oct 28).** The signer is still picked job by job (question 10). A signer needs an email address before they can be picked, because Dropbox Sign sends there.
- **Hermes:** users and access live on the server with the employee sign-in (§22, item 1). Store each user's name, email, access level and "signs contracts"; log who changed them.

### Acceptance
- [ ] `node tests/elevations.test.js` → 20 passed; `node tests/docs.test.js` → 9 passed.
- [ ] Sample quote **FM-2610-101** ($5,209.36, San Luis cabinets, preview only): Kitchen → Sink wall 10′ 6″ fits exactly (B33, dishwasher, SB36, B33; W3342 × 2 around a 30″ window); Range wall shows the fridge with W362424 above it, W3018 over the range, the corner hatched, and "6″ left at the right end of the base run".
- [ ] From the quote: 9 of 12 placed; Bathrooms → Hall bath → Place the rest puts both VS30s on (11 of 12); F342 is left for you to place.
- [ ] On Sink wall, drag the left W3342 a little to the right: it lands where dropped (for example 10 3/4″ from left) and the other W3342 stays at 93″. Drag the right B33 onto the dishwasher: the order becomes B33, B33, dishwasher, SB36 with no gaps.
- [ ] Change Sink wall to 120″: both runs say "6″ too long"; back to 126″: "Everything fits".
- [ ] Range wall's layout checks say the refrigerator is tight to the wall (leave a filler); Sink wall says the checks look right.
- [ ] On a signed job with drawings, a signed change order that swaps B18 for 3DB18: the banner appears; Start revision takes B18 off (the range check then shows 0″ of counter on its right); Add 3DB18; Save revision 1 → status "Revision 1 · change order 1 · current", versions list "As signed" and "Revision 1 · change order 1", and the change order says "Elevations: revision 1 drawn."
- [ ] 3D room turns by dragging; Print gives 3 wall sheets and 2 3D sheets; Open contract packet adds them after the quote.
- [ ] Send the contract → the tab says "Locked while the contract is out for signature" and nothing can be edited.
- [ ] Users page lists the four users with Full access; Kristy (kslaugh@unbridled.com), Lindsay (lwyss@unbridled.com) and Tim (tslaugh@unbridled.com) can be picked as the signer; Tayler shows "add an email".
- [ ] Kitchen → Floor plan: Sink wall across the back, Range wall down the left with its 24″ corner set aside, measurements on each wall. Crown is drawn on the uppers (the quote has ACM8) and the trim check shows crown 16′ quoted and toe kick 24′ quoted.
- [ ] Save version → "Open PDF of version 1" appears in the confirmation; the PDF says "Version 1 · saved … by …". Print adds a floor plan sheet before each 3D sheet.
- [ ] Sidebar: "+ New project" is the first, filled button; no empty gap above Paper / Dark. Contract, Documents and Invoices tabs list documents as rows (the contract packet first), each row opening it; no separate "Open contract packet" buttons.

---

## 24. Field measure (2.6.0)

**Status: built in the Phase 2 preview, ready for the server.** The owner asked (Oct 29) for a way to measure on site and have the numbers land on the job. Default choices, each easy to change: who measured is recorded on every visit (staff by default; builder or buyer with a name); a visit can be for an existing project or for a lead with no project yet; the buyer can confirm the measurements (optional, prints on the sheets); offline use on a phone is a server job (below).

### Screens
- **Sidebar → Projects → Field measure** (`#/measure`): site visits, newest first, each with its project or lead, date, who measured, rooms and walls, and a status ("3 to finish", "Ready to use", "In FM-…"). **Start a site visit** for a project (pick it) or a lead (customer and address).
- **A visit** (`#/measure/<id>`), built for a phone (on a narrow screen the menu shrinks to the project links):
  - **Who measured:** a name, plus Fremont Makers, builder or buyer.
  - **Rooms:** tabs, each with its name, ceiling, soffit and notes.
  - **Walls:** one card per wall, one open at a time. Each has a name, where it is (back, left, right, front, island), and its length, typed the way a tape reads (`10' 6 1/2`, `126 1/2`, `34-5/8`, `¾`). The value is shown back as feet and inches and saved to the 1/16″.
  - **Windows and doors:** from left, width, height, and height off the floor.
  - **Outlets and plumbing:** drain, water, gas, outlet, switch, vent or light, each measured to its center from the left and off the floor.
  - **Photos:** from the phone's camera, shrunk to 1024 px.
  - **Notes** for each wall, and a **live drawing** of the wall to check against.
  - **Hints from the drawing:** for a project, the drawing's length shows as a hint ("plan says 126″"), and a field number that differs by 1/4″ or more is called out.
  - **Done with this wall** opens the next one.
  - **"Before you leave the house":** what's still missing (`FMMeasure.checkVisit`: no length, an opening past the end of the wall or above the ceiling, no height off the floor, and so on), the buyer's confirmation, notes, and **Compare and use on FM-…** (project) or **Start a project from this visit** (lead).
- **Job → Elevations:** **Measure on site** starts a visit with the job's rooms and wall names already listed (the numbers are measured fresh). When the job has a visit:
  - **Field measurements** compares every wall: drawing, field and difference, with differences highlighted.
  - **Use field measurements** puts the field numbers on the drawings (`FMMeasure.applyToRoom`) and keeps every cabinet. Walls are matched by name, then in order; new rooms are added. You can undo it.
  - The layout and checks rerun at once. For example, the sample Sink wall measured 125 1/2″ against 126″ drawn, so its runs now show "1/2″ over".
  - On a signed job it only compares: "The drawings are signed. If the field numbers change the cabinets, start a change order."
- **A lead's visit → New Project:** customer, address and the measured rooms come along (`d.elevations`); add the cabinets from the supplier PDF in step 3. The new job's Activity log says "Started from the site visit on …", and the visit is linked to it.
- **Drawings and print:** outlets and plumbing are drawn on the elevation over the cabinets, so a drain can be checked against the sink base. The wall panel shows "From the field" (who, when, buyer's confirmation, notes and photos). Each printed sheet says "Field measured Oct 29, 2026 by … · confirmed by the buyer, …" and any field note (`renderElevationDocs` takes `page.note`).

### Files
`src/fm-phase2-measure.js` (FMMeasure: `parseLength`, `fmt`, `checkVisit`, `toElevationRoom`, `applyToRoom`, `compare`; **5 tests** in `tests/measure.test.js`), `preview/phase2-measure.js` (screens), `src/fm-phase2-elevations.js` (walls carry `marks`, drawn on the elevation), `src/fm-phase1-docs.js` (`page.note`). A visit's shape is at the top of `src/fm-phase2-measure.js`; Elevations rooms gain `measured: { visitId, by, role, on, confirmedBy }` and walls `marks`, `photos`, `notes`, `measured`.

### Hermes
- Store visits and photos on the server; the preview keeps them in the browser (`fm_phase2_visits`, one key per photo). Photos go to file storage (§22, item 4), each with its SHA-256.
- **Works without signal:** the phone keeps editing the visit while offline and syncs when back online. A visit is edited by one person at a time; if two copies collide, keep both and ask.
- Log every visit change with the user and time, like job changes. "Use field measurements" is one job change ("Elevations: used field measurements from …").

### Acceptance
- [ ] `node tests/measure.test.js` → 5 passed; `node tests/elevations.test.js` → 20 passed.
- [ ] Sample quote FM-2610-101 → Elevations → **Measure on site**: the visit lists Kitchen (Sink wall, Range wall) and Bathrooms (Hall bath); the first wall without a length is open, with "plan says 126″".
- [ ] Type `10' 5 1/2` for Sink wall: it shows "= 10′ 5 1/2″" and "1/2″ shorter than the drawing (126″)". Add a window (47 1/2 from left, 30 × 36, 3′ 8 off the floor) and a drain (63, 18): the wall's drawing shows both.
- [ ] Range wall 132, Hall bath 60 1/4, tick the buyer's confirmation with a name: status "Ready to use".
- [ ] Back on the job: the comparison shows Sink wall −1/2″, Range wall ✓, Hall bath +1/4″. **Use field measurements**: Sink wall becomes 10′ 5 1/2″ and its runs say "1/2″ over"; the drain shows on the drawing; Undo puts it back. The printed sheet says "Field measured … confirmed by the buyer, …".
- [ ] Field measure → Start a site visit → For a lead "Garcia family", one wall `12' 3` → **Start a project from this visit**: New Project has the customer and address, and creating it gives a job with that room drawn (147″ wall).
- [ ] At phone width (375 px) the visit page shows only the project links in the menu, inputs are at least 44 px tall, and nothing scrolls sideways.

---

## 25. Customers, templates and finance exports (2.7.0)

**Status: built in the Phase 2 preview, ready for the server.** The owner asked (Oct 29) for a customer area with profiles and templates for repeat homes and multi-house setups like Willow Creek, and for report exports for finance.

### Customers (sidebar → Projects → Customers)
- **List** (`#/customers`): every customer with kind (builder, homeowner, other), who signs and their email (or "no email"), projects and how many are active, open balance, and templates. Search by customer or contact. **+ Add customer**.
- **Profile** (`#/customers/<id>`):
  - **Contacts:** name, role (signs contracts, gets invoices, on site / superintendent, other), email, phone, and a "Signs contracts" box.
  - **Addresses:** job sites and billing, each with a label ("Willow Creek, phase 2").
  - **Notes.**
  - **Their projects:** stage, total and balance; the header shows projects, total contracted and open balance.
  - **Checks:** a duplicate name, an email that doesn't look right, and a signer with no email (Dropbox Sign needs one).
  - **New project for this customer** starts New Project with the signer, email and site filled in.
- **Profiles start from the jobs** (`FMCustomers.fromJobs`): each customer on a job gets a profile, and the job's signer and site are added once. Change orders filed as projects are skipped. Only real email addresses are taken (the Willow Creek record holds a note there, not an address). A name with Builders, Homes, Construction, Estates and the like starts as a builder.
- **Hermes:** make customers a server table with an id. Link jobs by `customerId` (new jobs already carry it) rather than by name. Keep `name` on the job for the old records. In the preview, a customer with projects can't be renamed, because projects are matched by name there.

### Templates
- **What a template holds:** one home, or a builder order with several models. Each model has its usual house count, its cabinet lines (after change orders, with supplier cost as of the day it was saved) and its drawings (`FMCustomers.templateFromSets`).
- **Never pricing.** Markup, discount, G&A, tax, assembly and the payment plan stay per job (owner rule). New projects from a template start at the company defaults; "Copy from a past job" on the Price step brings over a customer's usual numbers.
- **Save one:** **Save as template** on any job's header, or **Save as a template** on the customer's profile (pick one of their projects). The name defaults to the project's name, or the customer's when the project name is just house counts. Templates can be renamed or deleted (tap twice to delete).
- **Use one:** **New project from this** on the profile, or pick the customer in New Project and choose one of their templates on the Customer step.
  - The draft gets the customer, the signer and email from the first contact who signs, the first site address, the homes or each model with its house count, the cabinets and the drawings (keyed to the new models).
  - A note says where it came from and that pricing is at the defaults. Supplier costs can be refreshed by adding or replacing a supplier PDF on the Cabinets step.
  - The new job logs "Started from a customer template" and carries `fromTemplate`.
- **Sample:** the preview makes a starting template from Willow Creek, "Willow Creek Estates · 5 models": San Luis, Mesa Ridge, Sangre Vista, Pinyon Crest and Cimarron Peak, 2 houses each, 77 cabinet lines.

### Reports & exports (sidebar → Company books → Reports & exports, `#/books/exports`)
- **Period:** this month, last month, this quarter, last quarter, year to date, last year, or custom dates.
- **Five reports** (`FMReports`). Each shows its row count and totals, can be opened on screen (first 50 rows), and downloads as CSV. **Download all** gets every non-empty one.
  1. **Jobs:** contract, change orders, current contract, sales tax, revenue before tax, invoiced, paid, balance, cabinet cost, courtesy absorbed, gross profit and margin. Signed jobs only; a box adds open and lost quotes.
  2. **Invoices:** amount, paid, open, status (Paid, Open, Overdue, Void) and days overdue.
  3. **Payments received** in the period: date, method, check number or reference, amount, and the sales tax inside it (the job's tax over its contract total).
  4. **Sales tax** by job: tax on contracts signed in the period, and tax inside payments received in the period. The accountant decides which basis to file on.
  5. **Change orders:** removed and added SKUs, what was charged, what the shop absorbed, and whether that is an estimate or final.
- **The files:** CSV with a byte-order mark (so Excel reads "Cañon City"). Money is plain dollars (`10500.00`) so spreadsheets can add it up, and each file ends with a Total row. Cells that start with `=`, `+`, `-` or `@` are quoted so a spreadsheet won't run them as formulas. File names look like `fremont-makers-payments-2026-10-01-to-2026-10-31.csv`.
- **Sample check:** year to date, the two signed jobs total $91,861.16 (Willow $80,888.05 + Penrose $10,973.11), $44,093.70 has been paid, and $1,652.70 was absorbed. These match Company Books.
- **Hermes:** run the same functions on the server data. The download is a plain file. If finance later wants a direct QuickBooks or Xero connection, the Payments and Invoices reports are the starting point.

### Files
`src/fm-phase2-customers.js` (FMCustomers), `src/fm-phase2-reports.js` (FMReports), with **8 tests** in `tests/reports.test.js`; screens in `preview/phase2-customers.js` and `preview/phase2-reports.js`; New Project changes in `preview/phase2-flows.js` (`fromTemplate`, template choice on the Customer step, signer and site filled in from the profile).

### Acceptance
- [ ] `node tests/reports.test.js` → 8 passed.
- [ ] Customers lists Braddy Builders (builder), Sample quote, Stonewall Holdings and Willow Creek Estates (builder). Willow's signer Rod Stambaugh shows "no email", and the profile says he needs one for Dropbox Sign.
- [ ] Add his email and a site "Lots 11-20, Willow Creek Dr…": the warning goes away. **New project from this** on "Willow Creek Estates · 5 models": New Project has Willow Creek, Rod and his email, the new site, a builder order with the 5 models × 2 houses and 77 lines, and pricing at the defaults.
- [ ] Penrose job → **Save as template**: Braddy Builders gets "Penrose template · One home · 18 cabinet lines".
- [ ] New Project → pick Willow Creek Estates: signer, email and site fill in, and the template button shows.
- [ ] Reports & exports, Year to date: Jobs 2 rows, $91,861.16; Invoices 6 rows, open $47,767.46; Payments 3 rows, $44,093.70 with $2,690.43 tax; Change orders 2 rows, $8,740.71 charged and $1,652.70 absorbed. Download CSV gives files that open in Excel with the Total row.

---

## 26. Hosting the preview: stored files, "not live" bar (2.7.1)

The owner put `phase2.html` on the site (Oct 29). It ran as the preview, with sample data in the browser and the stored PDFs not opening. That's expected until the server work in §22 is done. Three small changes make the hosted preview honest and useful in the meantime:
- **"Preview, not the live tool" bar** at the top of every page: sample data, saved only in this browser, nothing shared, backed up or sent; don't enter real jobs. It goes away when `FM_CONFIG.live` is `true` (set in the small settings block at the top of `phase2.html`). Set it only once the server database and sign-in are connected.
- **Stored originals open from a `files` folder.** Until the server's file storage is in place (§22, item 4), Open on a signed contract or supplier order looks in `FM_CONFIG.filesBase` (default `files/`, next to `phase2.html`).
  - **Names:** the file can have its exact name (`FM-2609-314 · Braddy Builders.pdf`) or a plain version of it (`FM-2609-314-Braddy-Builders.pdf`; some hosts are fussy about spaces and "·").
  - **The check:** the browser works out the file's SHA-256 and shows the PDF only if it matches the one recorded at signing ("✓ Same file as the signed original"), with Open in a new tab and Download. A different file under that name is refused ("This isn't the signed copy"). A missing file gets instructions.
  - **Privacy:** nothing is uploaded anywhere. The check needs https, which the site has; on plain http it shows the file marked unchecked.
- **The three files** and their plain names:
  - `FM-2609-314-Braddy-Builders.pdf`
  - `Updated-Braddy-WholesaleCabinets-1000173203-2.pdf`
  - `Willow-Creek-Full-House-Order.pdf`
- **Keep the `files` folder out of public reach.** These are signed customer documents. Until staff sign-in exists, put the hosted preview and its `files` folder behind the site's password protection, or take them down.
- **Paper / Dark toggle** in the sidebar: the two halves now fill the box (no empty strip beside Dark).
- **Hermes:** at launch, Open reads the same files from server storage (keep the SHA-256 check), and `FM_CONFIG.live` becomes `true`. Remove the `files` folder from the web root.

---

## 27. Needs attention as task rows; link styling (2.7.2)

Owner, Oct 29: the Dashboard's "Needs attention" items were whole sentences styled as links, in the browser's visited purple. They now follow the pattern business tools use for things to do (Shopify Home's to-do list, "action required" lists): one row per task, with the action as a button, not a link.
- **Each row** has a status label (Overdue, Waiting, Check), a short title ("Invoice overdue", "Deposit needed before the factory order", "Invoices don't match the contract", "Invoice overpaid", "Check number missing", "Finished job still owes money"), the customer and job code, one line of detail, the amount, and one button that goes where it gets fixed ("Record payment", "Collect deposit", "Review invoices", "Add check number", "Review payments"; each opens the job's Invoices tab). Every action button has the same filled style (owner, Oct 29).
- **On a phone**, the label sits above the title, and the amount and button share the last line.
- `FMBooks.dashboard().attention[]` items now carry `kind`, `status`, `title`, `customer`, `detail`, `amountCents`, `action` and `tab`, besides the old `text`. Dates in the detail read "Sep 16, 2026".
- **Links across the app** use the ink color with a soft underline (stronger on hover), never browser blue or visited purple. Buttons drawn as links have no underline, and the sidebar and tabs have none.

## 28. Owner feedback batch, Oct 29 (2.8.0)

`UPGRADE-2.7.2-to-2.8.0.md` lists each changed file; this section is the reference.

**Navigation and tables**
- Sidebar section headings (Projects, Company books, Company) are bolder, with a rule under each. **Elevations** is a new page under Projects (`#/elevations`): every project's drawing progress, layout checks and status, with projects still being drawn first. The drawing itself still happens in each job's Elevations tab.
- Row buttons (Open, Show SKUs, Remove) sit in the middle of their row (`td.p2-act`). Phase 2 tables have a 680px minimum width, so the last column stays in view on a small laptop.

**Addresses: `src/fm-phase2-address.js` (FMAddress, new; tests/address.test.js)**
- Entered as Street, City, State, ZIP. State defaults to Colorado and can be changed (50 states and DC). Used in New Project, customer profile addresses and field measure leads.
- Stored as fields, plus the joined line that contracts and documents print. Jobs: `installAddr {street, city, state, zip}` plus `installAddress` ("414 Miners Rd, Canon City, CO 81212"). Customer addresses and `visit.lead`: the same fields plus `line` / `address`. Older one-line records still read through `FMAddress.from()` / `parse()`.
- **Server:** add the four columns where addresses are stored. Keep the joined line for documents. Validate with the same rules as `FMAddress.check()`.

**New Project**
- **Cabinets step:** a compact card per home or model. Once a supplier PDF is picked, its lines show at once (SKU, description, qty, unit cost, line cost) so they can be checked before Next.
- **Price step:** Assembly and Payment plan come first, then Markup and tax, then a tighter cabinet table with descriptions.
- **Assembly is hours × hourly rate per home.** The rate defaults to **$20.50** and the hours start blank on every job (owner, Oct 29); 0 means no assembly. Job pricing stores `assemblyHours`, `assemblyRateCents` and `assemblyCents` (the product). Quotes print it as assembly labor. Jobs priced before this keep their flat `assemblyCents`, and duplicating or copying from one leaves the hours blank, with a note.
- **Payment plan:** 50/50, 50/30/20, 100, or **+ Custom payment plan** with named payments and percentages that must total 100%. Job pricing stores `plan` (percentages), `planNames` and `planMode`. A custom plan's invoices read "Invoice 2 · Cabinets delivered · 40%", and the contract's payment schedule, the invoices and the readiness check all follow the plan.
- Number boxes (markup, hours, percentages) select their contents when tabbed or clicked into, so typing replaces the number.
- The Live total uses the body font with tabular figures (it was the display serif).
- The step tabs at the top of New Project and change orders now switch steps when clicked. They were links the app ignored.

**Elevations**
- **One click selects a cabinet** and outlines it. Before, the drag handling swallowed the click, so nothing was selected until a drag. A **Selected** bar under the drawing shows what it is and where, with ← → / Size… / **Remove**. **Delete** removes it (undo with ⌘Z) and **Esc** deselects.
- **Cabinets placed beyond the quote** get a banner in "From the quote" with the SKUs and counts:
  - On a quote: **Add them to the quote** raises those quantities at the same cost and markup, and reprices the total and invoices. **Remove the extras** takes the most recently placed ones off.
  - On a signed job: **Start a change order for them** opens a change order at its Cabinets step with the extras added. Costs come from the order or a supplier PDF; anything without a cost is flagged.

## 29. Owner feedback batch, Oct 30 (2.9.0)

`UPGRADE-2.8.0-to-2.9.0.md` lists each changed file; this section is the reference.

**Contract: Ready to contract card**
- **The deposit is due on signing** (owner decision Oct 27), so its stored date never blocks. `FMContract.readiness` (0.5.0) treats invoice 1 as due today. Only later invoices block: `duePast` if a date is past, `dueOrder` if out of order. Messages print dates as "Oct 29, 2026". The `depositPast` and `depositLate` checks are gone.
- **Contract details and payment schedule** sit on the card and can be edited until the contract goes out: customer, project, buyer signer and email, install address (FMAddress fields), install date, and invoices 2+ due dates. When the install date moves, the last invoice follows it if it was due on the old date. Each change is logged with who made it.
- **Every problem has a Fix link** to the field that fixes it, or the Cabinets tab. The "!" and "i" text prefixes are gone; problems use an alert style.

**Elevations sent incomplete, on purpose**
- If the drawings don't match the quote (no rooms, or quoted cabinets not placed), the contract is blocked until someone ticks **Send without complete elevations**. That stores `job.elevAck {by, on}` and logs it.
- The packet then flags the drawings on the summary and every elevation page: "Preliminary drawings: 9 of 12 quoted cabinets shown. Final elevations to follow before ordering." With no drawings it reads "Elevations to follow." The flag is computed live, so it disappears once a revision matches the quote. Drawings signed this way are saved as "As signed · preliminary".

**Test / Void status (Full access only)**
- **Mark Test / Void** on the job page needs a reason. It stores `job.testVoid {reason, by, on, paidCents}`, keeps the stage, and logs it. **Restore** clears it.
- **Data:** `FMStore.jobs()` and `books()` leave these jobs out. `jobs({ all: true })` includes them; use that for job-code numbering. FMBooks and FMReports also drop `testVoid` jobs from every function, as a backstop. All projects has a "Test / void · n" filter.
- **Separate from voiding a signed contract**, which is unchanged (owner, Oct 30).
- **Server:** add the `testVoid` column (JSON). Every list, total, report and export query filters it out.

**Change orders: pricing for each change order, and a document**
- **Price step:** markup on new lines, discount, G&A and tax all start from the job's values but can be changed for this change order alone. **Assembly labor** is hours × rate. **Markup per line** uses Tab-to-overwrite boxes. **Reset to job settings** puts them back.
- **Change order record:** stores `pricing` (with `labor`), `differsFromJob`, and `priced {lines, summary}`. Tax and cost come from the same numbers.
- **`FMChangeOrder.priceChange`** (0.3.0) takes `settings.labor`, applied to the added side only. It returns `lines` (removed lines are negative) and `summary` {cabinets, discount, labor, G&A, tax, total}.
- **`FMDocs.renderChangeOrderDoc`** prints the change order for the buyer to sign: lines, pricing rows, totals before and after, due date, and signature blocks. It is modeled on Willow Creek's executed change order. An **Open change order** button sits on each priced change order.

**Willow Creek change order 1, applied (owner supplied both PDFs Oct 30)**
- `FM_WILLOW_ORDER.changeOrders[0]` holds:
  - 14 lines in all three colors, with printed unit and total
  - its own pricing: **5% discount** (the job uses 12%), 2% G&A, 7.9% tax, **5 h × $20.50** assembly
  - the printed totals: $8,127.63 cabinets, −$269.44, $102.50, $159.21, $620.80, **$8,740.71**
- The seed attaches these to the existing change order 1 and adds its tax ($620.80) and cost to the job. Cost is **$5,388.80**, worked back from the discount, because the PDFs have no unit costs. Willow Creek's P&L gross profit is now $19,426.73; before, the change order counted as revenue with no cost or tax.
- **Pennies:** the printed line totals add to $8,127.64 against the $8,127.63 Cabinets row, and the printed parts add to $8,740.70 against the $8,740.71 total. Both come from the old tool's rounding and are kept as printed.
- **Two new originals for the `files/` folder** (SHA-256 in the data):
  - `FM-2609-276 · Willow Creek Estates.pdf`: the change order with its lines, 2 pages
  - `COR FM-2609-276 · Willow Creek Estates.pdf`: the change order invoice, 1 page
  - Both are in Dropbox under 719 MAIN (FREMONT MAKERS)/Projects/Willow Creek/Change Orders.

**Payment schedule after signing: `src/fm-phase2-schedule.js` (FMSchedule, new; tests/schedule.test.js, 6)**
- **Adjust schedule** on the Invoices tab lets you:
  - move due dates
  - move money between invoices
  - **split** an invoice into two (the new one is named)
  - remove an unpaid invoice
- **Locked:** paid or partly paid invoices. Change-order invoices are left out entirely.
- **Rules:** the total can't change, dates stay in order, and new dates can't be in the past.
- Who asked and why are required. **Moving money needs Full access.** Changes to dates only can be saved by anyone.
- Labels that name a share follow the new amount ("Invoice 3 · 20%" holding 10.2% becomes "Invoice 3 · 10.2%").
- Stores `job.scheduleRevisions[]`. The packet's schedule shows "Schedule: Revised <date>".
- This is separate from the Phase 1 `proposeScheduleChange` (activity log), which can't add or split invoices.

**Contract packet: full contract language: `src/fm-phase2-agreement.js` (FMAgreement, new)**
- **Packet order** now matches the signed packets:
  1. Builder order page (builder orders: models and houses)
  2. **Customer Sales Agreement**
  3. Payment schedule (each invoice has its one-line description again)
  4. Invoices
  5. Quotes
  6. Elevations
- The old "Contract summary" page and "terms are not reprinted here" note are gone.
- **The agreement** is word for word from the Willow Creek and Penrose packets: 7 sections, the governing-law line, signatures. Where the tool works differently, the wording follows it. Each difference is listed in `FMAgreement.CHANGES` and in `docs/contract-language-review.md`. **The owner approved all of them on Oct 30.** The owner also changed Goods: "no design professional services, no field measuring" is removed, because those are offered as needed and neither assumed included nor excluded. The rest of that list still says plainly what is NOT included (`FMAgreement.GOODS`).
- **`renderPacket` opts:** `stages`, `bid`, `assembly`, `dates`, `fmSignerName`, `models`, `signedAgreementFile`. The preview builds them in `packetOpts(j)`.
- **Load order:** `fm-phase2-agreement.js` loads before `fm-phase1-docs.js` (phase2.html and preview.html).

**Tests:** 17 files, 189 tests, all passing: contract 22, changeorder 15, docs 10, store 8, schedule 6 (new); the rest unchanged.

## 30. Gross profit drill-down; elevation views; sketching without SKUs (Nov 4, released in 2.10.0)

Built Nov 4 from the owner's requests. (Willow Creek's figures below were updated again on Nov 5 when change order 1's real cost came in: see §31.)

**Gross profit, broken out**
- **How it's worked out:** gross profit = revenue (contract total − sales tax) − **net cabinet cost** − courtesy absorbed.
  - **Net cabinet cost** = the supplier's quoted cost **less the manufacturer's discount** (owner, Nov 4). The supplier quotes we upload don't show that discount; it is received when the order is placed. It is the same discount the quote passes to the customer, so it comes from each job's charge breakdown.
  - **Assembly labor and G&A count fully as profit**, because no wage cost is recorded against them (owner, Nov 4).
  - **Example:** Willow Creek's gross profit is now **$25,747.47** (quoted cost $55,816.34 less discount $6,320.74 = net $49,495.60), up from $19,426.73. Penrose's is $3,221.01.
- **`FMStore.charges(job)` (new; store 0.3.0)** breaks a job into parts: one per model × homes, one per change order, and one for any agreed (bid or grandfathered) difference.
  - **Each part carries:** cabinets at sell, discount, assembly labor, G&A, other, sales tax, total, and cabinet cost.
  - **Parts always add up to the contract total.** Pennies the printed parts don't add to go in "Other". Anything unexplained gets a "Not broken out" row.
  - **Where parts come from:** Phase 2 jobs keep `job.charges.parts`. They are set at New Project and whenever the quote is repriced (`reprice()`: Add to quote, adding SKUs). The seed builds them for Willow Creek (each model × 2, plus change order 1) and Penrose (itemized, plus the $2,188.06 grandfathered difference).
  - **Change orders:** each one counts from its `priced.summary`. Agreed-amount change orders count as Other plus tax.
- **`FMBooks.profitAndLoss`** rows and totals now carry `cabinetsCents`, `discountCents`, `laborCents`, `gaCents`, `otherCents`, `quotedCostCents`, `mfrDiscountCents` and `costCents` (net), plus each job's `parts`. `job.costCents` stays the quoted cost. **The P&L page** adds a "Where the money comes from" card (each charge → revenue → sales tax → contract total → cost → gross profit) and a **Breakdown** toggle on each job (part-by-part table and its gross profit sum).
- **P&L revenue, broken out (owner, Nov 4):**
  - **"Where the money comes from"** lists cabinets at actual sale price, the manufacturer discount given to the customer, assembly labor and G&A. The agreed price above the itemized quote (Penrose, $2,188.06) and old-tool rounding ($0.03) each get their own row. A **Revenue by job** table shows the same columns for each job.
  - **Missing detail:** a job without line detail shows "Not broken out", with a note asking for its signed contract packet.
- **Saved data upgrades on load:** `FMStore.create` runs `upgrade(state, seed)`. **Preview only since 2.11.1: a live store (`live: true`) skips this, §0 rule 9.** Jobs saved before the breakdown pick up `charges`, Willow Creek change order 1's lines, tax and cost, and its documents from the seed. It only fills what's missing. Phase 2 projects saved without `charges` get them worked out from their lines when the app loads.
- **Server:** run the same one-time fill when existing jobs are imported.
- **Penrose change order 1 (owner, Nov 4):** Wholesale Cabinets refunded **$1,589.79** for the returned cabinets. The shop absorbed **$62.91** ($1,652.70 paid − $1,589.79), not $1,652.70. Penrose gross profit is now $4,810.80 (46.5%). Saved data picks up the refund on load.
- **Reports & exports → Jobs CSV:** new columns for cabinets (sell), discount, assembly labor, G&A and other, plus cabinet cost as quoted, manufacturer's discount received, and net cabinet cost. Gross profit uses the net cost.
- **Server:** store `charges.parts` on each job and recompute it whenever a quote is priced or repriced.

**Elevations: three main views**
- **Elevation, Layout and 3D** are the main toggles at the top of the drawing.
  - **Elevation:** the front-facing view of one wall, with the wall picker under it.
  - **Layout:** bird's-eye view of the room (was "Floor plan").
  - **3D:** the room in 3D.
- Printed pages call the bird's-eye page "Layout".

**Sketching without SKUs**
- **New Project → Cabinets** asks "Do you have SKUs to upload?" Answering **No, sketch first** creates the project with no cabinet lines and no price. The price settings are kept for later. Its elevations start as a **sketch** (`elevations.sketch {color, by, on}`).
- **Elevations tab on a quote with no SKUs:** the same question. **Yes** means pick the supplier PDF; **No** means start a sketch.
- **Sketch panel**, in place of "From the quote":
  - **Colors:** White, Natural wood, Moss green, Dark hickory, Gray, Navy (`FMElev.FINISHES`).
  - **Industry-standard sizes** by group (`FMElev.STANDARD`): base, sink and drawer bases, wall 30/36/42″, over range and fridge, tall pantry, vanities, fillers. Sizes come from the codes.
  - **Custom size:** type, W × H × D and a name (`FMElev.customSize`, stored in `elevations.sizes` as CUST1, CUST2…).
- **Got the SKUs? Add the supplier PDF** (`P2Flows.addSkus`):
  - Its lines become the quote's cabinets at the job's markup, and the quote is repriced.
  - The sketch's cabinets are matched to the SKUs by code (`FMElev.copyRooms`, so B30 becomes B30-SBW). Codes the PDF doesn't have stay as drawn and are listed.
- A sketch has no quote to check against, so the contract's elevations check skips it. The contract is still blocked until there are cabinet lines.
- **Server:** allow quotes with no lines while `elevations.sketch` is set. Add-SKUs is one write: lines, totals, invoices, charges, rooms.

**Tests:** 17 files, 192 tests, all passing: store 10 (+1 charges, +1 upgrade of saved data), elevations 21 (+1 sketch sizes).

## 31. The old tool's real data; Company P&L and Balance sheet; `/projectbuilder` (Nov 5, 2.10.0)

The owner gave access to the live tool (`tools.fremontmakers.com/quote`, build "v1105a", Nov 5). It was reviewed in detail, in a copy with saving turned off, so nothing in the live tool was changed.

**Where it lives (owner, Nov 5)**
- The new tool is at **`tools.fremontmakers.com/projectbuilder`**.
- `/quote` stays live and unchanged. From switch-over it is "do not use" for the team: no new entries, but still open for looking things up.
- On switch-over day, take a final read-only copy of its data and import it. `HERMES-LAUNCH.md` §0 has the steps, plus the security fixes the old tool needs on the server.

**The real data shape, and `FMLegacy` (new: `src/fm-phase2-legacy.js`, 1.0.0)**
- **Where it's stored:** the old tool keeps everything in one cloud bundle. `GET /api/planner/bundle?ns=fm-quotes` returns `{ success, data }`, and the page saves by POSTing the whole bundle back. Its keys:
  - `fm-quotes-index`: the project list
  - `fm-quote-<id>`: one record per project, **and one per house of a builder order** (`kind: 'child'`, with `parentOrderId`)
  - `fm-cpnl-YYYY-MM`: the P&L inputs for that month
  - `fm-balance-sheet`
- **Fields that matter:**
  - project: `project` (name), `date`, `installDate`, `status` (`proposed` / `contract` / `completed` / `lost`), `contractTotal`, `signerName`, `customerEmail`, `address`
  - pricing: `bulkDiscPct`, `gnaPct`, `taxPct`, `labor[] { name, rate, hours }`, `payPlan` (`50-50` or `50-30-20`)
  - lines: `cabinets[] { desc, serial, qty, cost, markup }`
  - payments: `ar` (`d1Due`, `d1Amt`, `d1Paid`, `d1PaidAt`, `d1Check`, and the same for 2 and 3)
  - change orders: `changeOrders[] { n, at, reason, payChoice, changeAmount, diff.added[] (with unit cost), materialsNet, extraInvoice { amt, due, paid, paidAt, check }, signatures }`
- **`FMLegacy.read(data)` returns:**
  - `legacyProjects` in the shape `FMStore.seed` reads
  - `details`: each job's pricing, labor, lines, houses with their lines, and change orders
  - `company`: the P&L months and Balance Sheet, in cents
  - `skipped`: each record left out, with why
- **What gets skipped:**
  - records stored but not on the list: 54 on Nov 5, mostly deleted tests and the change order copy once saved as its own project (FM-2610-475)
  - houses whose order was deleted: 5 "Willow CreekTEST" houses
  - model recipes
- **Change orders kept inside a job:** the ledger now reads these from `legacyProjects[].changeOrders` (`normalizeLegacyProject`) and links each to its invoice by amount. Willow Creek comes in at $80,888.05 either way.
- **What the real data corrected:**
  - Willow Creek's buyer email was a placeholder ("for HelloSign") and its address a sample; both are really empty.
  - Como House has a signer.
  - Penrose's first payment has no check number.
- **Fixture:** `tests/fixtures/legacy-bundle-2026-11-05.js` holds the list, the 18 listed records, 2 unlisted ones, the P&L months and the Balance Sheet, with saved quote and elevation versions emptied. **`tests/legacy.test.js` (10 tests)** checks that the fixture lands exactly on `preview/sample-data.js` and the order files, and seeds identical jobs and books.

**Data brought up to Nov 5**
- **Penrose invoice 3:** paid Nov 4, check 2980, so Penrose is paid in full.
- **Willow Creek change order 1 invoice:** paid Oct 28, check 5568.
- **Willow Creek change order 1 cost:** **$5,388.73**, the sum of its line costs from the old tool's record. It's no longer worked back from the discount ($5,388.80). The lines in `preview/willow-creek-full-order.js` carry `unitCost`.
  - Willow Creek gross profit is now **$25,747.54**, and the year to date **$30,558.34** (35.7%).
- **Sample "today"** is now Nov 5. Tests about open invoices use an "as of Oct 27" copy of the sample (`asOfOct27`), so they still test open invoices.
- **Saved data picks these up on load** (`upgrade()`) (preview only; a live store skips it, §0 rule 9):
  - payments recorded in the old tool later; a payment already recorded in the new tool is never overwritten
  - a change order cost that was an estimate, replaced by the real one

**Company P&L and Balance sheet (new: `src/fm-phase2-company.js`, FMCompany 1.0.0; `preview/phase2-company.js`; `preview/company-books.js`)**
- **Carried over from the old tool's P&L and Balance Sheet pages:** same lines and notes, and the owner's numbers (July–September entered; the Balance Sheet).
- **Company P&L periods:** next 3 months, one month, a quarter or a year. Revenue and cabinet cost come from the job books.
- **What changed from the old page:**
  - **Revenue is the contract less sales tax.** The old page counted sales tax as revenue.
  - **Cabinet cost** is the quoted cost less the manufacturer's discount, plus courtesy absorbed.
  - **No "Assembly labor (from jobs)" expense row.** Assembly billed to customers is gross profit (owner, Nov 4); the wages are in Contract labor and Guaranteed payments.
  - **A month nobody entered** uses the standard monthly amounts and is marked "estimate". Months before the first one entered (July 2026) are "before records", not estimated.
  - **Editing needs Full access** and is logged ("Company P&L Oct 2026 · Rent / warehouse: $2,255.00 → $2,300.00"). The old page's passwords are not used.
- **Balance sheet:**
  - the same lines, groups, totals and balance check, plus a CSV download
  - grey notes compare accounts receivable with what the jobs say is owed, and net income with the Company P&L
  - it shows the old data as entered: **off by $100,000.00**, which the owner will correct with the accountant
- **Renamed:** the job-based "Balance sheet" is now **Job balances**, and "P&L" is **Job P&L**.
- **Store:**
  - `state.company`, `FMStore.company()` and `saveCompany(result, by, at)`, logged under `COMPANY`
  - `FMStore.seed({ ..., company })`
  - saved data without company books gets them from the seed
- **Server:**
  - store the company books (months, standard amounts, balance, log)
  - check Full access on every write
  - import them once from the old tool with `FMLegacy.read(data).company` → `FMCompany.fromLegacy`
- **`tests/company.test.js` (8 tests):** the preview numbers equal what FMLegacy reads; September and October figures; estimates and before-records months; periods; Full-access editing and logging; the Balance Sheet totals and the $100,000 difference; Test / Void jobs left out.

**Acceptance (2.10.0)**
- [ ] `/projectbuilder` serves the new tool with the flag on, and `/quote` is unchanged (visual check plus a byte-identical page).
- [ ] The old tool's data address needs sign-in; the old page still works for signed-in staff.
- [ ] Importing the live bundle gives the three jobs: Willow Creek $80,888.05 with $36,783.01 owed; Penrose $10,973.11 paid in full; Como House Lost. The skipped list goes to the owner.
- [ ] Job P&L year to date: revenue $85,595.39, gross profit $30,558.34 (35.7%).
- [ ] Company P&L, November 2026 (estimate): operating expenses $21,996.68, net income −$24,111.82. September: net income −$13,475.20.
- [ ] Balance sheet: total assets $5,407.72; liabilities + equity $105,407.72; "Off by $100,000.00".
- [ ] A Coordinator can't edit company books; a Full-access edit is logged with name and time.

## 32. Supporting documents; change order PDFs; change orders for every kind of change (Nov 6, 2.11.0)

*Built Nov 6 at the owner's request ("for our next build"). It ships in the next version when the owner says send.*

### What the owner asked
- **Documents tab:** a place to upload supporting documents from clients, such as architectural plans or photos.
- **Attach the change order PDFs:**
  - Braddy (Penrose) change order 1.
  - Willow Creek change order 1 (the change order and its invoice).
- **Change orders:** one more pass so they handle any change after the contract, and stay intuitive and flexible: backordered cabinets, swaps, returns, damage, new cabinets.

### Documents tab (`src/fm-phase2-files.js`, `FMFiles` 1.0.0)
- **Four sections:** Contract and invoices · Change orders (grouped by change order, each with its own "from the tool" document and anything attached) · Supplier orders · Supporting documents.
- **Supporting documents:**
  - **Kinds:** Architectural plans, Photos, Specs and selections, Emails and notes, Other.
  - **Each upload records:** the kind, name, note, who and when, size, type and SHA-256.
  - **File types:** PDF, JPG, PNG, HEIC, WEBP, GIF, DWG, DXF, DOC/DOCX, XLS/XLSX, CSV, TXT, EML. Up to 25 MB.
  - **Duplicates:** the same file twice (same SHA-256) is refused. A different file with the same name is saved as "name (2)".
- **Attach a file** on any change order (on its card, or its group in Documents), for example a signed copy, damage photos or a supplier quote.
- **Remove never deletes:**
  - The file is hidden and kept, with who, when and why.
  - It can be restored from "Removed".
  - Only the uploader or Full access can remove an upload.
  - Signed contracts, invoices and supplier orders can't be removed.
- **Server work (Hermes):**
  - `POST /api/projectbuilder/files` (multipart, job code, optional change order number) stores the file and returns `{ id, sha256, bytes, type }`.
  - `GET /api/projectbuilder/files/:id` serves it to signed-in users only.
  - Store the record from `FMFiles.check(...).doc` in `job.documents`. Check the SHA-256 on the server.
  - The preview keeps uploads in the viewer's own browser (IndexedDB) and says so on screen. Nothing in the preview is uploaded anywhere.
- **Braddy change order 1 PDF** (`FM-2609-314 · Braddy Builders COR 1.pdf`, 2 pages, 401,071 bytes, SHA-256 `8bbd4a2c…02bb6`) is now on the job under change order 1.
  - The PDF also lists VSB30-VDH as "3 → 2". The existing tool's record missed that line. **The owner confirmed on Nov 6 that it's right**, so change order 1 now removes VSB30 ×1 (3 → 2) along with DC324 ×2 and VDC12 ×1.
  - Removed sell is $2,001.39: the $1,649.95 the old tool noted, plus VSB30 at $351.44.
  - The shop's absorbed cost stays $62.91, because the $1,589.79 refund is unchanged.
  - The cabinet list shows "3 → 2, reduced by change order 1". The customer page prints "VSB30-VDH changed 3 → 2".
  - `FMStore.upgrade` adds the line to saved data. (Preview only. Live, the data comes from the first import, and later corrections are logged edits; §0 rule 9.) It also replaces the check note that 2d1101a briefly showed.
- **Willow Creek change order 1:** both PDFs were already in the data (2.9.0). Their SHA-256s were checked against the owner's Dropbox copies on Nov 6 and match. They now show under change order 1.
- **Saved data:** `FMStore.upgrade` adds documents added to the seed later to saved jobs (by file name) and keeps uploads. Preview only (§0 rule 9).

### Change orders, reworked (`src/fm-phase2-changeorder.js` 0.4.0, `preview/phase2-flows.js`)
**Step 1, What happened.** Pick one of seven:
- Add cabinets
- Swap cabinets
- Remove or return
- Backordered (swap in another cabinet, or wait for it)
- Damaged
- Our mistake
- Something else

Each sets the printed reason, opens the right hint, and suggests (never picks) how it's billed. Then add one sentence for the paper trail. If the delivery date moves, enter the new one (required for "wait for it").

**Step 2, Cabinets.** Every tool works whatever was picked:
- **+ / −** on any line (down to 0 removes it).
- **Add a cabinet** by hand: SKU, description, qty, unit cost. Typing a SKU that's on the job, a past change order or a supplier PDF fills in its description and cost. `FMChangeOrder.addLine`.
- **Add every line from a supplier PDF** (as before).
- **Swap** a line for another SKU, for some or all of its quantity. `swapLine`.
- **Replace** a damaged cabinet with the same one:
  - It's reordered at our cost; the customer's order doesn't change.
  - Enter the cost, who the claim goes to (supplier, freight carrier, or we cover it) and what's wrong.
- **Backordered** (when waiting): marks the late cabinets; nothing on the order changes.
- **Other charges or credits:** restocking fee (taxable by default), freight, extra labor, a credit (a minus amount), or anything else. Each can be marked taxable.

**Step 3, Price.**
- The change order's own pricing works as in 2.9.0.
- New totals rows: other charges, replacements at our cost (never billed), and a suggestion line.
- Four choices, with nothing chosen until the person picks:
  - **Charge it**
  - **Courtesy ($0)**
  - **Agreed amount**
  - **No change to the contract**: only when no cabinet is added or removed and no charge is entered, so replacements and new dates only.

**Step 4, Review, then save:**
- **No change to the contract** (`FMChangeOrder.notice`): recorded at once (status `recorded`). The delivery date and the shop's absorbed total update right away. Nothing to approve or sign.
- **Courtesy:** saved for Full access to approve. Approval applies the new date and the absorbed cost.
- **Charge or agreed amount:** sent for signature. Signing adds the contract amount and its invoice, then applies the new date and any absorbed cost.
  - **A negative amount is a credit.** Its invoice shows "Credit owed" until a refund is recorded on it ("Record refund", stored as a negative payment), then "Refunded".

**After saving, on each change order card:**
- **Open change order:** the customer document for every kind.
  - Courtesy pages say "this change is $0".
  - No-change pages say "No change to your contract", list replacements as "No charge" and backorders with the new date.
  - Credits say how the credit is applied.
  - Cost, markup, claims and absorbed amounts are never printed.
- **Record a credit:** money back from the supplier or freight carrier, for returned cabinets or a damage claim (`recordCredit`). "They won't credit it" is allowed.
  - The shop's absorbed cost is recomputed and logged.
- **Withdraw:** for one that's sent or waiting for approval, with a reason (`withdraw`). It stays on the list, crossed out, and is never billed.
- **Attach a file.**

**What the shop absorbs** (`absorbedFor`; internal only):
- **Courtesy:** paid for the added cabinets + replacements − credits.
- **No change:** replacements − damage credits.
- **Charge or agreed amount:** replacements − damage credits, plus whatever the supplier kept on returned cabinets. Until the real credit is recorded, the job cost assumes a full credit, and the card says so.
- **`job.absorbedCents` = `absorbedOnJob`:** approved courtesy + recorded no-change + signed charge.

**Ledger:** `invoiceState` gives negative invoices `credit` / "Credit owed" until refunded. `FMStore.recordPayment` records refunds on them.

**Penrose change order 1** comes through unchanged ($62.91 absorbed after the $1,589.79 refund).

### Data and server
- **New fields on a change order:**
  - `type`
  - `replaced [{ sku, desc, qty, unitCostCents, claim, why }]`, `replacedCostCents`
  - `waitFor [{ sku, desc, qty }]`, `newDeliveryDate`
  - `extras [{ label, amountCents, taxable }]`, `removedCostCents`
  - `credits [{ amountCents, on, reference, from, for, none, by }]`
  - `withdrawn { by, on, reason }`
- **New statuses:** `recorded` and `withdrawn`. New kind: `notice`. `priced.summary.otherCents`.
- **New job document fields:** `id`, `kind: 'supporting'`, `category`, `note`, `uploadedBy`, `uploadedOn`, `type`, `image`, `changeOrder`, `removed`, `flag`.
- **All writes are logged** with who did them, as before.

### Tests
- **New `files` test file:** 9 tests.
- **`changeorder`:** 25 tests (10 new).
- **`store`:** 13 tests (2 new).
- **`braddy` and `store`:** document counts updated for the Braddy change order 1 PDF.
- **Total:** 20 files, 232 tests.

### Acceptance checks (`phase2.html`, after Reset sample data)
1. **Penrose → Documents:** four sections. Under Change order 1: "Change order 1 (from the tool)", and the PDF with the owner's note confirming VSB30 3 → 2. **Penrose → Cabinets:** VSB30-VDH shows "3 → 2, reduced by change order 1". Upload a photo under Supporting documents → Photos; remove it; restore it.
2. **Penrose → Change orders → New change order → Damaged:** Replace WC3024-VDH (claim: freight carrier) → only "No change to the contract", Courtesy and Agreed amount can be picked → Record it. The card shows "shop absorbs $228.00 until the claim with the freight carrier is paid". Record a credit of $228 → $0.00.
3. **Remove or return:** − on WC2442-VDH, + Restocking fee $40 → Charge it → a credit of −$391.59. Buyer signed → the invoice shows "Credit owed"; Record refund → "Refunded"; balance $0.00.
4. **Willow Creek → Backordered → Wait for it,** new date Dec 12 → Backordered on a line → Record it. The delivery date on the job is now Dec 12, 2026.
5. **Swap:** Swap a line for W3042-SBW (the description and $307.76 fill in) → Charge it → Withdraw with a reason → it stays, crossed out.

## 33. Dropbox Sign live: the plan and the owner's choices (Nov 6, 2.11.0)

> **On hold (owner, Nov 6):** the Dropbox Sign API costs $75/month, too much for what Fremont Makers uses. **Build §34 instead.** Keep this section and the Dropbox Sign code in `src/fm-phase2-contract.js` for later; nothing in the app calls the Dropbox Sign request builders now.

*The owner is getting the Dropbox Sign API ready. They reviewed the sample and the plan and said build it this way. Read with §16, which is still the detail. The sample screens and plan are in `docs/dropbox-sign-plan.html` (hosted for the owner at https://claude.ai/artifact/FFq7C9ThNS6NMYxVe18DmJ).*

### Owner decisions (Nov 6)
- **Automatic reminders** 3 and 7 days after sending, to whoever still has to sign. There's also a manual **Send reminder** button.
- **A request expires after 30 days unsigned.** The job goes back to Proposed, prices unlock, and the activity log says why.
- **At launch, Fremont Makers countersigns from Dropbox Sign's email.** Signing inside the tool ("Sign here now", "Countersign now") comes in Phase B, after Dropbox Sign approves the API app. Don't hold launch for it.
- **Change orders go through Dropbox Sign too.** This replaces "Buyer signed (simulate)":
  - **Charged or credit:** the buyer signs, then Fremont Makers countersigns.
  - **Courtesy or no change to the contract:** the buyer acknowledges; no countersignature.

### Two phases
- **Phase A (launch):** email signing, a tracker, reminders, cancel and resend, the expiry, the signed PDF and audit trail saved to Documents, change orders, and paper upload as the fallback.
  - **Needs:** the paid API plan, the API key as a server secret, and the account callback URL.
- **Phase B:** embedded signing (`create_embedded` + `embedded/sign_url`, requested the moment someone clicks; the link lasts 60 minutes), and optionally "check, then send".
  - **Needs:** an API app for fremontmakers.com approved for embedded signing, its client ID, and the Dropbox Sign frame allowed in the page's CSP `frame-src`.

### Code in this build (`src/fm-phase2-contract.js` 0.6.0)
- `FMContract.SETTINGS` = `{ reminderDays: [3, 7], expiryDays: 30, countersign: 'email' }`.
- **`signatureRequest(job, { today })`** adds `expires_at`: 30 days out, as a Unix time at midnight UTC.
- **`changeOrderRequest(job, co, opts)`** builds the request body for a change order:
  - Signers by kind, as in the decisions above.
  - `metadata.fm_change_order`.
  - A message that names the amount, the credit, or "no charge".
  - It throws for a withdrawn change order or a missing buyer email.
- **`reminderDue(es, today)`:** the server runs this daily. It returns `{ day, email, log }` when a day-3 or day-7 reminder is due and not yet sent. Then call `POST /v3/signature_request/remind/{id}` and add the day to `es.reminded`.
- **`applyEvent`** handles `signature_request_expired`: the state becomes `expired` (a stop state), prices unlock, and the event is logged. It never undoes a finished signing.

### Server (Hermes)
Endpoints, under the new address. These replace §16's `/api/fm/contracts/…` names, to match `/api/projectbuilder/files`:

| Endpoint | Does | Dropbox Sign |
|---|---|---|
| `POST /api/projectbuilder/esign/send` | Send a contract or change order N. Runs the ready check again on the server. | `signature_request/send` (A), `create_embedded` (B) |
| `POST /api/projectbuilder/esign/remind` | Manual reminder to the next signer. | `signature_request/remind/{id}` |
| `POST /api/projectbuilder/esign/cancel` | Cancel; prices unlock. | `signature_request/cancel/{id}` |
| `POST /api/projectbuilder/esign/sign-url` | Phase B, one-time signing link. | `embedded/sign_url/{signature_id}` |
| `POST /api/projectbuilder/esign/callback` | Public; verified. | (Dropbox Sign calls us) |

- **The PDF:**
  - Print the contract packet (or the change order) to PDF on the server with headless Chrome and `fm-phase1-print.css`, carrying the hidden `FMContract.TAGS`.
  - Store the exact PDF sent and its SHA-256 with the request.
  - After `downloadable`, fetch the signed PDF (`GET /v3/signature_request/files/{id}`) and its audit trail, store them beside it with their SHA-256s, and list them in Documents.
- **The callback:**
  - Verify `event_hash`.
  - Reply 200 with `Hello API Event Received` first, then do the slow work (fetching PDFs) in the background.
  - Keep raw events for a year.
  - Route by `metadata.fm_job_code` + `fm_change_order`.
- **Per-job `esign` record:**
  - `requestId`, `what` (`contract` or `change_order:N`)
  - `state`, `signers [{ role, name, email, signatureId, status, order }]`
  - `sentPdf { file, sha256, version }`, `sentBy`, `sentAt`, `sentOn`
  - `expiresAt`, `reminded []`, `seen []`, `testMode`
  - A change order keeps its own record on the change order.
- **Change order statuses:**
  - Signing a charge or credit change order (`all_signed`) does what "Buyer signed (simulate)" does now: the contract amount, the invoice, the new delivery date, and absorbed cost.
  - An acknowledged courtesy or no-change change order is marked `buyerAck: 'signed'`.
- **Screens:**
  - The Contract tab tracker: Sent → Opened → Buyer signs → Countersign → Contracted, with Send reminder, Cancel and "Expires <date>".
  - A Dashboard task when a countersignature is waiting, with "Resend <name>'s email" in Phase A.
  - Errors show in the page with Retry, never `alert()`.

### Going live, in order
1. **Owner:** upgrade the API plan; give Hermes the API key through the password manager or server secrets; confirm the signer list and send Tayler's email.
2. **Hermes:** set the account callback to `https://tools.fremontmakers.com/api/projectbuilder/esign/callback`, and build on staging with `test_mode`.
3. **Hermes:** do a test run with the owner's own emails:
   - sign as the buyer, then as Fremont Makers, and check Contracted, both PDFs and the activity log
   - decline one, cancel one, let one expire (use a short `expires_at` in test), and record one on paper
   - send a charged change order and an acknowledgement-only one
4. **Owner:** approve the test contract and its signed PDF.
5. **Hermes:** turn `test_mode` off on the live tool.
6. **Phase B:** the API app and embedded approval.

### Tests
- `contract`: 26 tests (4 new: expiry, the expired event, reminders, change order requests).
- **Total:** 20 files, 236 tests.

## 34. Signing in the tool, with a certificate; signing outside the tool (Nov 6, 2.11.0)

*Owner, Nov 6: "it's $75/month … to add the API for esign into our tool. That's too much right now … can you create an esign certificate of sorts to embed into the tool? and if not, we have to just have it walk us through the steps to go outside the tool to collect signatures and then come back to upload/mark signed docs as received." Both are built. Signing in the tool is the default; outside is the backup.*

### Why this is a valid electronic signature
The U.S. ESIGN Act (15 U.S.C. §7001) and Colorado's UETA (C.R.S. 24-71.3) treat an electronic signature like a handwritten one when four things are true. The tool records each:

| What the law needs | How the tool does it |
|---|---|
| The signer meant to sign | They type their name exactly as it's on the document (or draw it) and tick "I have reviewed the document and I sign it." |
| They agreed to do business electronically | A plain-words consumer disclosure (`FMSign.CONSENT`: paper copy on request, how to withdraw, what they need, it covers this document only) and a separate box they tick first. |
| The signature is tied to the exact record | The document is frozen when it's sent and its SHA-256 recorded. Signing is refused if the document shown doesn't match. |
| Everyone can keep a copy | When everyone has signed, a **Signatures and certificate of completion** page is added (`FMSign.renderCertificate`): each signer's signature, name, email, when they opened it, agreed and signed, IP address, browser, method, the fingerprint, and the full history. The signed copy is filed under Documents, and each signer can download it from their link. |

This is what Dropbox Sign or DocuSign give too (their "audit trail"). It isn't a cryptographic "digital certificate"; contracts like these don't need one. The agreement's e-sign line now reads "Signed electronically (in Fremont Makers' signing tool or another e-signature service) or on paper"; contracts signed before Nov 6 reprint with their original wording (`FMAgreement.ESIGN_SIGNED`). **Suggest the owner shows the consent wording and that line to whoever reviewed the contract language (`docs/contract-language-review.md`).**

### How it works for the team (Contract tab → Send for signature)
- **Sign in the tool:** Send for signature → the tool shows the buyer's link with **Email it from your mail app** (opens a ready-written email in the team's own mail, so no email service is needed), **Copy link (to text it)**, and a status list per signer. When the buyer has signed, the chosen Fremont Makers signer gets **Countersign as …**. **Day 3 / day 7 reminder due** appears with **Email a reminder**. **Cancel request** needs a reason; the links stop working. Declined, canceled or expired (30 days) requests unlock pricing and say why.
- **Sign outside the tool:** three steps on screen: 1) open the contract packet and save the PDF, 2) send it your usual way (Dropbox Sign website, DocuSign or similar, emailed PDF, paper in person) and press **I sent it** (freezes the price; optional), 3) upload the signed copy, enter the date, tick "the buyer signed every line" and "Fremont Makers countersigned", **Mark signed**. The job becomes Contracted and the copy goes under Documents. If a request in the tool was still out, it's canceled so nobody signs twice.
- **Change orders** that need a signature (charged or credit) are sent automatically when saved, and their card shows the same signing block, plus **Signed outside the tool? Upload it**. When signed, the change order goes through as before (contract total, invoice, lines, delivery date) and the signed copy with its certificate is filed under that change order. Courtesy and no-change change orders still go through approval only; `FMSign.create(…, { acknowledgementOnly: true })` supports a buyer acknowledgement if the owner wants it later.

### Code
- `src/fm-phase2-sign.js` (`window.FMSign` 1.0.0, pure): `create`, `check`, `open`, `sign`, `decline`, `cancel`, `status` (expiry), `reminderDue`/`remind` (days 3 and 7), `jobState` (maps to the e-sign states the app already uses, so pricing freeze works unchanged), `link`, `email` (mailto text), `markSentOutside`, `recordOutside`, `certificate`, `renderCertificate`.
- `preview/phase2-sign.js` (`window.P2Sign`): the Contract tab card, the change order block, and the signing page at `#/sign/<link>`.
- `src/fm-phase2-contract.js`: `isQuoteFrozen` knows `signed_outside`; readiness wording no longer mentions Dropbox Sign. `src/fm-phase2-files.js`: copies signed in the tool can't be removed. `src/fm-phase1-docs.js` / `src/fm-phase2-agreement.js`: the e-sign line. `src/fm-phase1-print.css`: certificate styles.
- Tests: `tests/sign.test.js` (15), `files` +1. **21 files, 252 tests.**

### Server (Hermes)
Nothing to buy. Endpoints:
- `POST /api/projectbuilder/sign/send` (signed in): body `{ jobCode, kind, coNumber? }`. The server renders the document **to a PDF**, stores those bytes, computes their SHA-256, makes one token per signer from **32 bytes of `crypto.randomBytes`**, runs `FMSign.create`, saves the request on the job (`job.esign.request` or `changeOrder.esign.request`) and returns the links. Pricing freezes (`FMSign.jobState`).
- `GET /projectbuilder/sign/:token` (**public, no sign-in, https only**): runs `FMSign.check`/`open` and records "viewed". Shows the stored PDF (with a **Download PDF** link, so phones can zoom), the consent text and the signing form. Never show other jobs, prices beyond the document, or the other signer's token.
- `POST /api/projectbuilder/sign/:token` (public): `{ action: 'sign' | 'decline', consent, agree, typedName, drawn?, reason? }`. **The server sets `at` (its own clock, UTC), `ip` (from the request, behind the proxy's real-client header) and `userAgent`, and passes the stored PDF's SHA-256 as `ctx.sha256`.** Never take those from the page. On completion: append the certificate page to the PDF (same content as `renderCertificate`), store it as a job document with its own SHA-256 and `signRequest`, then run the same "contracted" or "change order signed" step the preview runs (`contracted()` / `coSigned()` in `preview/phase2-flows.js`).
- `POST /api/projectbuilder/sign/:id/cancel` (signed in, reason required) and `POST …/remind` (records a reminder).
- `POST /api/projectbuilder/sign/outside` (signed in, multipart): `FMSign.markSentOutside` or `recordOutside` with the uploaded file; store the file like any upload (§32).
- **Email:** optional. Without an email service the team sends links and reminders from their own mail (the mailto buttons). If the server already sends email, it can send the link, the day 3/7 reminders (daily job using `reminderDue`) and the finished copy; keep the mailto buttons either way.
- **Security:** rate-limit the public routes per IP and per token; tokens are secrets (never log them in full, never put them in analytics); requests and events are append-only; keep signed copies forever.

### Check (preview, after Reset sample data)
1. **Sample quote → Contract:** fill the buyer's email, the install address, the Fremont Makers signer and the elevations box. **Send for signature** shows Dana's link, **Email it from your mail app**, **Copy link**, and a two-line status.
2. **See what Dana sees:** the packet shows with "✓ same document that was sent". **Sign** with nothing filled shows three messages. Tick, type the name, draw instead, tick, **Sign** → "You've signed."
3. Back on the job: Dana ✓, **Countersign as Kristy Slaughenhaupt** → sign → "Everyone has signed" → **Open the signed copy**: the packet plus the certificate page (both signatures, times, browser, fingerprint, history). The job is Contracted; Documents lists "Signed contract with certificate", without a Remove button.
4. **Reset, then Sign outside the tool:** **I sent it** freezes pricing; choose a PDF, tick both boxes, **Mark signed** → Contracted, "Signed outside the tool (Dropbox Sign website)", the PDF under Documents.
5. **A charged change order:** saving it sends it; its card shows the signing block. After both sign, the change order is Signed with its invoice, and its signed copy sits under that change order in Documents.

## 35. The signing page stands alone; Upload or Paste SKUs on change orders (Nov 9, 2.11.1)

### The customer's signing page has no way into the tool (owner, Nov 9)
*"Make sure the e sign portion doesn't allow the customer to 'go back to the tool' … they should just be able to access the document, sign, and then get a confirmation once signed."*

The page at `/projectbuilder/sign/<link>` shows only:
- the Fremont Makers logo
- the document
- the consent text and signing form
- after signing, a confirmation

Build it to these rules:
- **Serve it as its own page, outside the app shell.** No sidebar, menu, job links, search or "Back" link. Don't load the app's scripts or the staff session on it. Even a signed-in employee opening a customer's link sees only the signing page.
- **The link opens one document.** It shows nothing else about the job or the company.
- **After signing, show a confirmation**: "Signed. Thank you, <first name>." with the document name and the time.
  - If someone still has to sign, add: "Fremont Makers countersigns next. We'll email you the finished copy … You can close this page."
  - When everyone has signed, add a **View or save your signed copy** button. It opens the signed PDF with its certificate, on the same page (live: the PDF itself or a download).
- **Links already used, expired or canceled** show only their message (for example "You've signed", "This link expired"). They have no links either.
- The striped "Preview only" bar in `phase2.html` (with "Back to the job") exists only so the team can get around the preview. It's hidden when `FM_CONFIG.live` is true. **Don't build it into the live page.**
- When the Fremont Makers signer countersigns from their link, they get the same confirmation and go back to the tool by themselves.

Code: `page()` and the `data-sgsigned` handler in `preview/phase2-sign.js`, plus `.sg-teambar` and `.sg-done*` in `phase2.html`.

### Upload SKUs and Paste SKUs on the change order Cabinets step (owner, Nov 9)
Next to **+ Add a cabinet** there are now two more ways to add cabinets. The **supplier PDF already on file** picker is still there.
- **Upload SKUs:**
  - **The supplier's PDF:** live, the server's shared supplier PDF reader (§15, §19, `HERMES-LAUNCH.md` §2 item 5) reads every SKU, quantity and cost from it and adds them. The PDF is also filed under the new change order in Documents. The preview can't read PDFs: it recognizes one already on file by its order number, and otherwise says to paste instead. It still attaches the PDF.
  - **A CSV, TSV or text file:** read with `FMChangeOrder.parseSkus`.
- **Paste SKUs:** one cabinet per line, with its quantity before or after the SKU ("W3042-SBW 2", "2 x DC224-VDH", "B15-SBW x3"). Rows copied from a spreadsheet work, and a header row (Item/SKU, Qty, Description, Cost/Price) is used when present. Repeats add up; no quantity means 1.
- **What happens to the SKUs:**
  - Known SKUs (on the order or on a supplier PDF on file) bring their description and cost and are added.
  - SKUs with no cost are listed under **Needs a unit cost**, each with **Add with a cost**, which opens the Add form filled in.
  - Lines the tool can't read are listed.
- Code:
  - `parseSkus` in `src/fm-phase2-changeorder.js`
  - `addSkuList`, `readSkuFile`, `skuNoteHTML` and `attachCoFiles` in `preview/phase2-flows.js`
  - +2 tests in `tests/changeorder.test.js`
- Server: the PDF goes to the same reader endpoint New Project uses. Return `{ lines: [{ sku, qty, desc, unitCostCents }] }` and the preview's `addSkuList` does the rest.

**Tests: 21 files, 255 tests** (with the live-store test in `store`).

### Check
1. **Sample quote → Contract → Send for signature → Sign as Dana (preview).** The only link on the page is in the striped preview bar. Sign. The confirmation says "Signed. Thank you, Dana." and that Fremont Makers countersigns next, with no buttons into the tool.
2. **Countersign → View or save your signed copy.** The signed copy with its certificate opens over the page, and the address is still `#/sign/…`.
3. **Penrose → Change orders → New change order → Add cabinets → Cabinets.**
   - **Paste SKUs**: `2 x DC224-VDH`, `ZZZ999-VDH 1`, then **Add these**. DC224 is added ×2. ZZZ999 is listed under "Needs a unit cost".
   - **Upload SKUs** with a CSV (`Item,Qty,Unit Price`): its lines are added.

## 36. "Need an update?": problem reports and ideas from the team, emailed to the owner (Nov 12, 2.12.0)

*Owner, Nov 12: "create a 'need an update?' feature … where the team can drop a quick feature request or bug notification and it emails me at lwyss@unbridled.com … make it intuitive so we know which portion of the tool they're referring to and walk them through the process but make it quick. Team is not super tech savvy."*

**TJ's Log & Timber has the same feature** (its `HERMES-HANDOFF.md` §14). The two use the same flow and the same email request shape, so **one email sender on the server serves both.**

### What the team sees
- **A floating "Need an update?" button**, bottom-right on every page of the tool. It's hidden when printing, and it's not on the customer signing page (§35).
- **It opens a three-step form:**
  1. **What kind?** Four big choices; one tap moves on:
     - Something isn't working
     - A number looks wrong
     - I'm stuck or confused
     - I have an idea
  2. **Where?** It shows the page they were on, worked out for them: the customer, project and job code, the tab, any change order or New Project step that's open, and any document open in the viewer. For example: "Braddy Builders · Penrose (FM-2609-314) › Change orders › new change order, step: Cabinets". **Yes, it's here** confirms it, or they pick another part of the tool from a plain list.
  3. **Tell us.** One box with a question that fits the kind they picked, and an example. Then **How urgent?** (It's stopping my work / Soon, please / It can wait), up to 3 optional screenshots with "How do I take a screenshot?" help for Mac, Windows and iPhone, and **Send to Lindsay**.
- **Confirmation:** "Sent. Thank you!" with the request number (REQ-0007). If the email fails, the request is still saved, and an **Email it to Lindsay** button opens their mail app with everything filled in. The preview always shows that button, since it can't send email.
- **Company › Update requests** (with a count of open ones) lists every request: Open / Sent by me / All.
  - Each row opens to show the words, screenshots, the details the tool added, the history, and **Go to that page**.
  - Full access can set **Working on it / Fixed / Not doing / Question for you**, with a note. A note is required for Not doing and Question.
  - Anyone can **Add note**. A reply to a question puts the request back to New.

### What the tool adds by itself
- who sent it and when (Mountain Time)
- the page address and job
- the version
- the browser and screen size
- **the last errors that showed on their screen** (up to 5)

The team never has to describe any of this.

### Code
- `src/fm-phase2-requests.js` (`window.FMRequests` 1.0.0, pure): `KINDS`, `URGENCY`, `STATUS`, `AREAS`, `where(hash, open)`, `check`, `create`, `email` (subject, body, mailto), `setStatus`, `addNote`, `counts`.
- `src/fm-phase2-store.js`:
  - `requests()`, `nextRequestNumber()`, `addRequest`, `updateRequest`.
  - Kept in their own `requests` list (an added field, per §0 rule 9), never inside a job, and logged under `REQUESTS`.
- `preview/phase2-requests.js` (`window.P2Requests`): the button, the form, the list page `#/updates`, and the error capture.
- `phase2.html`: the scripts and `.rq-*` / `.p2-needbtn` styles. `preview/phase2-app.js`: the route, the sidebar link and the event hooks.
- `tests/requests.test.js` (7 tests).

### Server (Hermes)
- **`POST /api/projectbuilder/requests`** (signed in only). The JSON body is the same shape as TJ's:

  `{ to, subject, text, request, screenshots: [{ name, type, base64 }] }` → `{ ok: true }`

  The tool builds `subject` and `text` with `FMRequests.email()`.
- **Hard-code the recipient on the server:** `lwyss@unbridled.com`, as a setting the owner can change later. Ignore `to` from the page.
- Send the email with the server's email sender (the same one TJ's dashboard uses), with screenshots attached (max 10 MB each, max 3).
- Save the request in the shared `requests` collection. Record when the email went out (`emailed: { at, messageId }`).
- On failure, return `{ ok: false }` and keep the request. The page then shows the mail-app button.
- Status changes and notes: `PATCH /api/projectbuilder/requests/:id` (signed in). Only Full access can change status; anyone can add a note.
- Optional later: email the person who sent it when their request is marked Fixed or gets a question.
- Set `FM_CONFIG.version` to the package version, so requests say which version they came from.

**Tests: 22 files, 262 tests** (`requests` 7 new).

### Check (preview, after Reset sample data)
1. **Penrose → Invoices**, then **Need an update?** (bottom right) → **A number looks wrong**. Step 2 says "Braddy Builders · Penrose (FM-2609-314) › Invoices".
2. **Yes, it's here** → type a sentence → **It's stopping my work** → add a screenshot → **Send to Lindsay**. You see "Sent. Thank you!", REQ-0001 and **Email it to Lindsay**. The mail app opens with the subject "[Stopping work] Project Builder REQ-0001: …" and the page, browser and time filled in.
3. **See update requests**: the request is listed, with a count beside **Update requests** in the menu. Open it. **Not doing** without a note asks for one; **Fixed** with a note moves it out of Open.
4. Start one on **Change orders** with a new change order open, at step 2. "Where" names the step.

## 37. Elevation designs, design approval, the step-by-step estimate; moving cabinets up; adding a missing check number (Nov 19, 2.13.0)

*Owner, Nov 19: build TJ's process improvements into Fremont Makers (group 1), plus: "drag and drop need to be able to move the cabinets up" (Rod Stambaugh office kitchen: the cabinet over the fridge looked like it overlapped it); "elevations to be their own start of a project and templates similar to TJ's 'all designs' … get a design approval before getting them a price"; "a spot to add a check number whenever it's missing".*

### Elevations: up and down, exact appliance heights, no hidden overlaps
- **Drag an upper up or down** on the drawing. It raises or lowers that cabinet's top (`topOffset`, snapped to ½″) and stops at the ceiling or soffit. The selected-item bar also has **↑ Up 1″ / ↓ Down 1″**, and each upper shows how high its bottom sits off the floor.
- **Appliances take an exact height** (Height field next to Width), from the spec sheet.
- **An upper over a tall item:**
  - If it would hit something below (a fridge, a pantry), the layout still moves it past, but now it says so: "W3630 would hit the Refrigerator below it, so it was moved past it… drag it up 6″".
  - One click on **Raise it 6″** puts it back over the fridge.
  - If there isn't room under the ceiling, it says to use a shorter cabinet.
- **Anything drawn on top of anything else is an error** that says by how much.
- Code: `layoutWall` in `src/fm-phase2-elevations.js` (`fix: { kind: 'raise', by }` on the issue); vertical drag, `liftBy`, `data-ellift` in `preview/phase2-elevations.js`. +2 tests.

### A missing check number can be added
On the Invoices tab, a payment with "no check #" now has **Add check #**.
- `FMStore.setPaymentReference(job, invoice, paymentIndex, ref, by)` only fills a blank reference; it never overwrites one (§0 rule 9).
- It's logged. Reconcile stops flagging it.
- +1 test.

### Designs (like TJ's "All designs")
- **Projects › Designs** (`#/designs`) lists every saved design, with a drawing of its first wall, a room filter, and how many projects started from it.
  - **New design**: name, room (kitchen, bath, office or bar, laundry, built-ins, other) and color. It opens in the elevations editor (standard and custom sizes, no SKUs).
  - **Save a project as a design**: copies a project's drawings, with no prices. The project isn't changed.
- A design is stored as its own record: `designTemplate`, code `DES-0001`. **It's never a job:** `FMStore` leaves it out of every list, total, report and export. It opens like a project, with only Elevations and Activity.
- **Start a project from this design** (customer, project, who signs, email) makes a new job:
  - design-first (`designFirst`, `fromDesign`)
  - the design's drawings copied in, no SKUs or prices yet
  - the job's own default pricing settings (pricing stays per job)
- Code: `src/fm-phase2-designs.js` (`window.FMDesigns`: `create`, `fromProject`, `startProject`, `library`) and `preview/phase2-designs.js`. 4 tests.

### Design approval before pricing
A design-first project's Elevations tab shows **Design approval · before pricing**: draw → save a version → the customer approves it → add the SKUs and price it. The customer can approve in one of two ways:
- **Send it to them to approve (e-sign):** the saved version's elevation sheets go out as an approval request. It's acknowledgement only, using the same signing page and certificate. When they approve, the approval is recorded, and the approved sheets with their certificate are filed under Documents.
- **Approved in person / by email or text:** pick the version and note who approved it and when.

Until it's approved, the Estimate tab says "Design approval comes first", with **Price it anyway…** (a reason is required and logged). The contract's ready check blocks it. Code: `FMEstimate.approveDesign`, `job.designApproval` / `designApprovalSkipped` / `designSign`.

### The estimate, step by step
A new **Estimate** tab with a running total pinned on top:
1. **Cabinets.** Per model:
   - quantity − / +, markup per line, Remove
   - **+ Add a cabinet** (SKU fills in the description and cost)
   - **Upload SKUs** (CSV/text read here; supplier PDFs go to the server's PDF reader), **Paste SKUs**, or a supplier PDF on file
   - SKUs with no known cost wait under "needs a unit cost"
2. **Assembly and delivery.** Hours and rate, the delivery/install estimate, and this job's pricing settings (markup, manufacturer discount, G&A, tax). Set on the job, never per customer.
3. **Extras and discounts.** Hardware, crown, freight, install, a sale. Product extras carry sales tax; labor, freight and discounts don't. Extras are now part of the job total, the invoices and the books (`reprice`, `jobCharges`).
4. **Review and approve.** For the team only:
   - totals per model, our cost after the manufacturer discount, and gross margin
   - every line's cost, net cost, markup, price and margin
   - flags: no cost (error), at cost, under the minimum margin (20%, `FMEstimate.SETTINGS.minMarginPct`), lines not adding up (error), and the elevations vs. the estimate, with **Add to the estimate**
   - **Approve this estimate** records who, when, the total and the margin, plus a fingerprint of the lines and settings. Any later change shows "Changed since … approved"
   - **Print or save PDF** gives an internal approval sheet

**The contract requires the approved estimate** (ready-check blocker with a link to the Estimate tab). Code: `src/fm-phase2-estimate.js` (`window.FMEstimate`) and `preview/phase2-estimate.js`. 5 tests.

### Server (Hermes)
- Store the new fields as **added** fields (§0 rule 9):
  - `designTemplate` records
  - on jobs: `designFirst`, `fromDesign`, `designApproval`, `designApprovalSkipped`, `designSign`, `estimateApproval`, `extras`, `salesperson`, `contractTerms`
  - on invoices: `number`, `taxCents`, `preTaxCents`, `issuedAt`, `sent`
  - on jobs: `financeSent`
  - in company settings: `settings.financeEmail`
- Existing jobs have none of these; the tool treats them as empty. **Never backfill an approval onto a signed job.**
- **Upload SKUs** on the Estimate uses the same supplier PDF reader endpoint as New Project and change orders (§35).
- Designs need no endpoint of their own: they're records in the same store, excluded from every job list, total, report and export by `FMStore` (`counts`). Server-side reports must exclude `designTemplate` records too.

## 38. The contract builder; stronger e-signing (Nov 19, 2.13.0)

### The contract builder
The Contract tab of a quote is now steps on the left and **the agreement on the right**, updating as you type:
1. **Buyer, site and schedule**: the contract details and payment schedule, as before.
2. **Price and scope**: the **approved estimate**: total, models, extras, tax, assembly and the delivery estimate. Plus the design approval and the "send without complete elevations" choice.
3. **Exhibit A**: the Final Job Quote (always) and the elevation sheets, plus a tick list of supporting documents from the Documents tab (plans, photos, specs) to attach as Addendum A-1, A-2…
4. **Special conditions**: add, edit or remove; quick picks for common ones. Each appears in a "Special conditions" section.
5. **Review and send**: the ready check, who countersigns, the **salesperson** (new `job.salesperson`; gets the "buyer signed" email; countersigns by default), and the signing card (§34).

Each step shows **!** when something on it is missing. **Still missing (n)** lists every gap in red above the preview, and each links to its step. **Preview the agreement** opens it full size to print.

**Agreement wording:** `FMDocs.renderAgreementDoc` adds the Special conditions and Exhibit A sections **only for contracts built with the builder** (`job.contractTerms`). Contracts signed before this (Penrose, Willow Creek) reprint exactly as signed.

**Server:** when sending, append each ticked Exhibit A document's PDF pages after the agreement, each headed "Addendum A-n", **before** taking the SHA-256. The fingerprint covers them. The preview lists them by name.

### Stronger e-signing (to match TJ's)
- **A short welcome** at the top of the signing page: what it is, the price, three steps, and how long the link works.
- **Initials on four sections**: Payment terms; Measurements and elevations; Delivery, inspection, and assembly; Warranty. (The Fremont agreement has no cancellation section.)
  - The sections are highlighted. A progress bar shows "Initials 2 of 4", and **Next section to initial** jumps there.
  - Each box has **Initial here: RS** (from their name), with undo.
  - Signing is refused until all four are done (`FMSign.sign` checks `request.initials`).
  - The initials are recorded with the time on the signer and in the history, and the certificate says "Initialed 4 sections (RS)".
- **The signed copy shows what was signed:** the buyer's initials and date in each box, and each party's signature (typed or drawn) and date on the signature block (`fillSigned`). The countersigner sees the buyer's initials and signature on their own link.
- **The countersigner hears right away.** When the buyer signs:
  - live, the server emails the countersigner their link, and the salesperson too if it's someone else
  - in the preview, the contract card has **Email Kristy the link**
  - the dashboard shows **Countersign** at the top until it's done
- **Thank-you pages:**
  - The buyer sees what happens next.
  - After countersigning, Fremont Makers sees **Fully executed**, with what just happened (signed copy filed, invoices issued with the tax total, the deposit invoice ready to send, the finance package ready), **View or save the signed copy** and **Go to the project**.
  - Customer pages never link into the tool (§35); the countersigner's does, because they're staff.
- Code:
  - `src/fm-phase2-sign.js` 1.1.0 (`INITIALS`, `initialsOf`, `DESIGN_AGREE`; `create` takes `initials`, `amountCents`, `project`; kind `design`)
  - `src/fm-phase1-docs.js` (`INITIALS`, `exhibitList`; initial boxes and `data-sig` / `data-sigdate` hooks on the signature block)
  - `preview/phase2-sign.js` (`thanks`, `fillSigned`, `sendDesign`, `panel`, `todo`, `countersignMail`)
  - `preview/phase2-contract.js` (`window.P2Contract`)
  - +2 sign tests
- **Server:** the public signing page (§35) shows the same welcome, highlighted sections and initial buttons, and `POST /api/projectbuilder/sign/:token` accepts `initials: { payment, elevations, delivery, warranty }`. It sends the countersigner email (and the salesperson's) when the buyer signs. The final PDF writes the initials and signatures into the agreement, then appends the certificate.

## 39. Issuing invoices; sending them to the customer; the package to finance (Nov 19, 2.13.0)

- **When a contract is fully signed, its invoices are issued.** This applies whether it was signed in the tool, outside it, or on paper (`contracted()` in `preview/phase2-flows.js`).
  - They're numbered by job (`FM-2611-101-1`, `-2` …).
  - Each gets its share of the sales tax (the last takes the pennies), so they add up to the signed price and tax exactly, plus its amount before tax.
  - If issuing fails, Activity says so, and the Invoices tab shows **Issue the invoices** (also shown for any signed job without numbers).
- **Invoices tab:** each invoice shows its number, **Ready to send / Sent … / Sent at its stage / Paid**, and before-tax + tax.
- **Send to customer** has three steps: **Save the PDF** (the invoices open to print), **Open the email** (to the buyer, with amounts, tax, due dates and how to pay filled in), **Mark as sent**. When it's ready:
  - the deposit, at signing
  - a middle invoice, once the factory order is placed
  - the last invoice, at delivery, or when any invoice's due date arrives
  - change order invoices, when signed
- **Package to finance:** the signed agreement with its certificate and every invoice, to finance: **Sara Thorp, sthorp@unbridled.com** (owner confirmed Nov 19; the same as TJ's). The email opens "Sara,". Full access can change the name and address on the Users page (`settings.financeEmail`, `settings.financeName`). Same three steps.
- **With the server's email connected** (`FM_CONFIG.email`), both are one button: `POST /api/projectbuilder/invoices/send { jobCode, invoices: [ids] }` and `POST /api/projectbuilder/invoices/finance { jobCode }`, attaching the PDFs. If either fails, the page falls back to the three steps. Live, also send the deposit invoice to the customer automatically when the contract is fully signed.
- **Dashboard:** "Send" (invoices ready) and "Finance" (package not sent) tasks.
- Code: `src/fm-phase2-invoicing.js` (`window.FMInvoicing`: `issue`, `taxSplit`, `ready`, `readyList`, `stateOf`, `markSent`, `customerEmail`, `financeEmail`, `markFinanceSent`, `todo`), `preview/phase2-invoicing.js`, and `FMStore.settings` / `saveSetting`. 5 tests.

**Tests: 25 files, 281 tests** (new: `estimate` 5, `designs` 4, `invoicing` 5; `sign` 17, `elevations` 23, `store` 15).

### Check (preview, after Reset sample data)
1. **Designs › New design.** Draw a wall with a refrigerator and a W3630 over it. The warning offers **Raise it 6″** and the cabinet moves above the fridge. Drag another upper up and down.
2. **Start a project from this design.** On its Elevations tab: **Save version**, then **Send it to them to approve (e-sign)** → **Sign as Rod (preview)** → approve. The card says approved, and the approved sheets are under Documents.
3. **Estimate tab.** Pick a supplier PDF on file. Set assembly 6 h, add Hardware $250 in step 3. Step 4 shows margins and the elevations comparison. **Approve this estimate.**
4. **Contract tab.** The steps show **!** where something is missing, and the red list is above the agreement. Fill them, add a special condition (it appears in the agreement), pick the countersigner and salesperson, and **Send for signature**.
5. **The buyer's link.** The welcome shows the price and "Initials 0 of 4". Signing is refused at 1 of 4. Initial all four and sign.
6. **Dashboard** shows **Countersign**. **Countersign**: Kristy sees Rod's initials and signature. The thank-you lists 2 invoices issued with the tax. The signed copy has the initials and both signatures.
7. **Invoices tab.** **Send to customer** walks through three steps → Sent. **Send to finance** → Sent to finance.
8. **Penrose › Invoices.** **Add check #** on invoice 1 → 2911.

## 40. New Project without cabinets; change orders for additional products and the whole order; reading supplier PDFs (Nov 19, 2.13.0)

*Owner, Nov 19: "you shouldn't have to have cabinets to start the project; you could just move into elevations or templates from previous orders, and if you opt to proceed with just a sketch, you don't need the price / payment plan / markup options." Change orders: "Add Additional Products instead of cabinets"; "apply a change order to all houses, or entire project when it isn't specific to one house"; "the attached PDF … won't add the SKUs … sometimes you might just want to add net new items and not adjust anything on the project". Also: take out "No monthly fee." on the contract's Review and send.*

### New Project
**How do you want to start?** has four choices on step 3:
- **The supplier's SKUs:** upload the supplier PDF (read as described below) or pick one on file.
- **Sketch first:** no SKUs.
- **From a design:** pick a design from the Designs library; its drawings are copied in.
- **From a previous order:** copies a past project's cabinets and drawings, priced with this job's own settings. Penrose and Willow Creek are included.

Customer templates stay on step 1.

**Sketch first and From a design skip the Price step.** There's no markup, plan or price, and Review says "Not priced yet". The project is design-first (§37): it opens on its Elevations tab, the customer approves the design, then it's priced on the Estimate tab.

Code: `npCabinets`, `orderLines`, `createJob` (`designFirst`, `fromDesign`, `copiedFromOrder`) and the `data-npway`, `data-npdesign`, `data-nporder`, `data-npfile` handlers in `preview/phase2-flows.js`.

**Fixed:** typing in New Project's address fields threw an error, because a variable called `A` in the change order code hid the address module. It's renamed.

### Change orders
- The **Add** type is **Add additional products**: cabinets, accessories, hardware or anything else, and **nothing on the order has to change**. The step is **Products**, and the button is **+ Add a product**.
- **Builder orders (Willow Creek):** **Which houses?** offers:
  - **The whole order (new items, not for one house)**
  - **Every house: the same change on each of the 10**: quantities are per house and ×10 on the price and the printed change order
  - or one house, as before

  In both new choices the houses' cabinets aren't listed, the house color check is skipped, and `co.house` is saved as `__order` or `__every`. Signing never rewrites a house's lines. The card and the printed change order show **Applies to**.
- **Upload SKUs with a supplier PDF now adds its items.** Items that aren't on the order are added as new lines. Shipping or freight fees go under **Other charges**. The PDF is still filed with the change order.
- The Estimate tab's **Upload SKUs** and New Project use the same reader.

### Reading supplier PDFs
The Wholesale Cabinets order PDFs the team gets are pictures of the page, with no text inside. Two files, `src/fm-phase2-supplierpdf.js` (`window.FMSupplierPdf`) and `preview/phase2-pdf.js` (`window.P2Pdf`), read them in three steps:
1. **Text first:** pdf.js 3.11.174 from cdnjs reads the PDF's text.
2. **OCR when there's no text:** each page is rendered at 2.5× and recognized with tesseract.js 5.1.0. The English data comes from jsdelivr, `@tesseract.js-data/eng@1.0.0/4.0.0_best_int`. A one-page order takes about 3 seconds in a visible tab, longer in a background one.
3. **Turn the text into items:** `FMSupplierPdf.parse` turns the lines into items, fees, the order number and the totals.
   - **Items** come from "SKU Quantity Price Subtotal" headers, with "color qty $price $subtotal" lines.
   - **Products without a SKU** (moldings) keep their name and color.
   - **Fees** are shipping, freight or delivery.
   - It checks the items add up to the PDF's subtotal and reports anything that doesn't.

Tested on the text of two real orders (1000173203 cabinets; 1000175910 moldings plus a shipping fee). Both add up to the cent. 3 tests.

**Server:** the same two libraries can run in the browser as they do here (allow cdnjs and jsdelivr in the CSP), or run the same reading on the server and return the `FMSupplierPdf.parse` shape. Either way, keep the PDF with the job or change order.

## 41. Group 2: one clear next step, Today, nothing gets lost, search, salesperson, drawing approval (Nov 19, 2.13.0)

- **Five numbered steps** on every project replace the stage bar: **Start · Design · Estimate & contract · Order & deliver · Close out**. Each shows ✓ when done, and the step the job is on is highlighted.
  - **Next up** says what to do, with **Go** to the page where it's done. For example: Draw the elevations → Get the customer's approval → Add the SKUs and price it → Approve the estimate → Build and send the contract → Countersign → Collect the deposit → Place the factory order → Record the delivery → Collect the final payment → Close out.
  - A signed job counts as started even if its contact details are incomplete.
  - Code: `src/fm-phase2-steps.js` (`window.FMSteps.of`) and `stepsBar` in `preview/phase2-app.js`.
- **Today** on the Dashboard (it was Needs attention), with each project's task first:
  - countersign (naming the salesperson)
  - day 3 and day 7 signing reminders due (contracts, designs and change orders)
  - designs waiting on the customer's approval
  - estimates that changed after approval
  - courtesy change orders to approve
  - invoices ready to send, and packages for finance (§39)
  - then the books' own items

  Code: `FMSteps.today`.
- **Nothing you enter gets lost.**
  - `FMStore.create({ storage, journal })`: when the live storage adapter's `save` returns a promise, the change is also written to `journal` (the browser, e.g. localStorage) until it resolves.
  - `status()` gives `{ pending, failed, since, savedAt, restored }`. The page shows **Not saved yet** after 2.5 s pending, or on a failure, and the browser asks before closing a tab with a save pending.
  - On the next load, a journal that never cleared is put back (`restored`).
  - **Hermes:** pass a journal (`read`, `write`, `clear`) with the live store.
  - 1 test.
- **Search from any page:** a box at the top of the menu, opened with **/** or Ctrl/Cmd + K.
  - It searches projects (name, project, job code, signer, email, phone, address, houses), customers (contacts, emails, phones, addresses) and designs.
  - Results are grouped, with a line saying where each stands and what matched. Use ↑ ↓ and Enter to open one.
  - Code: `preview/phase2-search.js`.
- **Salesperson on every project:** a picker in the project header (`job.salesperson`, logged). It's the same field as the contract builder's, used for the countersign email and Today.
- **The customer approves a drawing version** on any quote with elevations, not just design-first ones: the same card, in person, by email, or e-signed (§37). It's **recommended, not required**: the contract's ready check shows a warning until it's approved. For design-first projects it's still required before pricing.

**Tests: 27 files, 289 tests** (new: `supplierpdf` 3, `steps` 4; `store` 16).

### Check (preview, after Reset sample data)
1. **New project.** Fill steps 1 and 2. On step 3, choose **Sketch first** → **Next** goes straight to Review ("Not priced yet"; step 4 is crossed out) → **Create** opens the Elevations tab with the design approval card.
2. **New project → From a previous order → Braddy Builders · Penrose:** 16 lines and the price appear.
3. **Willow Creek → Change orders → New → Add additional products → The whole order.** **Upload SKUs** with a Wholesale Cabinets PDF: its items are added, and the shipping fee goes under Other charges. Price it and save. The card says "Whole order".
4. **Penrose:** the header shows ✓ Start, Design, Estimate & contract; "Order & deliver" is the current step; Next up says "Place the factory order". Pick a salesperson.
5. **Type "penrose" in the search box** → open the project. **Dashboard** shows **Today**.
6. **Contract tab** of a quote with drawings but no approval shows "The customer hasn't approved the drawings yet" as a warning.

## 42. Group 3: job costs, the order board, close-out and the handoff packet, sales tax from the site address (Nov 19, 2.14.0)

All pure logic is in `src/fm-phase2-closeout.js` (`window.FMCloseout` 1.0.0); the screens are `preview/phase2-group3.js` (`window.P2Group3`). Every new field is additive with a default (§0 rule 9): `job.jobCosts`, `job.review`, `job.referrals`, `job.referredBy`, `job.taxRate`, and the company setting `reviewLink`. Nothing existing is rewritten.

- **Job costs (Invoices tab, below the invoices).** What we actually paid suppliers.
  - **Upload supplier invoice** reads the PDF in the browser (text or OCR, §39's `P2Pdf` + `FMSupplierPdf`) → `FMCloseout.fromSupplier` → the team checks each line and what it was for (cabinets, moldings, hardware, freight, labor, other) → **Add costs**. The PDF is filed in Documents as a supplier order. **Add a cost by hand** for anything that can't be read.
  - The card shows the quoted cost **net of the manufacturer discount** (the same way Company books takes it off), the actual cost, the margin and how far over or under the estimate it came in.
  - **Remove** marks an entry removed (who, when) and keeps it on file; it's never deleted.
  - **Company books:** when a job has job costs, `FMStore.toBooks` passes `actualCostCents` and Job P&L uses it as the cabinet cost (marked "actual, from job costs"); otherwise the quoted cost less the manufacturer discount, as before. `FMBooks` row: `costActual`.
- **Order board** (`#/board`, "Order board" under Projects). Every signed job in six columns: Contract signed · Deposit paid · Factory ordered · Delivered · Final payment · Complete.
  - Drag a card to a later column, focus it and press **Shift + →**, or click **Move to …**. A date box sets the date for moves.
  - `FMCloseout.moveTo` steps through the ledger's own actions one at a time (`FMPhase1.applyAction`), so the job page's guards apply: no factory order before the deposit is recorded, no final payment with a balance open. It stops at the first guard and keeps the steps already made. Jobs only move forward; going back is the job page's Void contract.
  - Each move is logged. The next invoice comes due as the job moves (§39's ready-to-send rules).
- **Close out (Overview, once delivered).**
  - **Final billing check:** paid in full, every invoice paid, no change order left unsigned. No supplier invoices logged is a warning, not a blocker. It also shows the final margin against the estimate.
  - **Close out the project** moves it to Complete. Full-access users can **Close it anyway…** with a reason (logged).
  - **Handoff packet** (print or save as PDF): what was installed (room by room from the elevations, or by model from the SKUs), the warranty as signed and the date it runs through (one year from purchase: the contract date), a cabinet care guide, how to reach us, and a QR code to leave a review. The QR uses qrcodejs 1.0.0 from cdnjs; the link is the company setting **Review link** (Full access, saved from the card).
  - **Log the review** (when asked, where, link, what they said, OK to use photos) and **referrals** (name plus a phone or email). **Start a project** from a referral opens New Project with the name filled in and `referredBy` set to this job.
- **Sales tax (Estimate step 2, under the pricing settings).**
  - **Use the site address rate** calls `GET /api/projectbuilder/tax-rate?address=…` and expects `{ ratePct, parts: [{ name, pct }] }`. The parts must add up to the rate; the job stores the rate, the parts, the address and the date checked, and reprices. **Hermes: build this endpoint** (Colorado's sales tax lookup or your provider); in the preview it isn't connected and the page says to type the rate.
  - **Type a different rate…** needs a reason (tax-exempt buyer, out-of-state delivery…).
  - **What's taxed and what isn't:** cabinets and parts after the manufacturer discount are taxed; assembly labor and G&A aren't; extras by kind.
  - Signed jobs keep the tax they were signed with; a change goes through a change order.
  - **Decided by the owner (Nov 19):** assembly labor stays untaxed. Tax is on product only, as before.

**Tests: 28 files, 298 tests** (new: `closeout` 8; `store` 17, with a test that data saved before 2.14.0 loads unchanged).

**Data (§0 rule 9):** nothing in 2.14.0 changes existing records. Old jobs simply have no `jobCosts`, `review`, `referrals`, `referredBy` or `taxRate` until someone adds one; Job P&L falls back to the quoted cost less the manufacturer discount, exactly as in 2.13.0. Board moves go through the same ledger actions as the job page and are logged. Removing a job cost marks it removed and keeps it. A tax rate can only be set on an unsigned quote that isn't out for signature. The `reviewLink` setting is Full access only and must start with https://.

### Check (preview, after Reset sample data)
1. **Order board:** Braddy is under Deposit paid. **Move to Factory ordered**, then drag it to Final payment: it records delivery and final payment (it's paid in full). Willow Creek won't pass Delivered → Final payment while a balance is open.
2. **Penrose → Overview:** the close-out card. Save a review link, **Open the handoff packet** (two pages, SKUs listed, QR code). Log a review, add a referral, **Close out the project**. **Start a project** from the referral.
3. **Willow Creek → Invoices:** **Add a cost by hand** ($41,250). The card shows actual vs quoted (net of the $6,320.74 discount); **Job P&L** uses the actual cost.
4. **A quote → Estimate → step 2:** **Type a different rate…** 0% with a reason; the tax drops to $0.

## 43. Owner's Nov 19 feedback: Start buttons, clickable rows, the design on Overview, emails to the customer, board fixes (Nov 19, 2.15.0)

From the owner's review of 2.14.0, compared with TJ's Project Builder.

- **Start: + Project / + Design** at the top of the menu, above search. **+ Design** opens Designs with the New design form (`#/designs/new`).
- **Search** box text is just "Search" (the / shortcut still works).
- **Click anywhere on a row** to open it, like TJ's: any table row with a link in it (All projects, Customers, Pipeline, Job balances, Job P&L…) opens that link. Buttons, inputs and the house toggles in a row still do their own thing. All projects no longer has an Open column; the customer name is the link (for the keyboard).
- **The design on Overview** (like TJ's kickoff "The build" card): when a project has elevations, a 3D view of the first drawn room, floor plans of up to three more, the rooms, walls, finish, the design it started from, saved versions and whether the customer approved it. **Open the drawing** goes to Elevations. `P2Elev.hero(c, j)`.
- **New change order opens at the top** of the Change orders tab, above the ones already on the job, and scrolls into view.
- **Emails to the customer** (`src/fm-phase2-emails.js`, `window.FMEmails` 1.0.0; screens `preview/phase2-emails.js`, `window.P2Emails`):
  - Ten templates, in project order: design ready to approve, contract ready to sign, signing reminder, signed (thank you and what's next), invoices, payment received, cabinets ordered, delivered (final invoice), change order to sign, thank you (care guide, warranty, review link, referrals).
  - **Overview → Email the customer** suggests the ones that fit where the job is now (`FMEmails.suggest`), fills them in from the job (`varsFor`), and opens them in the team's mail app or copies them. Edits there are for that one email. Writing an email changes nothing on the job.
  - **Company → Email templates** (`#/emails`): Full access rewords any template; fill-ins in {braces} are checked (`FMEmails.check`); **Go back to the original wording**. Saved as `settings.emailTemplates = { <kind>: { subject, body } }` through `saveSetting` (Full access only, logged; blank ones dropped). A new key with no default needed: no template saved means the original wording.
  - The signing emails (contract, reminder, change order, design) and **Send to customer** on Invoices now use these templates too.
  - **Server work:** none required. When the server sends email (§39), use `FMEmails.compose(kind, FMEmails.varsFor(job, …), settings.emailTemplates)` for the subject and text so the team's wording is what goes out.
- **Order board fixes:** a card that can't move yet says why (deposit not recorded, balance open) with a button to fix it. A blocked drag shows the reason with **Record the deposit payment →** / **Record the final payment →** (opens the job's Invoices tab with that invoice's payment form open) and **Open the job**. `FMCloseout.blocker(job)`, `FMCloseout.fixFor(job, action)`; `moveTo` now returns `fix` and `stoppedAt` when blocked (FMCloseout 1.1.0).

**Tests: 29 files, 305 tests** (new: `emails` 5; `closeout` 9, with board fixes; `store` 18, with email templates).

**Data (§0 rule 9):** additive only. The one new stored value is the company setting `emailTemplates`; nothing on a job changes.

### Check (preview, after Reset sample data)
1. The menu shows **Start: + Project / + Design**; **+ Design** opens the New design form.
2. **All projects:** click a row's stage or balance; the project opens.
3. **The Kitchen and baths sample quote → Overview:** "The design" card with the 3D kitchen.
4. **Willow Creek → Overview → Email the customer:** pick **Payment received**; the amounts fill in. **Company → Email templates:** change a subject, Save, see "Edited"; type `{bogus}` and Save is refused.
5. **Order board:** move Willow Creek to Delivered, then to Final payment: it's refused with **Record the final payment →**, which opens Invoice 2's payment form.
6. **Willow Creek → Change orders → New change order:** it opens at the top.

## 44. Owner's Nov 20 feedback: Finalize for change orders, fix signers in place, cleaner invoices, cabinet colors (Nov 20, 2.16.0)

From the owner's review of 2.15.0, with ideas taken from TJ's change order and signing flow. Released in 2.16.0.

- **Change orders end in Finalize.** The last step of New change order is **Finalize** (charged and agreed-amount change orders; courtesy is still "Save for approval", no-change is still "Record it"). It locks the price and records the change order as waiting on the buyer (status `sent`, as before), but no longer starts e-signing by itself. The change order's card then opens on two numbered steps:
  1. **Download the invoice** (the change order document, which is the change order invoice).
  2. **Get it signed:** **E-sign in the tool** or **Paper or emailed PDF** (upload the signed copy, as in §34).
- **Who signs, right where you sign** (the old dead end: "Choose who signs for Fremont Makers on the Contract tab first", and the Contract tab can't be edited after signing). The e-sign step shows the buyer's name, the buyer's email, who countersigns for Fremont Makers and the salesperson, saved on the job as you change them (logged). Problems are listed in place (for example "for HelloSign isn't an email address") and **Send for e-signature** waits until they're fixed. `P2Sign.whoForm`.
- **Fix a mistake** on any request that's out: it pulls the request back (the link stops working, logged) and reopens the fields to send it again. Cancel request is still there.
- Courtesy and no-change change orders are sent as acknowledgement only (no countersigner needed).
- Change orders list newest first; a long list of cabinet moves folds into "14 changes to the order".
- **Invoices and change orders look like the original Fremont Makers change order** (`FMDocs` 1.5.0): the logo centered, a spaced kicker, a large serif title ("Change Order 2 Invoice"), two columns of details, totals at the right ending in **Amount due this invoice**. Cabinet lines are **grouped by color** (a heading with the color chip) and each line shows the SKU and what it is ("W3042-SBW · Wall cabinet 30″ wide, 42″ tall", "Outside corner molding, 8 ft"), instead of a description that repeats the SKU. The PAID stamp moved to the top right.
- **Cabinet colors** (`src/fm-phase2-colors.js`, `window.FMColors` 1.0.0; picker `preview/phase2-colors.js`):
  - The 88 colors on fremontmakers.com/catalog (as of Nov 20), each with a plain name, its collection, its page and a color chip sampled from the door photo. Dark Hickory's chip is set by hand (its photo didn't sample).
  - **New design** and the **Elevations sketch** pick a color from chips; **+ Add a color** searches the catalog or makes your own (name + color). Added colors go on the company list for everyone: `settings.cabinetColors = [catalog key | { key, name, hex }]` through `saveSetting` (Full access, logged).
  - Drawings take any of them (`FMElev.finishFor` accepts a supplier code, a color key or a #hex). `FMDesigns.create` accepts any color.
- **Start: + Project and + Design** are the same filled color.

**Tests: 30 files, 310 tests** (new: `colors` 4; `store` 19, with cabinet colors; `docs` updated for the new header).

**Data (§0 rule 9):** additive only. The new stored value is the company setting `cabinetColors`; editing who signs updates `contacts.signer`, `contacts.buyerEmail`, `fmSigner` and `salesperson` on that job, logged, exactly as the Contract tab does before signing. Existing change orders and signed copies are untouched.

**Server work:** none new. The signing endpoints (§34) also need the cancel-and-resend that **Fix a mistake** uses (`FMSign.cancel`), already in §34.

### Check (preview, after Reset sample data)
1. **Willow Creek → Change orders → New change order:** Something else, a note, add one cabinet, Charge it, **Finalize**. The card shows **1. Download the invoice** and **2. Get it signed**.
2. The buyer email reads "for HelloSign": it's flagged. Type a real email, choose who countersigns: **Send for e-signature** turns on. Send, then **Fix a mistake**: the fields come back with "Send for e-signature again".
3. **Paper or emailed PDF** shows the upload.
4. **Open the change order invoice:** the centered header, lines under color headings, the totals at the right.
5. **Designs → + Design → + Add a color:** search "sage", pick one; it's selected and on the list.

## 45. Shipping, receiving and damage claims, Phase A (Nov 20, 2.16.0)

The owner's spec ("Shipping, Receiving & Damage Claims"), trimmed after review so the Project Builder stays the one place the team checks: no new board columns, one Shipping page instead of four, no paid tracking service yet, and nothing needs new server work. Logic: `src/fm-phase2-shipping.js` (`window.FMShipping` 1.0.0). Screens: `preview/phase2-shipping.js` (`window.P2Ship`).

**Owner's answers (Nov 20):**
- Invoice timing stays as it is. Builders pay on different schedules, so nothing here moves an invoice.
- 1330 College Ave is sometimes the real ship-to, as well as the shop at 719 Main St. Any other address is flagged.
- Customers sometimes pick up, so "Record delivery" is now "Record delivery or pickup".
- Wholesale Cabinets has no assigned rep. Claims go to customerservice@wholesalecabinets.com (from the After Purchase Packet).
- Phase B forwarding address: Wholesale Cabinets emails will be forwarded to **fremontmakers@gmail.com**.

**What's in Phase A:**
- **Shipping tab** on every job (between Invoices and Documents):
  - **+ Add an order or shipment:** drop in the Wholesale Cabinets email (the .eml from a mail app) or paste it.
    - **Order confirmation:** reads the order #, placed date, estimated ship date, ship-to (flagged unless it's the shop or College Ave), item lines (the SHIPPING FEE row is skipped) and totals. It checks the lines against what was sold (warnings only) and asks which houses it covers and what it's for (the job, a change order, or a replacement for a claim).
    - **Shipment update:** reads the order #, shipment #, carrier, tracking or PRO number, which items ("the moss green shaker items": an order can ship in parts by color), the tracking link and the carrier's number for scheduling.
    - Or type the order # or a shipment in by hand.
  - Saving the job's first order also records the factory order (same ledger step and log as before). **Record factory order** on the job header also takes an optional WC order #, and reminds the team to ask for a call before delivery.
  - **Payment details are never read or stored.**
- **Receiving** (phone-first; also `#/receive/<job>/<order>/<shipment>`, the QR code on the printed checklist):
  - At the truck: the rules (count against the BOL, write damage on it before signing, don't refuse, get the exception #), a photo of the BOL, and "Damage noted on the BOL?" Yes opens the draft claim with the exception #.
  - **Received** (or picked up) starts the **5-day window** (deadline = received + 5).
  - Inspection: a countdown, **Everything arrived, no damage** (one tap), **All good** per color group, a ✓ per line, and ⚠ on any line.
- **Claims** (supplier-facing; change orders stay customer-facing):
  - One draft claim per Wholesale Cabinets order, so all replacements ship together (the packet's rule). Problems are added from receiving or with **Report damage or a missing item** during assembly or install: damaged / missing / wrong item, part, qty, house, "Does it stop assembly?" (doors and drawer fronts default to no), photos (required for damage) and a note. Blocking items flag the house as blocked.
  - **Print the claim packet**: our info, order #, shipment #, carrier and tracking, received date, BOL exception #, the items table, then photos two per page, labeled by SKU and part.
  - **Email it to Wholesale Cabinets** opens a draft to customerservice@wholesalecabinets.com; a person attaches the packet and photos and sends it. Then **Mark submitted** (emailed or filed in the account, with their claim #).
  - The replacement order is added as "Replacement for claim N" and moves the claim through replacement ordered → shipped → received. **Close the claim** (replacements received, a credit, or denied with a reason).
  - **Open claims block close-out** and the board's move to Complete, with a link to the claim.
- **One status line everywhere**: on the job header (under Next up), the order board card and the Shipping tab. For example "In transit · Old Dominion PRO 39212935785", "At the shop since Nov 5 · inspect by Nov 10 (2 days left)", "1 item to claim · submit by Nov 10". **Next up** follows the shipping step: record the order → receive → finish inspecting → submit the claim.
- **Needs attention and Today**:
  - deposit paid 3+ days with no WC order
  - a ship-to that isn't ours
  - inspection due within 2 days
  - a claim not submitted
  - a blocked house
- **Shipping page** (`#/shipping`, sidebar under Projects, with a count of urgent items): Arriving, To inspect (by deadline), Open claims, and a box to drop in any Wholesale Cabinets email (shipments find their job by order #; confirmations ask which job).
- **Customer emails** (Email the customer suggests them): Cabinets shipped, Cabinets at our shop, A few pieces are being replaced, Replacement pieces are in.
- **Printouts**: the receiving checklist (rules at the top, lines with Received / Damaged / Missing boxes, exception # and signature lines, QR code) and the claim packet. Photos and BOLs are filed under Documents → **Supplier orders & shipping**.

**Data (§0 rule 9):** additive only. Jobs gain `supplierOrders` and `claims` (shapes at the top of `fm-phase2-shipping.js`). Removing a claim item marks it removed and keeps it. Nothing touches invoices, the contract or the books. Claim credits are recorded on the claim; putting them on Job P&L is a later step.

**Tests:** 31 files, 317 tests (new: `shipping` 6, using the owner's two real emails in `tests/fixtures/wc-emails.js` with mail-server headers, the attachment and the card digits removed; `closeout` 10).

**Phase B (built Nov 20, §46):** the page side of reading fremontmakers@gmail.com is in `FMMailIn`; the server work is in §46. Photo and BOL storage use the same file storage as §32.

**Phase C (optional, later):** a tracking service (AfterShip or ShipEngine) for ETAs and the delivered time; a daily digest.

### Check (preview, after Reset sample data)
1. **Willow Creek → Shipping → + Add an order or shipment:** paste the order confirmation (`tests/fixtures/wc-emails.js` has it). It reads #1000174448, ships about Nov 2, College Ave ✓, two lines. **Save the order**: the job moves to Factory ordered.
2. Type order #1000174155, then paste the shipment email: Old Dominion PRO 39212935785, the moss green items, call 800-235-5569. Save: the header reads "In transit".
3. **Receive the shipment** (try it at phone width): No damage → **Received**. "Inspect by Nov 10 · 5 days left".
4. **⚠ Report damage:** Damaged, a door, a photo, a note → **Add to the claim**. **Everything arrived, no damage**, then back to the tab: "1 item to claim · submit by Nov 10".
5. **Print the claim packet** (the photo on page 2), **Mark submitted**. The order board won't move the job to Complete while the claim is open.

## 46. Wholesale Cabinets mail-in: emails forwarded to fremontmakers@gmail.com go on their jobs (Nov 20, 2.16.0)

**Owner (Nov 20):** the forward is set up. hello@fremontmakers.com now forwards Wholesale Cabinets email to **fremontmakers@gmail.com**. Build the flow so the team doesn't paste emails any more. Later the same day: the emails will arrive **from hello@fremontmakers.com as forwards**, with the same subjects and content as the samples. Hermes reads that inbox and does the right thing in the tool.

**What the team sees**
- **Shipping page → Inbox · fremontmakers@gmail.com**, above Arriving / To inspect / Open claims.
  - **Files itself:** an email that is from Wholesale Cabinets, reads cleanly, and has a certain job. That means a shipment whose WC order # is on exactly one job, or an order confirmation whose number was typed on the job when the factory order was recorded. The job's log says "(from the fremontmakers@gmail.com inbox)".
  - **Needs a job:** everything else waits with what was read: order # and lines, or carrier and tracking/PRO.
    - If one job clearly fits, it's suggested: "Looks like Willow Creek Estates: 2 of 2 cabinets are on its quote, waiting on its factory order", with **File on Willow Creek Estates**.
    - Otherwise there's a job picker (likely jobs first) and **File**, or **Not for a job**.
  - **Recently filed** and **Not for a job** lists (promos, other WC mail, anything not from Wholesale Cabinets), with **Put back**.
- **Filing an order** on a job at Deposit paid moves it to Factory ordered, same as saving it by hand.
- **Filing a shipment** whose order isn't on the job adds the order by number, then the shipment.
- **Order # typed earlier:** when someone typed the order # while recording the factory order, the confirmation **fills in the blanks**: lines, ship date, ship-to and totals. Nothing already entered is changed.
- **Where it shows up:**
  - The sidebar **Shipping** count includes emails waiting for a job.
  - **Today** has one line per waiting email ("Email · Shipment … needs a job · File it").
- Dropping an email in by hand still works.
- The preview has **Preview only: simulate an email arriving** (drop an .eml or paste its source). On the live site, emails arrive by themselves.

**Safety rules**
- **Never kept:**
  - The raw email. An inbox item holds the subject, the sender, the date and what was read, nothing else.
  - Payment details. `FMShipping` never reads them, and a test checks the inbox item has none.
- **Only Wholesale Cabinets mail is read:** From must be @wholesalecabinets.com or @wc-us.com, after unwrapping a forward. Anything else is set aside as "Not from Wholesale Cabinets" and never filed.
  - DKIM and SPF are not used to decide this. The owner's samples arrive through a mail-security gateway that breaks both, so a check on them would reject the real emails.
  - Auto-filing still needs an order # that is already on a job.
- **Forwards from hello@fremontmakers.com** (the team's own mailbox, `FMMailIn.FORWARDERS`):
  - If the original Wholesale Cabinets headers are still in the forward, they decide, as above. A forward from hello@ that wraps someone else's email is still set aside.
  - If the forward has **no original headers left** (some forwarding rules strip them), an email from hello@fremontmakers.com is trusted as Wholesale Cabinets and read the same way. The item shows `how: 'forwarder'`.
  - Hermes passes `forwarderAuth: false` to `ingest` when Gmail's `Authentication-Results` header for that message doesn't show `dmarc=pass` for fremontmakers.com (a spoofed hello@). Then it's set aside. Our own domain's check isn't broken by the gateway the way WC's is; if it turns out it is, leave `forwarderAuth` out and tell the owner.
  - Another team mailbox can be added with `settings.mailInForwarders: ['…@fremontmakers.com']`.
  - A leading `Fwd:` / `FW:` is taken off the subject.
- **Tracking links** are kept only for carrier sites: fedex.com, odfl.com, ups.com, estes-express.com, xpo.com, saia.com and others in `FMMailIn`, https only. Any other link is dropped. For FedEx the tool builds the link itself.
- **Nothing is sent** to Wholesale Cabinets or customers, and invoices, the contract and the books are untouched.
- **Data (§0 rule 9): additive only.**
  - A new company-level list, `state.mailIn`, is added when the first email arrives and never deleted.
  - `updateMailIn` changes only `status`, `jobCode`, `filedBy`, `filedOn`, `auto`, `reason` and `error`. What was read stays as it was.
  - Entries are logged under `MAIL`, and filing is logged on the job.

**Forwards it understands:**
- the original message as-is (a forwarding rule or redirect, the usual case)
- Gmail "---------- Forwarded message ---------"
- Outlook "From / Sent / To / Subject"
- forwarded as an attachment (message/rfc822)
- forwarded by hello@fremontmakers.com with only the body left (trusted forwarder, see Safety rules)

**Files**

| File | What |
|---|---|
| `src/fm-phase2-mailin.js` (new, FMMailIn 1.0.0) | `unwrap`, `ingest(raw, { jobs, linesOf, settings, receivedAt })` → inbox item, `match`, `autoFile(item)`, `file(job, item, ctx)` → FMShipping result plus `orderAction`, `fillOrder`, `safeUrl`, `summary`, `waiting` |
| `preview/phase2-mailin.js` (new, P2Mail) | the Inbox card, Today lines, the sidebar count, the preview simulator |
| `src/fm-phase2-store.js` | `mailIn()`, `addMailIn(item, at)` (de-duplicated by id; drops any `raw`), `updateMailIn(id, patch, text, by, at)` |
| `src/fm-phase2-shipping.js` | `toText` keeps `<name@example.com>` so forwarded headers can be read |
| `preview/phase2-shipping.js`, `preview/phase2-app.js`, `phase2.html` | the card on the Shipping page, the count, Today, events, CSS |
| `tests/mailin.test.js` (new) | 8 tests: the owner's two emails, all forward styles, forwards from hello@fremontmakers.com, a look-alike sender, carrier-only links, filling a typed order, the store |

**Server work (Hermes)**
1. **Access to fremontmakers@gmail.com.** Recommended: the **Gmail API**.
   - Create a Google Cloud OAuth client, and set the consent screen to **In production**. In "Testing" mode, refresh tokens expire after 7 days.
   - Scope: `https://www.googleapis.com/auth/gmail.modify`. It's needed to add labels. It never deletes.
   - The owner signs in once. Store the refresh token in the server's secret store, never in the repo, chat or email.
   - Fallback: IMAP with a Google app password (2-Step Verification on). Same rules for the secret.
2. **Every 5 minutes** (or Gmail push through Pub/Sub `users.watch`, if you prefer):
   - list `in:inbox -label:PB-read newer_than:30d`
   - for each message, `users.messages.get(format=raw)` and base64url-decode it to text
   - build `item = FMMailIn.ingest(raw, { jobs: store.jobs(), linesOf: job => <the job's sold lines [{ sku, qty }]: its quote or estimate lines, per house>, settings: { shipTo: … }, receivedAt: <internalDate as ISO>, forwarderAuth: <false only when From is hello@fremontmakers.com and Authentication-Results lacks dmarc=pass for fremontmakers.com> })`
   - call `store.addMailIn(item)`. A duplicate (same Message-ID) is fine: skip it.
   - if `FMMailIn.autoFile(item)`, do the same as `P2Mail.fileOn(…, auto=true)`:
     - `FMMailIn.file(job, item, { by: 'Mail-in', today, settings })`
     - if `orderAction`, run `FMPhase1.applyAction(job, 'order', { date: item.order.placedOn || today }, 'Mail-in')`
     - `store.update(jobCode, …, log)`, then `store.updateMailIn(item.id, { status: 'filed', jobCode, filedBy: 'Mail-in', filedOn: today, auto: true })`
   - label the message `PB-read`, plus `PB-filed`, `PB-needs-job` or `PB-not-for-a-job`. **Never delete, archive or mark spam.** The Gmail inbox stays a full backup.
   - Discard `raw` from memory after `ingest`. Don't log it. Attachments (WC's "After the purchase" PDF) are ignored.
3. **The page's actions** (File, Not for a job, Put back) are the store calls in `preview/phase2-mailin.js`. Server-side they need a signed-in user, and are logged with their name.
4. **First run:** process the last 30 days once.
   - Orders already entered by hand come up as duplicates ("already on the job"), and their item is marked filed.
   - Nothing on a job is changed except blanks filled on an order whose # was typed.
5. **CSP:** nothing new in the browser. Gmail is reached from the server only.
6. **Monitoring:** if the Gmail token stops working, show a banner on the Shipping page: "The inbox hasn't been read since <time>". Email the owner once a day until it's fixed.

**Phase C (optional, later):** a tracking service (AfterShip or ShipEngine) for ETAs and the delivered time.

**Tests:** 32 files, 325 tests.

### Check (preview, after Reset sample data)
1. **Shipping → Preview only: simulate an email arriving.** Paste the order confirmation from `tests/fixtures/wc-emails.js` (`WC_ORDER_EML`) and click **Deliver to the inbox**. It waits with "Looks like Willow Creek Estates: 2 of 2 cabinets are on its quote". The sidebar shows Shipping 1, and Today has "Email · Order #1000174448 · 2 lines · ships about Nov 2 needs a job".
2. **File on Willow Creek Estates:** the job moves to Factory ordered. The log ends "(from the fremontmakers@gmail.com inbox) Factory order recorded."
3. Deliver `WC_SHIP_EML` (order #1000174155, not on a job): "Order #1000174155 isn't on a job yet." Pick Willow Creek and click **File**. The order is added by number, with the Old Dominion shipment.
4. Deliver a WC text email for order #1000174448 with a FedEx tracking number: "Filed automatically on Willow Creek Estates", listed under Recently filed as "filed automatically".
5. Deliver the same email again: "That email is already in the inbox."
6. Deliver an email from any other address: set aside under **Not for a job** as "Not from Wholesale Cabinets".
7. Deliver the shipment as a forward from hello@fremontmakers.com with only the body (From: hello@fremontmakers.com, Subject: FW: Wholesale Cabinets: Shipment # … update): it's read as Wholesale Cabinets, and the subject shows without "FW:".

## 47. Owner's Nov 21 feedback: New Project asks at the right time, the ops flow like TJ's, the logo in emails, the brand voice, a darker sidebar (Nov 21, 2.17.0)

**New Project.** Only the customer and a project name are needed to create a project. Signer, signer email, install address and install date are asked for "before the contract": the tabs show "N to add", Review shows Ready / Estimate / Before the contract (with the signer fields inline), and **Create** jumps to the first step that's actually blocking instead of listing everything. The project's Next up asks for the missing items once the estimate is approved (FMSteps 1.1.0 `missing()`). Nothing here changes pricing.

**Invoices & payments (`#/invoices`, FMInvoicing 1.1.0), like TJ's payments.**
- A new page in Company books: the team's desk (to customers, to finance, payments to verify, receipts to send, overdue) and a trace of every invoice: Issued → To customer → To finance → Paid → Verified.
- A payment recorded from 2.17 on carries `by` (who recorded it) and `at` (ISO time). **Additive fields only**; older payments have neither and count as already checked. No invoicing math changed: amounts, tax split, balances and due dates are untouched.
- **Verify:** someone with full access, other than the person who recorded it, adds `verified: { by, at }`. **Receipt:** card and ACH right away; check and cash once verified; adds `receipt: { how, by, at, to }` (the email is the existing "Payment received" template). Both log to the job's activity.
- Close-out (FMCloseout 1.2.0) now also waits on payments to verify and, once invoices are issued, on the package to finance.
- Server: when the live email is connected, the receipt can go out by the tool the same way invoices do (`/api/projectbuilder/invoices/send`); until then it opens the team's mail app and marks it sent.

**Emails (FMEmails 1.1.0).** Every customer template rewritten in the brand voice and signed "Warmly, {sender}", then the logo, then "Fremont Makers · 719 Main St, Cañon City, CO" (shop line under the logo, owner Nov 21). `compose()` also returns `html` with the Juniper tagline logo (`assets/brand/fm-tagline-juniper.png`, 160px, alt "Fremont Makers"); pass `opts.logoUrl` with an absolute URL for real email. Plain text and mailto get the text lines only. Contract and agreement legal wording is unchanged.

**Sidebar.** Juniper Shadow background with cream text and gold section headings, in both themes, styles scoped `.fm-p1`.

## 48. The price book, the estimate Review like TJ's, approving from the contract (Nov 21, 2.17.0)

Owner, Nov 21: "markup changes based on SKU but it'd be great if we could start streamlining that a bit and input our desired margin etc so the estimate review page looks more like TJs", and "there is no spot to approve the estimate … so sending a contract is hung up".

**The price book (`src/fm-phase2-pricebook.js`, `FMPriceBook` 1.0.0, pure, UMD; page `#/pricebook`, Company → Price book).**
- Twelve kinds, found from the SKU with the color suffix taken off (`W3018-SBW` → `W3018` → wall): vanity, sink base, drawer base, tall, panels and skins, fillers, toe kick under (TU/TUK), toe kick, trim and molding, wall, base, other. Groups: Cabinets, Parts, Other. Order matters (`CATEGORIES` is matched top to bottom).
- Each kind starts at a suggested markup (35% for cabinets, 30% panels, 10% fillers, 0% toe kick under) and shows what past jobs actually sold it at (`learn()` over Willow Creek, Braddy and every job's lines: typical, range, spread; no-charge lines skipped). The team sets each one (Full access); the page counts "N of 12 kinds set by the team" until all are done.
- **Special SKUs** override their kind (base SKU, no color). Parts always sold at cost on past jobs are offered as one-click "at 0%".
- **Target margin** (default 28%) and **minimum margin** (default 20%); the minimum can't exceed the target. "Set every cabinet kind to the target" converts the target to a markup at the usual 12% manufacturer discount.
- Margin math matches `FMEstimate.review`: the discount comes off cost and price alike, so margin = m/(1+m−d) and markup = M(1−d)/(1−M). 35% markup at 12% discount = 28.5% margin.
- **Stored as company setting `priceBook`** through `store.saveSetting('priceBook', { book, text })`: validated by `FMPriceBook.valid`, Full access only, logged to the activity log ("Price book: Wall cabinets markup set to 40% by …"). Shape: `{ targetMarginPct, minMarginPct, categories: { <key>: { markupPct, set } }, skus: { <BASE>: { markupPct, note } }, updatedBy, updatedAt }`. Every field is optional; `FMPriceBook.book(saved)` fills blanks from the defaults, so a missing setting behaves exactly like the suggestions.
- **Lines on jobs keep their markup.** New estimate lines take the book's markup and carry `book: true`; the job-wide "Markup % (older lines)" field skips lines with `book`, and editing a line's markup by hand clears it. Priced-line math is unchanged: unit price = unit cost × (1 + markup).

**The estimate Review (Estimate → step 4, deep link `#/job/<id>/estimate/review`), like TJ's.**
- Approval at the top: the total, Approve (or Approve again after a change), Print.
- A roll-up: total, our cost, margin $ and margin % toned against the target and minimum; model chips.
- "What to check before approving", grouped (`FMEstimate.CHECK_GROUPS`: Elevations vs. estimate, Price book, Margins, Math and totals), each with a fix button where there is one (match the elevations, set a line to its book markup, set all off-book lines, price cabinet lines at the target).
- A per-model lines table: unit and extended cost, markup (editable), the book's markup, unit and extended price, margin $ and %; low lines are tinted.
- `FMEstimate.review(job, rec, { book })` (1.1.0): each flag has a `group`; each line adds unit cost/price, margin, `category`, `bookPct`, `offBook`. **Judgment call:** a line priced at its book markup isn't flagged for being at cost or under the minimum (the team chose that number, e.g. toe kick under at 0%); the target-margin check covers the whole estimate. Without a book, the old checks are unchanged. The approval fingerprint is unchanged, so existing approvals stay valid.

**Approving from the contract.** The contract's **Price and scope** step shows the estimate's state: approved (link to the review), errors to fix (link), or **Approve this estimate at $X** with the margin against the target and the warning count. The estimate's top bar has **Review and approve**, and the "approve the estimate" blocker links straight to the Review.

**Emails.** The HTML signature is now the sender, the logo, then the shop line under it (it read oddly above the logo).

**Data.** Additive: setting `priceBook`, line flag `book`. Nothing existing is rewritten or re-priced. **Server work: none.**

### Check (preview, after Reset sample data)
- [ ] Company → Price book shows 0 of 12 set, past-job ranges for wall and base, and Keep sets a kind (activity log entry).
- [ ] Add a W3030 line on an estimate: it takes the wall markup from the book.
- [ ] Estimate → Review: approve at the top, margin vs. target, grouped checks, lines table; a fix button changes the line.
- [ ] Contract → Price and scope: **Approve this estimate** works and the contract can continue.
- [ ] An email preview shows name, logo, then the shop line.

## 49. Staging fixes: drawing approval, e-sign document and initials, the email logo (Nov 22, 2.17.1)

The owner found three problems on staging (2.17.0). All three are fixed in the page; two need a little server work to be complete.

**Read first: updates never overwrite data (§0 rule 9).** Back up the database and file storage before installing. Never reset, reseed or re-import over live data. New fields get defaults; existing records stay as they are. 2.17.1 only adds `docHtml` on new signing requests and an `email` field on the invoice send request.

### 49.1 Drawing approval said "Save the design as a version first" after a version was saved
- **Cause:** the approval card (`preview/phase2-designs.js` `approvalCard`) remembered `version: 0` from when it first showed, before any version existed. The dropdown then showed Version 1, but the save sent 0, and `FMEstimate.approveDesign` refused it.
- **Fix:** when the remembered version isn't one of the saved versions, the card picks the newest. Approving in person or by email now works right after **Save version**. Tested in the page.

### 49.2 E-sign: Start did nothing and there was nowhere to initial
- **Cause:** the frozen document a customer signs is saved with `c.files.put('sign-<request id>')`. In the live tool that store was still this browser's IndexedDB only, because the server file store (§32) was never connected. The customer's browser (and the public `/projectbuilder-staging/sign/<link>` page) couldn't load it, so no document, no initial boxes, and **Start** had nothing to scroll to.
- **Fix, in the page (works today):**
  - In the live tool **without** `FM_CONFIG.filesEndpoint`, the frozen HTML is also kept on the request itself as **`docHtml`** (contracts, change orders and drawing approvals). It is saved with the job through the normal bundle, so the sign page has it.
  - The sign page loads the document from the file store first, then from `docHtml`.
  - If neither is there, the page says so plainly ("The document didn't load. Please reply to the email…") and disables **Start**, instead of a button that does nothing.
  - **Requests sent before 2.17.1 have no `docHtml`. Re-send them** (the Wendy request on staging, for one): Void or Fix signers, then send again. Never delete the old request or its history.
- **Server work (to finish it properly):**
  - Build the file store from §32 and set **`FM_CONFIG.filesEndpoint`** (for example `/api/projectbuilder/files`). The page calls `PUT <filesEndpoint>/<key>` with the file as the body (logged-in team only) and `GET <filesEndpoint>/<key>` to read it.
  - The public sign page needs `GET` for **`sign-*`** keys only, and only for the request whose link is open (check the token). Everything else needs a login.
  - Once `filesEndpoint` is set, the page stops writing `docHtml` on new requests (old ones keep theirs). A `put` that fails on the server is reported to the team, not hidden.
- **Privacy note:** the public sign page currently loads the whole app and the whole staging bundle without a login. Before going live, serve the sign page only the one request (and its document) for its token. `docHtml` makes the bundle larger (about 50–150 KB per request).

### 49.3 The logo was blank in sent emails
- **Cause:** the email HTML used the relative address `assets/brand/fm-tagline-juniper.png`. Inboxes can't resolve that, so the image was blank. The live invoice send also sent only the job and invoice ids, so the server built its own copy of the email.
- **Fix:**
  - `FMEmails.logoUrl(opts)` (FMEmails 1.1.1) always gives a full address: `opts.logoUrl`, then `FM_CONFIG.logoUrl`, then `FM_CONFIG.logoBase + 'fm-tagline-juniper.png'` made absolute with the site's address. `compose()` uses it, so every email's `html` has it.
  - `POST /api/projectbuilder/invoices/send` now also carries **`email: { to, subject, text, html }`**, the email exactly as the team previewed it. **Server: send that `subject`, `text` and `html` as they are** (to the job's buyer email, as now). If `email` is missing (an older page), fall back to what you do today, with the absolute logo address.
  - On staging that address is `https://tools.fremontmakers.com/assets/fm-project-builder-2-staging/assets/brand/fm-tagline-juniper.png` (it loads publicly). Optionally set `FM_CONFIG.logoUrl` to the final live address.
  - Any other email the server sends (the countersign email §38, reminders) should use the same full address.
  - The document logos (`FMQuote.logoHTML`) now use `FM_CONFIG.logoBase` too, so the sign page header and frozen documents show the logo under `/sign/…` (that address served the app page instead of the image).

### 49.4 Files
`preview/phase2-designs.js`, `preview/phase2-sign.js`, `preview/phase2-app.js` (file store `filesEndpoint`), `preview/phase2-invoicing.js`, `preview/phase2-emails.js`, `src/fm-phase2-emails.js` (1.1.1), `src/fm-phase1-quote.js`, `tests/emails.test.js` (+1 test, 7). 33 test files, 338 tests.

## 50. Payments after the import date were refused as "in the future" (Dec 4, 2.17.2)
**Found:** owner, Dec 4, on staging: Willow Creek (FM-2609-276) Invoice 2, check 1115 received 2026-12-01, refused with "The date can't be in the future."
- **Cause:** `FMStore` keeps `state.today`, set at seed time and saved with the data. Staging's saved `fm-phase1-state` still has `today: "2026-11-05"`. `live-boot.js` refreshes `FM_SAMPLE.today` each load, which feeds the app's `TODAY`, but a saved state is loaded as it is, so `recordPayment()` (the only check that used `state.today`) refused every date after Nov 5.
- **Fix:** `store.today()` and `store.setToday(iso)` (forward only, `YYYY-MM-DD` only). The app calls `store.setToday(TODAY)` right after creating the store. On live, keep it right after Hermes's own create line. The payment error names the date it compares against.
- **Data:** no records change; only the `today` clock field moves forward.
- **Files:** `src/fm-phase2-store.js`, `preview/phase2-app.js`, `tests/store.test.js` (+1 test, store 20). 33 test files, 339 tests.
- **Also Dec 4 (data, not code):** Willow Creek **Change Order 2**, signed on paper Nov 20 (Jeremy Canochi for Willow Creek; Kristy Slaughenhaupt for Fremont Makers): molding and trim, $236.78 of product, 5% discount −$10.57, shipping $185.00, G&A 10% $22.62, tax 7.9% $17.87, **$451.70**, its own invoice due on signing; original contract $72,147.34 stays; job total $80,888.05 → $81,339.75. Entered on staging Dec 4 (Change orders › Change order 2, finalized, its own pricing: 0% markup, 4.464% discount, 10% G&A, 7.9% tax; placeholder SKUs OC-/SCR- + SBW/UMO/SWD because the paper lists none). The team still uploads the signed copy and presses **Mark signed** (paper, Nov 20); that switches on the new contract total and the $451.70 invoice. Hermes does nothing for it, and must not reset or re-import staging data, which would lose it.


## 51. Add a change order that was signed outside the tool (Dec 5, 2.17.3)
**Asked:** owner, Dec 5: "need a way to add an executed change order if it is signed outside the tool" (Willow Creek › Change orders). Until now a change order had to be built in the tool (cabinet lines and pricing) before a signed copy could be uploaded; one written and signed elsewhere (paper, the old /quote tool, email) had to be rebuilt line by line, as Willow Creek CO 2 was on Dec 4 with placeholder SKUs.
- **Change orders tab:** new button **Add a signed change order** beside **New change order** (signed jobs only). The form asks for: what it's for (as on the signed copy), the total the buyer signed for (a minus sign for a credit, or 0), the sales tax in that total, what it costs us (optional), the date signed (not after today), how it was signed (the same four ways as contracts), a new delivery date (optional), the signed copy (PDF/JPG/PNG/HEIC, up to 25 MB, fingerprinted), and "the buyer signed and dated it". Dated before the contract or $0 gives a warning; pressing again adds it.
- **What it does:** adds the change order with the next number, `kind: 'outside'`, and marks it signed **on the date signed**: it counts toward the contract total, gets its own invoice for the signed amount (a credit goes on the next invoice) due on that date, adds its tax to the job's tax and its cost (if given) to the job's cost, and moves the delivery date if one was given. The signed copy is filed under Documents with that change order. Nothing is re-priced; there are no cabinet lines, and the job's cabinet list is not touched.
- **Card:** shows "signed outside the tool", the date and how it was signed, and who added it. No tool-printed change order document is offered for it (the signed copy is the document). Reports' change order export labels it "Signed outside the tool".
- **Also fixed:** a change order signed by uploading a signed copy (the existing **Paper or emailed PDF** › **Mark signed**) now records the **date signed** from the form, and its invoice is due that day, instead of the day it was uploaded.
- **Willow Creek CO 2** is already on staging (entered Dec 4 in the tool). Don't add it again with the new button: open its card, choose **Paper or emailed PDF**, upload the signed copy, date signed **Nov 20**, **Mark signed**.
- **Data:** new optional fields on a change order: `kind: 'outside'`, `outside: { method, signedOn, enteredBy, enteredOn }`. Existing records are not changed.
- **Files:** `src/fm-phase2-changeorder.js` (`signedElsewhere()`, 0.5.0), `src/fm-phase2-reports.js`, `preview/phase2-sign.js` (form and save), `preview/phase2-flows.js` (button, card, `coSigned(…, signedOn)`), `preview/phase2-app.js` (Documents: no generated copy for outside ones), `tests/signed-elsewhere.test.js` (new, 7 tests). 34 test files, 346 tests. `phase2.html` unchanged.
- **Server work:** none. The signed copy goes through the same file storage as every other upload.


## 52. A Wholesale Cabinets quotation PDF read 0 SKUs, and the SKUs are now reviewed before they go in (Dec 10, 2.17.4)
**Found:** owner, Dec 10, on live: Rod's office kitchen, Wholesale Cabinets Quotation #2026113220 (Nov 20, 2026; 7 lines, subtotal $2,513.95). New project › Cabinets › The supplier's SKUs › Upload the supplier PDF took the file but no SKUs came in.
- **Cause:** `FMSupplierPdf.parse` (`src/fm-phase2-supplierpdf.js`) only knew the Wholesale Cabinets **order** PDF, where every item has its own `SKU … Quantity … Price …` header line. A **quotation** is a table (`Reference | Description | Qty | Unit Price | Subtotal | Tax | Total (incl tax)`) with the list price struck through above the price paid, so nothing matched and the answer was "No items were found in this PDF". The PDF has real text (pdf.js reads it; no OCR needed).
- **Fix (1.1.0):** when the order-style reader finds nothing and the text looks like a quotation (`Quotation #…`, or a `Reference … Qty … Unit Price` header), each line is read as a block from its SKU to the next SKU. The quantity and price are found by arithmetic: the pair of amounts where quantity × unit = subtotal. The struck-through list price never fits that, so it is never used as the cost. pdf.js returns the cells of a row in an order that moves with the page, so reading by position was not safe. The quotation number and date are read, and the lines are checked against the PDF's subtotal as before. SKUs with no digit (`OCM-UMO`) or starting with one (`3DB24-UMO`) are accepted. Order PDFs are read exactly as before.
- **New: review before adding.** After a PDF is read in **New project**, the lines are held on the draft (`model.pending`) and shown in a panel above the table: each line (SKU, description, qty, unit cost, line cost), the total, a green "adds up to the PDF's subtotal" or a red "doesn't" with both amounts, any line the reader could not read, fees not added, **Leave out** per line, and two buttons: **Add these N lines to the project** and **Not these, start over**. Nothing is in the project until the first button is pressed; then the lines are added as before (markup from the pricing step) and the Price step is next, where markup and tax are edited. Spreadsheet/CSV/TXT uploads and "a PDF on file" behave as before. The change-order **Upload SKUs** reader gets the quotation fix too (same reader), without the new panel.
- **Data:** none. The held lines live on the draft only (`pending`, removed when confirmed or cancelled).
- **Not changed:** `src/fm-phase2-supplier-pdf.js` (the harvest copied from `/quote`, on your server but not in this package) is not used by New project or change orders. It would read this quotation wrongly (list price as cost, three SKUs missed), so don't wire it to anything.
- **Files:** `src/fm-phase2-supplierpdf.js` (1.1.0), `preview/phase2-flows.js`, `tests/supplierpdf.test.js` (+4 tests, 7). 34 test files, 350 tests. `phase2.html` is unchanged (the panel's style is inline).
- **Cache:** change the `?v=` on the two script tags that changed (e.g. `fm-phase2-supplierpdf.js?v=pdfparse2`, `phase2-flows.js?v=2174`) so browsers don't keep the old reader.
- **Server work:** none.

## 53. Payment timing that follows delivery, elevations that are optional, fillers show their size (Dec 11, 2.18.0)
From the owner's review of Rod Stambaugh's office kitchen (one payment, due on delivery, but the charge landed on Dec 10 instead of the estimated delivery date).
- **Root cause of the Dec 10 date:** a single-payment plan was forced to "On signing", so the invoice took the signing date. A plan can now say when each payment is due.
- **Per-invoice due rule** (`dueRule` on an invoice: `signing`, `delivery` or `date`; `FMSchedule` 0.2.0 `RULES`, `ruleOf`, `normalize`, `moveDelivery`). A **delivery** invoice always follows `job.deliveryDate`; a **date** invoice stays where it is; a **signing** invoice is due when the contract is signed. Typing over a date turns that row into a fixed date. New **Paid on delivery** plan preset (`planRules()` in `phase2-flows.js`; `createJob` stores `dueRule`/`planRules`, `contracted()` applies them). Contract details have a rule picker and date per invoice, and changing the install date moves every delivery-rule row.
- **After signing:** the schedule panel shows the delivery date with **Change delivery date** (reason is logged in Activity). Every unpaid delivery-rule invoice moves with it; paid or fixed-date ones don't. **Adjust schedule** rows have the rule picker. A change order's new delivery date moves delivery-rule invoices too. `FMContract.readiness` takes `job.dueRules`; `defaultDueDates(today, install, plan, rules)`.
- **Elevations are optional:** `job.elevMode` is `ours` (default; key absent), `customer`, `follow` or `none`. Elevations tab has a new **Elevations for this job** card. *Customer's own:* upload the drawings on the Documents tab (new category `elevation`, "Customer's elevations"), tick which go **into the contract** (the same `contractTerms.exhibitDocs` addendum list the contract builder uses), optional note and **Reviewed and accepted as provided** sign-off (`job.elevCustomer = { note, signoff: { by, on } }`). Nothing is edited. *To follow:* the contract packet carries the red "Elevations to follow…" line. *Not needed:* no drawings, no blocker. Drawing tools stay available under "Draw elevations anyway".
- **Contract wording** by mode (`FMAgreement` elevations clause; `renderPacket` takes `opts.elevMode`): to follow: "Elevation drawings are not part of this packet and will follow. Seller will provide them before the factory order is placed, and Buyer reviews and approves them before ordering."; customer's own: "Buyer supplied the elevation drawings attached to this Agreement. Seller attaches them as provided and has not edited them."; not needed: "No elevation drawings are part of this order." **The owner should read this wording before it is used on a real contract.** Exhibit A lists the elevation line by mode. Drawn elevations ("ours") behave exactly as before, including "Send without complete elevations".
- **Fillers on drawings:** a narrow piece (a 3″ filler) now shows its size on a short leader above the dimension line (`dimH` in `fm-phase2-elevations.js`).
- **Data:** only adds optional keys: `dueRule` / `planRules` on invoices and plans, `elevMode`, `elevCustomer`, and documents with category `elevation`. Existing jobs read as before (no key = `signing` for the deposit, existing dates unchanged, `ours` for elevations). The new styles are added by the script itself, so **`phase2.html` is unchanged**.
- **Files:** `src/fm-phase2-schedule.js` (0.2.0), `src/fm-phase2-contract.js`, `src/fm-phase2-elevations.js`, `src/fm-phase2-agreement.js`, `src/fm-phase1-docs.js`, `src/fm-phase2-files.js`, `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-contract.js`, `preview/phase2-elevations.js`, tests: `schedule` 10, `contract` 27, `docs` 11, `elevations` 24. 34 files, 357 tests.
- **Cache:** change the `?v=` on the changed script tags (see the UPGRADE note).
- **Server work:** none.

## 54. Estimate lock, internal and customer estimate, dashboard Overview, one "Next up" (Dec 11, 2.19.0)
From the owner's review: Overview wasn't helpful, the flow from estimate to contract felt like guesswork, and the same action showed in too many places.
- **Approve locks the estimate.** `FMEstimate.approve()` now stamps `estimateApproval.version` (1, then 2 after an unlock) from `job.estimateVersion`, and logs "Estimate vN approved and locked by …". While approved (fingerprint matches), the estimate tab is read-only with a lock banner and **Unlock to edit** (confirm step; it deletes `estimateApproval`, keeps `estimateVersion`, and logs). Existing approved jobs without a version read as v1.
- **Internal estimate / Customer estimate** buttons (`data-esdoc`) appear at the top once the estimate has lines. Internal shows cost, markup and margin; Customer is the Final Job Quote pages (`P2Flows.quotesFor`), no markup. Both are read-only views.
- **One "Next up"** (`FMSteps.of` now returns `cta`; `phase2-app.js` `nextOf`) renders the step's own button. After approval it reads "Estimate approved and locked. Build the contract from it" with **Build the contract**. Header buttons show only ready primary actions that are not the Next-up action; quiet actions move under **More**. The duplicate "Send the contract", "Next: build the contract", "Print or save PDF" and a third "Review and approve" button were removed.
- **Overview** (`tabOverview`): tiles for Estimate, Contract / Signed contract, Invoices (open and paid as links to the invoice, hidden at quote stage), Change orders and The build (checklist plus shipping). Needs attention shows only when something needs it.
- **Overview shortcuts:** `tabOverview` has a "Documents and PDFs" card (`.p2-sc` buttons, coloured by step). They reuse the existing openers: `data-esdoc`, `data-open-packet`, `data-open-file` (signed originals), `data-elprint`, `data-open-inv`, `data-codoc`. `P2Estimate.click` and `P2Elev.click` now accept `data-esdoc` / `data-elprint` from any job tab (before, only from their own tab).
- **Step colours:** each step has a colour (`data-step` on the step-bar chips and on the tabs; CSS injected as `#p2-stage-css`). `TABSTEP` in `phase2-app.js` maps tabs to steps (Cabinets, Elevations → Design; Estimate, Contract → Estimate & contract; Change orders, Invoices, Shipping → Order & deliver; Overview, Documents, Activity → none). The chip of the step the open tab belongs to is underlined (`is-here`); tabs of the project's current step are tinted (`is-stage`). Change orders now sit after Contract in the ribbon.
- **Data:** only adds optional keys: `estimateApproval.version` and `job.estimateVersion`. Nothing is migrated or rewritten.
- **Styles** are injected by `phase2-app.js` (`#p2-dash-css`), so **`phase2.html` is unchanged**.
- **Files:** `src/fm-phase2-estimate.js`, `src/fm-phase2-steps.js`, `preview/phase2-app.js`, `preview/phase2-estimate.js`, `preview/phase2-elevations.js`, tests `steps` (text updated) and `estimate` (+1: version numbering). 34 files, 358 tests expected; the author had no Node available and checked the pages in a browser, so **please run the tests and tell me the result**.
- **Cache:** change the `?v=` on the changed script tags (see the UPGRADE note).
- **Server work:** none.

### 54a. Red elevations box removed (Dec 11, owner, still 2.19.0)
`renderPacket` and `renderElevationDocs` in `src/fm-phase1-docs.js` no longer print the `doc-flag` box ("Preliminary drawings: N of M…" / "Elevations to follow…"). `elevationsFlag` / `opts.flag` are still passed but ignored. The agreement clause by elevations mode (`fm-phase2-agreement.js`) is unchanged. `tests/docs.test.js` now asserts no `doc-flag` in the to-follow packet. In-app hints in `preview/phase2-elevations.js` reworded (no "red line"). Same 358 tests.

### 54b. Dropbox Sign / DocuSign dropped from "Sign outside the tool" (Dec 11, owner)
`FMSign.OUTSIDE` keeps `dropbox_web` and `docusign` but flags them `legacy: true`; new `FMSign.outsideKeys(keep)` lists only non-legacy methods (plus the one already on the record) for the three pickers in `preview/phase2-sign.js` (send, upload contract, add signed change order). Defaults are now `email_pdf`. Validation and labels still accept the legacy keys so saved records and tests are unaffected. Other Dropbox Sign mentions (customer-contact hint, old `fm-phase2-contract.js` API code, older agreement wording) are unchanged.

### 54c. Agreement printed across two pages (Dec 11, owner)
On screen the agreement fits one sheet; in the browser print dialog the printed names, dates and footer spilled to page 2. `renderAgreementDoc` sheets now carry `doc-sheet--agreement`; `src/fm-phase1-print.css` `@media print` tightens that sheet (padding, 9pt base, 8.5pt paragraphs), sets `.fm-p1-doc` `min-height: 10.95in` and `break-inside: avoid` on `.doc-sign`, `.doc-foot--end` and `.doc-law`. **Not verified in a browser print** (no way to run one where it was built); please check with the sample project and tell the owner.

## 55. Money that's really owed, verified deposits, one payment status, Reconcile checks, quotation PDFs that wrap (Dec 21, 2.19.1)
Approved by the owner Dec 21 from the Dec 13 operator review (`FIX-PLAN.md` items 1, 4, 5, 6 and 30). Items 2–3 (sign-in) are not in this version.
- **Item 1, only issued invoices on signed jobs are owed.** `FMBooks` 0.2.0 (`src/fm-phase2-books.js`): `depositsDue` skips quote-stage jobs into `quotesOut {count, cents, jobs}`, counts only contracted jobs, and only issued invoices (`inv.number`, the Invoice trace's rule). Jobs imported from the old tool have no numbers, so they count as issued: `FMStore.toBooks` now passes `legacy: true` when `job.source.system === 'legacy'` (derived, not stored). Signed but unissued invoices go to `notIssued` (a deposit there still holds the factory order: "Issue the invoices, then collect the deposit…"). The Dashboard's Coming due in 14 days note reads "Signed jobs only · Quotes out: $X, not owed yet"; Deposits due has the same line under the list.
- **Item 4, deposit needs a verified payment.** `FMLedger` 1.1.0 (`src/fm-phase1-ledger.js`): the `deposit` action has a soft guard (`depositUnverified`): while a deposit payment has `by` and no `verified`, `applyAction` returns "Deposit recorded, waiting for verification by someone else." and the factory order stays locked. Override: `input.override` + `input.access === 'full'` + a `reason`; history gets `override: {what, reason, by}` and Activity logs "…before the payment was verified, by NAME (owner override). Reason: …". In the app it's under **More** › "Confirm deposit received before it's verified…", shown only to full access. **There is no owner role**, so today anyone with full access can use it (that's everyone).
- **Item 5, one status.** `FMLedger.invoiceState` and `FMInvoicing.stateOf` (1.2.0) return "Paid, waiting for verification" (with `verifying: n`) for a paid invoice that has unverified payments; "To verify" is gone. `FMSteps` 1.2.0 `moneyNext(job)`: at contract signed → "Collect the deposit" / "Deposit recorded, waiting for verification by someone else" / "Deposit paid and verified. Confirm it to unlock the factory order"; at delivered → "Collect the final payment" only if something is owed, else "Waiting for verification (N payments)" or "Paid in full". The customer's payment schedule and the CSV export are unchanged (customers don't see verification).
- **Item 6, Reconcile.** `reconcile` flags every payment with no reference ("has no check number" for checks, "has no reference" otherwise; Dashboard task "Check number or reference missing" › **Add it**) and every unverified payment ("isn't verified yet. Someone other than X (who recorded it) needs to verify it."). A deposit waiting for verification shows once on the Dashboard ("Deposit paid, waiting for verification" › **Open invoices**); the generic Invoices "verify" to-do for that job is not repeated there.
- **Item 30, quotation PDF reads every line.** `FMSupplierPdf` 1.2.0 (`src/fm-phase2-supplierpdf.js`): rows are anchored on the price columns, a SKU wrapped onto two lines ("SPRAYPAINT-" / "VDH") is joined, a price row the reader can't match to a SKU comes in as **Check this SKU** with its price (never folded into the line above), and the supplier's footer never lands in a description. Descriptions read "Color · RTA Cabinets" (no "Type:" label; Rod Stambaugh's 2.17.4 quotation now reads "Moss Green Shaker · RTA Cabinets"). `addLabel(n, read, subtotal)` gives the add button's wording. In the review panel (`preview/phase2-flows.js`): when lines don't add up, the **Add the missing line** form opens (SKU, description, qty, unit cost), and adding short is a deliberate "Add 13 lines anyway ($32.21 short)" with a second confirm. New fixture `tests/fixtures/braddy-delilah-quotation.js` (the real Quotation #2026123018 text, pdf.js and PDFKit orders): 14 lines, $3,799.02.
- **Data:** nothing new is stored except `history[].override` on an override. Nothing is migrated or rewritten.
- **`phase2.html` is unchanged.**
- **Files:** `src/fm-phase2-supplierpdf.js`, `src/fm-phase2-books.js`, `src/fm-phase1-ledger.js`, `src/fm-phase2-steps.js`, `src/fm-phase2-invoicing.js`, `src/fm-phase2-store.js`, `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-invoicing.js`; tests `books`, `ledger`, `steps`, `invoicing`, `store`, `supplierpdf` and the new fixture. **34 files, 378 tests**, all passing under JavaScriptCore (Node can't run where this was built), so **please run them under Node and tell me the result**.
- **Cache:** change the `?v=` on the nine changed script tags (see the UPGRADE note).
- **Server work:** none.
- **Acceptance (owner):** once it's live, Kristy starts a fresh **Delilah House** project and uploads Quotation #2026123018 herself; all 14 SKUs should come in, adding up to $3,799.02.

## 56. Project drafts, and the quick wins from the Dec 21 fix list (Dec 21, 2.20.0)
Approved by the owner Dec 21: `FIX-PLAN.md` item 31 (project drafts) and the quick wins 9, 15, 17, 18, 19, 22, 26 and 27. Items 2–3, 16 and 20 and the rest of P1–P3 are not in this version.
- **Item 31, project drafts.** `FMStore` 0.3.0 (`src/fm-phase2-store.js`) keeps unfinished New project forms in a new top-level list, **`state.projectDrafts`** (created when the first draft is saved). Methods: `projectDrafts()` (newest first), `projectDraft(id)`, `saveProjectDraft(draft, by, at)` (needs a customer or a project name; a new one gets `draftId` `PD-<timestamp>-<rand>` plus `startedBy/startedAt`, every save sets `updatedBy/updatedAt`) and `removeProjectDraft(id, why, by, at, jobCode)` (`why` = `created` or `deleted`). Statics: `FMStore.hasDraftWork`, `draftSummary`, `draftName`. Each start, delete and "became FM-…" is logged under the `DRAFTS` log code, like `COMPANY` and `REQUESTS`. Drafts are not jobs: no total, list, Dashboard, Pipeline, report or export reads them.
  - UI (`preview/phase2-flows.js`): **New project** opens on the drafts list when there are any (Customer / Project / Started by / Last saved / How far, **Continue**, **Delete** with an inline confirm, **Start a blank project**). The form has **Save as draft** ("Saved as a draft. Pick it up from New project.") and **Delete draft** (confirm). Next, Back and the step rail save the draft as you go; leaving New project for another page shelves it (`P2NewProject.leave`, called from the hashchange handler in `phase2-app.js`). Duplicate, templates, Field measure's Start project and referrals shelve an open draft first (`P2NewProject.begin` / `shelve`) instead of replacing it. Creating the project removes its draft.
  - The browser copy (`localStorage`) still holds the open form as before, so nothing typed is lost if the save to the server is slow.
- **Item 9, Shipping:** on a job's Shipping tab an email that isn't a Wholesale Cabinets order or shipment opens **Or type it in** with the reason above it; on the Shipping page the message points to the job's Shipping tab, with **Try another email**.
- **Item 15:** the Dashboard subtitle drops "Sample data" when `FM_CONFIG.live` is set.
- **Item 17, close-out packet:** "What you received"; pieces listed in plain words from `FMElev.parseSku`/`describe`, anything it can't name rolled into "N more pieces (fillers, trim and parts)". No SKUs.
- **Item 18:** `fillSigned` fills the quote pages' footer "Buyer initials / Date" with the signer's initials and the signing date (`.doc-foot i.is-done` in `fm-phase1-print.css`).
- **Item 19:** the buyer's signing page says "Questions, or want a paper copy instead? Email Fremont Makers at hello@fremontmakers.com" (`FM_CONFIG.contactEmail` overrides it; optional). The countersign page doesn't show it, and nothing says "Reply to the email…" any more.
- **Item 22, payment and status words:** the payment reference label follows the method (Check # / Last 4 / reference / Reference (optional)); "no check number" only for checks (and payments with no or `unknown` method, as before) on screen and in `FMDocs.payLine`; `setPaymentReference` errors name the method. `P2Flows.coStatusLabel`: a finalized change order (`status: 'sent'` in data, unchanged) shows "Ready to sign" / "Out for signature"; outside ones "Signed outside". `FMInvoicing`: an unissued stage invoice shows "Planned · goes out at delivery" (or "…when the cabinets are ordered"). Receipt wording matches what happens (sent when someone presses Email receipt).
- **Item 26, margins say their basis:** "Estimate margin" (estimate, contract), "Job margin after change orders" (close-out), Job P&L "Job margin", Company P&L KPI "X% gross margin, year to date" (follows the chosen period).
- **Item 27, plain words:** "Every invoice, issued to paid" (was "Invoice trace"; column "Where it stands"), "Issue them to give each one its number and its share of the sales tax", Price book "Items with their own markup", "Item code (SKU)", "overhead (G&A, the shop's general costs)". Menu count badges carry a `title`/`aria-label` saying what they count (the "12" was the Price book's kinds still to set).
- **Data:** new `state.projectDrafts` (top-level array). **The live save adapter must store and return it with the rest of the state**; if the server saves named collections rather than the whole state object, add this one. Nothing else is new; nothing is migrated or rewritten.
- **Config (optional):** `FM_CONFIG.contactEmail` (defaults to hello@fremontmakers.com).
- **`phase2.html` is unchanged** (fingerprint 7951b8d6…d21c).
- **Files:** `src/fm-phase2-store.js`, `src/fm-phase2-invoicing.js`, `src/fm-phase1-docs.js`, `src/fm-phase1-print.css`, `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-measure.js`, `preview/phase2-group3.js`, `preview/phase2-shipping.js`, `preview/phase2-sign.js`, `preview/phase2-invoicing.js`, `preview/phase2-pricebook.js`, `preview/phase2-estimate.js`, `preview/phase2-contract.js`; test `store` (three new draft tests). **34 files, 381 tests**, all passing under JavaScriptCore; please rerun under Node.
- **Cache:** change the `?v=` on the fourteen changed script and style tags (see the UPGRADE note).
- **Server work:** only the save adapter check above.

## 57. Drafts list and invoice trace use the standard table look; Hermes's decimal-typing fix brought in (Dec 21, 2.20.1)
Approved by the owner Dec 21 ("Yes, build 2.20.1"), after the live 2.20.0 drafts screen was reported as "squished".
- **Cause:** `renderDrafts` in `preview/phase2-flows.js` wrote `<div class="fmp1-card"><table class="p2-table">`. Without `fmp1-table` (width 100%, 9px × 10px cell padding, small uppercase left headers, row rules in `src/fm-phase1-theme.css`) the browser's defaults applied: 1px padding, centred 14px headers, a 680px table in a ~988px card. The Invoices & payments "Every invoice, issued to paid" table (`preview/phase2-invoicing.js`, `iv-trace`) had the same omission since at least 2.19.1. The 2.20.0 install itself was correct (all `?v=2200`, no 404s, files matched the manifest).
- **Fix:** drafts list is now `<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table p2-drafts">`; the trace is `<table class="fmp1-table p2-table iv-trace">`. No new CSS, no wording or behaviour change. `p2-drafts` is a hook only (no rules).
- **Hermes's live edit carried in:** the live `preview/phase2-flows.js` had a fix of Hermes's that was not in our source: New project's percent boxes (markup, discount, G&A, tax, payment plan %, per-line markup) keep the typed text (so "8." stays while typing, and 8.7 no longer becomes 87), and `num()` is applied where prices are worked out (`orderTotals` → `Q.priceHouse`) and when the project is created (plan amounts and `pricing`). 2.20.1's `phase2-flows.js` is built from the live file, so it includes that fix plus the class change above. Hermes's live wiring in `preview/phase2-app.js` (`FM_CONFIG.live` / `FM_CONFIG.storage`, no Reset sample data) is **not** in our source; 2.20.1 doesn't touch `phase2-app.js`, so keep the live copy as it is.
- **Test:** new `tests/tables.test.js`: every on-screen `<table>` in `preview/*.js` must include `fmp1-table` (printed `doc-lines` / `cert-table` excepted), and the drafts list sits in `fmp1-table-wrap`. 35 files, 402 tests.
- **Files:** `preview/phase2-flows.js`, `preview/phase2-invoicing.js`, `tests/tables.test.js` (new). **`phase2.html` is unchanged** (fingerprint 7951b8d6…d21c).
- **Cache:** new `?v=` (e.g. `?v=2201`) on the `phase2-flows.js` and `phase2-invoicing.js` script tags.
- **Data / server work:** none.

## 58. Percent discount on quotes and change orders (Dec 22, 2.20.2)
Approved by the owner Dec 22 (request "Percent discount on quotes", Dec 21). The office can enter a discount as a **percent** as well as dollars.
- **What the percent comes off:** cabinets at sell (after the manufacturer discount) plus product extras, before assembly, G&A, freight and tax. On a change order, the change order's own **added** cabinets (plus its product extras); removed cabinets are ignored. The discount is taxable, exactly like a dollar discount, so **it lowers the sales tax**. On a change order G&A is worked out before the discount, as before.
- **Data:** a discount extra may carry `pct` (a number 0–100). `amountCents` is still stored and is kept in step (`FMEstimate.syncPct(job)` on every reprice), but the percent is what counts: totals always work the dollars out again from the current cabinets. Rows without `pct` behave exactly as before. **Nothing is migrated or rewritten**, and the estimate fingerprint of a job with no percent rows is unchanged (approved estimates stay approved). Changing a stored percent shows the estimate as changed; syncing the dollars does not. Change order extras: `{label, pct, amountCents: 0, taxable: true, discount: true}`; `priceChange` fills `amountCents` and `baseCents`.
- **Modules:** `FMEstimate` 1.2.0 (`src/fm-phase2-estimate.js`): `isPct`, `pctOf` (clamped 0–100; blank = no line), `pctText`, `pctBase(job)` → `{cabinetsCents, productExtrasCents, baseCents}`, `pctCents`, `docLabel` ("Discount (10%)"), `syncPct`; extras rows for a percent carry `pct`, `baseCents`, `docLabel`; a 0-dollar percent row is dropped. `FMDocs` 1.6.0 (`src/fm-phase1-docs.js`): `discountRows(job)` and `renderExtrasDoc(totals, meta)`, a customer page "Extras and discounts" added to the quote packet for non-bid, non-grandfathered jobs (it also lists dollar extras); the invoice prints the discount row "already taken off the contract total". `FMChangeOrder` 0.6.0-phase2: `cleanExtras` keeps percent rows, `priceChange` prices them, `pctLabel` exported; a percent line prints "Discount (10%)" with no "(taxable)". `FMCloseout` 1.3.0: a `discount` info item in `check()` and the discount named in `whatsTaxed`.
- **UI:** Estimate step 3, discount rows have **$ off / % off** (`.p2-chips`), a live line "10% off · −$414.61 / of $4,146.10 in cabinets and product extras" that updates as you type, and "Enter a percent from 0 to 100." for anything else (not saved; if a percent is stored, "The estimate still uses X%."). Activity logs "Discount set to X% by NAME". Review and the summary bar show "Discount (10%) −$X"; margin uses the dollars. Change orders: the same switch on a discount row, with a "Sale or discount" preset; the confirm list, the price step and the finalized document read "Discount (10%)". Contract list uses `docLabel`. Signed or approved estimates stay locked as before.
- **Not printed:** cost, markup or margin never appear on any customer page.
- **Test:** new `tests/discount.test.js` (13 tests). **36 files, 415 tests**, all passing under JavaScriptCore; please rerun under Node.
- **Files:** `src/fm-phase2-estimate.js`, `src/fm-phase1-docs.js`, `src/fm-phase2-changeorder.js`, `src/fm-phase2-closeout.js`, `preview/phase2-flows.js`, `preview/phase2-estimate.js`, `preview/phase2-contract.js`, `tests/discount.test.js` (new). `preview/phase2-flows.js` is built from the 2.20.1 file (which came from the live file), so Hermes's decimal-typing fix stays in. **`phase2.html` and `preview/phase2-app.js` are unchanged** (fingerprint 7951b8d6…d21c).
- **Cache:** new `?v=` (e.g. `?v=2202`) on the seven changed script tags.
- **Server work:** none (the extra `pct` field rides in the saved state like any other extras field).

## 59. The discount prints in the quote's own summary (Dec 22, 2.20.3)
Approved by the owner Dec 22, after the live Delilah House quote printed without its discount.
- **What was wrong in 2.20.2:** `quotesFor` printed each model's Final Job Quote page from `priceJobModel` alone, so a job with extras or a discount ended that page on "Contracted total" = the model's total, and the discount appeared only on the following "Extras and discounts" page. The estimate, contract total and invoices were right; the quote page read as if the discount was missing.
- **Fix:** new pure function `FMQuote.withExtras(priced, extras)` (`src/fm-phase1-quote.js`, 1.5.0-phase1). It returns a copy of a `priceHouse()` result with the `FMEstimate.extras(job)` rows folded into `rows` and `summary`: product extras then discounts directly under Product subtotal, labor extras under Assembly labor, untaxed "other" extras after G&A, tax = the model's tax + the extras' tax, total = the model's total + extras + their tax. Labels: a percent discount prints "Discount (5% of product subtotal)" (or "… of product subtotal and extras" when product extras are on the job); a dollar discount keeps its own label; G&A reads "of product subtotal + labor"; tax reads "of product after discount" when a discount lowers it. It never mutates its inputs, and with no extras it returns the priced quote untouched.
- **Where it applies:** `quotesFor` in `preview/phase2-flows.js` folds when the job has exactly one model with one home and is not bid-priced or grandfathered, and then does not add the `renderExtrasDoc` page. Jobs with several models or homes are unchanged (separate page), because the discount is job-wide and a house page is per home. Bid quotes, change orders, invoices and `FMEstimate` math are untouched.
- **Money:** nothing is recalculated. The folded tax and total are the sums `FMEstimate.totals()` already uses, so the page's "Contracted total" equals the estimate total to the cent. G&A is still worked out before the discount (owner's Dec 22 decision).
- **Data:** nothing new, nothing migrated. A signed one-home job that carries extras would reprint its quote page in the new layout with the same total; on Dec 22 the only live job with extras was a quote (not signed).
- **Test:** 2 new tests in `tests/discount.test.js` (the discount row sits under Product subtotal, the rows add up to the estimate total, mixed extras, no extras = unchanged). **36 files, 417 tests**, all passing under JavaScriptCore; please rerun under Node.
- **Files:** `src/fm-phase1-quote.js`, `preview/phase2-flows.js` (built from the 2.20.2 file, so Hermes's decimal-typing fix stays in), `tests/discount.test.js`. **`phase2.html` and `preview/phase2-app.js` are unchanged** (fingerprint 7951b8d6…d21c).
- **Cache:** new `?v=` (e.g. `?v=2203`) on the two changed script tags.
- **Server work:** none.
