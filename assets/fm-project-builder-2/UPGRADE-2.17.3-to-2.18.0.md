# Upgrade: Project Builder 2.17.3 → 2.18.0 (includes 2.17.4)

**Date:** 2026-12-11. **Update package:** `fm-project-builder-update-2.17.3-to-2.18.0.zip`. It holds the files changed since 2.17.3 (live), **including everything in 2.17.4** (the Wholesale Cabinets quotation PDF reader; see `UPGRADE-2.17.3-to-2.17.4.md`, which is no longer sent separately). One install covers both.

Three things, from the owner's review of Rod Stambaugh's office kitchen (HANDOFF §53):
- **Payment dates follow delivery.** Each payment can be due on signing, on delivery or on a date; delivery-due payments follow the delivery date, which can be changed after signing. (Rod's single payment was landing on Dec 10, the signing date.)
- **Elevations are optional.** Ours, the customer's own (uploaded, note, sign-off, choose what goes in the contract), to follow (red line on the contract) or not needed.
- **Fillers show their measurement** on the elevation drawing.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, `FMStore.create({ live: true, journal, … })`, never delete uploads or signing history, ask the owner before touching existing data.

2.18.0 only **adds optional fields** (`dueRule`/`planRules` on invoices and plans, `elevMode`, `elevCustomer`, documents with category `elevation`). Existing jobs read as before; no migration, nothing is rewritten on load.

## Install
1. Back up (above), then copy the files in this zip over 2.17.3.
2. Check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c). The new styles are added by the elevations script itself.
3. **Cache:** change the `?v=` on these script tags so browsers load the new code: `fm-phase2-schedule.js`, `fm-phase2-contract.js`, `fm-phase2-elevations.js`, `fm-phase2-agreement.js`, `fm-phase1-docs.js`, `fm-phase2-files.js`, `fm-phase2-supplierpdf.js` (use `?v=pdfparse2`), `phase2-app.js`, `phase2-flows.js`, `phase2-contract.js`, `phase2-elevations.js` (e.g. add `?v=2180`). Leave the others.
4. Update the version in your page title to **2.18.0**.

## Changed files
`src/fm-phase2-schedule.js` (0.2.0), `src/fm-phase2-contract.js`, `src/fm-phase2-elevations.js`, `src/fm-phase2-agreement.js`, `src/fm-phase1-docs.js`, `src/fm-phase2-files.js`, `src/fm-phase2-supplierpdf.js` (1.1.0, from 2.17.4), `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-contract.js`, `preview/phase2-elevations.js`, `tests/schedule.test.js`, `tests/contract.test.js`, `tests/docs.test.js`, `tests/elevations.test.js`, `tests/supplierpdf.test.js` (from 2.17.4), plus `MANIFEST.json`, `HANDOFF.md` (§53), `RELEASE-NOTES.md` and this note.

## Server work
None. Nothing new is loaded from outside; uploads of the customer's elevations use the same Documents storage as any supporting document.

## Tests
Run every file in `tests/` with node. Expect **34 files, 357 tests, all passing**.

## Checks after installing
- [ ] Page title says **Project Builder 2.18.0**; existing jobs, prices, payments and elevations are unchanged.
- [ ] The 2.17.4 checks too: New project › Cabinets › supplier PDF shows the review panel (Rod's quotation: 7 lines · 9 items · $2,513.95). Use Discard draft.
- [ ] A new project with the plan **Paid on delivery**: its one invoice is due on the **delivery date**, not the signing date. Change the install date before signing and the due date moves with it.
- [ ] After signing, Contract tab › schedule › **Change delivery date**: pick a new date and a reason; the unpaid delivery-due invoice moves, a paid or fixed-date one does not, and Activity shows the reason.
- [ ] **Adjust schedule**: each payment has an "On signing / On delivery / On a date" picker.
- [ ] Elevations tab shows **Elevations for this job** with four choices. **To follow**: the contract Ready card has no blocker, and the contract packet shows the red "Elevations to follow" line before the signatures.
- [ ] **Customer's own**: **Upload the customer's elevations** opens Documents with "Customer's elevations" chosen; after uploading, tick **Include in the contract**; the contract's Exhibit A lists "1 customer file, as provided". With nothing uploaded, no note and no sign-off, the contract is blocked with a message that links to the Elevations tab.
- [ ] **Not needed**: no blocker, the agreement says "No elevation drawings are part of this order."
- [ ] **We create them** behaves exactly as before (incomplete drawings still ask for "Send without complete elevations").
- [ ] A 3″ filler on an elevation drawing shows **3″** above it.
- [ ] The release notes page shows 2.18.0 at the top.
