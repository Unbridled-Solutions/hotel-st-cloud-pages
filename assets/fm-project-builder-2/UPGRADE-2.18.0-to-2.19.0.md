# Upgrade: Project Builder 2.18.0 → 2.19.0

**Date:** 2026-12-11. **Update package:** `fm-project-builder-update-2.18.0-to-2.19.0.zip` (changed files since 2.18.0). If 2.18.0 is not installed yet, use the FULL zip instead, or install 2.18.0 first.

What changes (owner's review, HANDOFF §54):
- Approving an estimate **locks** it (version number, banner, Unlock to edit).
- **Internal estimate** and **Customer estimate** buttons on the estimate.
- A single **Next up** line guides the next step (after approval: Build the contract); duplicate buttons removed; occasional actions under **More**.
- **Overview** has a **Documents and PDFs** card: shortcuts to the internal and customer estimate, contract packet and signed contract, elevations, each invoice and each change order.
- The five steps at the top and the tabs share **colors** (Design: Cabinets, Elevations; Estimate & contract: Estimate, Contract; Order & deliver: Change orders, Invoices, Shipping).
- **Overview** is a dashboard: estimate, contract, invoices (open and paid), change orders, the build.
- **No red box on the contract or the elevation pages.** The "Preliminary drawings: N of M quoted cabinets shown" and "Elevations to follow" boxes are removed. The agreement's wording about elevations is unchanged.
- **Sign outside the tool** no longer lists Dropbox Sign or DocuSign (choices: Emailed PDF, Paper). Records already saved with those methods still display and validate (`legacy` flag in `FMSign.OUTSIDE`).
- **Printing the agreement:** the signature block, law paragraph and footer no longer split across pages in the browser's print dialog (tighter print layout for the agreement sheet; `doc-sheet--agreement`).

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, never delete uploads or signing history, ask the owner before touching existing data. 2.19.0 only **adds optional fields** (`estimateApproval.version`, `estimateVersion`). Existing jobs read as before; nothing is rewritten on load.

## Install
1. Back up, then copy the files in this zip over 2.18.0.
2. Check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c). The new styles are added by `phase2-app.js` itself.
3. **Cache:** change the `?v=` on these script tags: `fm-phase2-estimate.js`, `fm-phase2-steps.js`, `phase2-app.js`, `phase2-estimate.js`, `phase2-elevations.js`, `fm-phase1-docs.js`, `fm-phase2-sign.js`, `phase2-sign.js` (e.g. `?v=2190`). Leave the others. Also bump the `?v=` on the `<link>` to `src/fm-phase1-print.css` in the page (the CSS changed; `phase2.html` itself is not replaced, just its link query string).
4. Update the version in your page title to **2.19.0**.

## Changed files
`src/fm-phase2-estimate.js`, `src/fm-phase2-steps.js`, `preview/phase2-app.js`, `preview/phase2-estimate.js`, `preview/phase2-elevations.js`, `src/fm-phase1-docs.js`, `src/fm-phase1-print.css`, `src/fm-phase2-sign.js`, `preview/phase2-sign.js`, `tests/docs.test.js`, `tests/steps.test.js`, `tests/estimate.test.js`, plus `MANIFEST.json`, `HANDOFF.md` (§54), `RELEASE-NOTES.md` and this note.

## Server work
None. Nothing new is loaded from outside.

## Tests
Run every file in `tests/` with node. Expect **34 files, 358 tests, all passing**. (They could not be run where this package was built; please report the result.)

## Checks after installing
- [ ] Page title says **Project Builder 2.19.0**; existing jobs, estimates, contracts and invoices are unchanged.
- [ ] A project with an estimate: **Internal estimate** and **Customer estimate** buttons at the top. Internal shows markup and margin; Customer shows none.
- [ ] **Approve** the estimate: a 🔒 banner "Estimate v1 approved and locked" appears, fields are read-only, and "Next up" says **Build the contract**.
- [ ] **Unlock to edit** asks to confirm; after editing and approving again it says v2.
- [ ] An already-approved older job shows as v1 and locked.
- [ ] The step bar and tab ribbon match colors: Cabinets/Elevations amber, Estimate/Contract green, Change orders/Invoices/Shipping blue; the open tab's step is underlined in the bar.
- [ ] Overview › **Documents and PDFs**: each button opens its document (Internal estimate, Customer estimate, Contract packet, Elevations, an invoice, a change order) and Close returns to the Overview.
- [ ] **Overview** shows tiles: Estimate, Contract, Invoices (open and paid links, none on a quote-stage project), Change orders, The build; the cost summary is still there.
- [ ] The project header shows only the Next-up button plus **More**; no duplicate "Send the contract" or "Print" buttons.
- [ ] Send a contract packet with drawings incomplete (or Elevations set to To follow): **no red box** above the signature lines or on the elevation pages.
- [ ] Contract › Sign outside the tool: only **Emailed PDF** and **Paper, in person** are offered (no Dropbox Sign, no DocuSign), both when sending and in "How it was signed" on upload.
- [ ] Contract packet › Print: open the browser's print dialog (letter, margins None, scale 100%). The Customer Sales Agreement is **one page**: both signature lines, printed names, dates and the footer are on it.
- [ ] The release notes page shows 2.19.0 at the top.
