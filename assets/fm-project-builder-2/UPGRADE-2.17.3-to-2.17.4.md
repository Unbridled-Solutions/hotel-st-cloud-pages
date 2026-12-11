# Upgrade: Project Builder 2.17.3 → 2.17.4

**Date:** 2026-12-10. **Update package:** `fm-project-builder-update-2.17.3-to-2.17.4.zip`. It holds the files changed since 2.17.3, including this note. Live is on 2.17.3 (the page title says so), so this goes straight on top.

One fix and one addition, from the owner's first real supplier upload (HANDOFF §52):
- **A Wholesale Cabinets quotation PDF read 0 SKUs.** The reader only knew order PDFs. It now reads the quotation table and uses the price paid, not the struck-through list price.
- **SKUs are shown for review before they go into a new project** (SKU, qty, cost, and a check against the PDF's subtotal, with Leave out and Add these lines).

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, `FMStore.create({ live: true, journal, … })`, never delete uploads or signing history, ask the owner before touching existing data.

2.17.4 changes **no records and adds no stored fields**. The lines a PDF read are held on the draft only until the owner presses **Add these lines to the project**.

## Install
1. Back up (above), then copy the files in this zip over 2.17.3.
2. Check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c).
3. **Cache:** change the `?v=` on the two changed script tags so browsers load the new reader: `src/fm-phase2-supplierpdf.js?v=pdfparse2` and `preview/phase2-flows.js?v=2174`. Leave `phase2-pdf.js` and the others as they are.
4. Update the version in your page title to **2.17.4**.

## Changed files
`src/fm-phase2-supplierpdf.js` (1.1.0: quotation reader), `preview/phase2-flows.js` (review panel before adding), `tests/supplierpdf.test.js` (+4 tests), plus `MANIFEST.json`, `HANDOFF.md` (§52), `RELEASE-NOTES.md` and this note.

## Server work
None. The reader still runs in the browser (pdf.js from cdnjs; tesseract from jsdelivr only for picture PDFs). If your CSP is tightened later, those two hosts are still needed (HANDOFF §40).

Do not wire `src/fm-phase2-supplier-pdf.js` (the harvest copied from `/quote`) to New project or change orders: on a quotation it takes the list price as the cost and misses SKUs such as `3DB24-UMO` and `OCM-UMO`.

## Tests
Run every file in `tests/` with node. Expect **34 files, 350 tests, all passing**. Changed: `supplierpdf` 7 (was 3).

## Checks after installing
- [ ] Page title says **Project Builder 2.17.4**; existing jobs, prices and payments are unchanged.
- [ ] **New project** › Cabinets › **The supplier's SKUs** › Upload the supplier PDF: the owner's quotation PDF (Rod's office kitchen, sent separately) shows a **Read from …** panel with **7 lines · 9 items · $2,513.95** and "The lines add up to the PDF's subtotal ($2,513.95)". Unit costs: FPV4296-UMO $122.82, OCM-UMO $44.16, F342-UMO $22.08 (×2), 3DB24-UMO $533.61, 2DB24-UMO $532.23, B36-UMO $569.95, W2436-UMO $333.51 (×2).
- [ ] Nothing shows in the cabinets table until **Add these 7 lines to the project** is pressed; **Not these, start over** clears the panel.
- [ ] An older Wholesale Cabinets **order** PDF still reads (same lines as before) and also shows the review panel first.
- [ ] Don't save a new project from this test; use **Discard draft**.
- [ ] The release notes page shows 2.17.4 at the top.
