# Upgrade: Project Builder 2.20.0 → 2.20.1

**Date:** 2026-12-21. **Update package:** `fm-project-builder-update-2.20.0-to-2.20.1.zip` (changed files since 2.20.0). If 2.20.0 is not installed, use the FULL zip instead.

What changes (owner-approved Dec 21, `HANDOFF.md` §57):
- **The Project drafts list looks like every other list.** On live 2.20.0 it looked squished: the table was missing the app's standard table style (`fmp1-table`), so it had no cell padding, centred headings and only part of the card's width. Your install was fine; this was in our code.
- **Invoices & payments → "Every invoice, issued to paid"** had the same problem and gets the same fix.
- **Your decimal-typing fix in `phase2-flows.js` is now in our code.** The live `phase2-flows.js` had your change (percent boxes keep "8." while typing; `num()` applied when pricing and creating). 2.20.1's `phase2-flows.js` is built **from your live file** plus the table fix, so installing it keeps your change. You don't need to re-apply it.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9). 2.20.1 changes no saved data and adds nothing new to the state.

## Install
1. Back up `preview/phase2-flows.js` and `preview/phase2-invoicing.js`.
2. Optional, to be sure: diff your live `preview/phase2-flows.js` against the one in this zip. The only difference should be line 151, `<div class="fmp1-card"><table class="p2-table">` → `<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table p2-drafts">`. If you see more, you have a live edit we don't know about: stop and tell me.
3. Copy the files in this zip over 2.20.0, and check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c). **Leave your live `preview/phase2-app.js` as it is**; it isn't in this zip.
4. **Cache:** change `?v=2200` to a new value (e.g. `?v=2201`) on the `preview/phase2-flows.js` and `preview/phase2-invoicing.js` tags.
5. Update the version in your page title to **2.20.1**.

## Changed files
`preview/phase2-flows.js`, `preview/phase2-invoicing.js`, `tests/tables.test.js` (new), plus `MANIFEST.json`, `HANDOFF.md` (§57), `RELEASE-NOTES.md` and this note.

## Server work
None.

## Tests
Run every file in `tests/` with node. Expect **35 files, 402 tests, all passing**. They passed under JavaScriptCore where this was built; please tell me the Node result.

## Checks after installing
- [ ] Page title says **Project Builder 2.20.1**.
- [ ] **New project** (with at least one draft listed): the drafts table fills its card, with small uppercase headings (CUSTOMER, PROJECT, STARTED BY, LAST SAVED, HOW FAR), lines between rows, and **Continue** / **Delete** at the right, like the All projects list. Just look; don't continue or delete a real draft.
- [ ] **Invoices & payments → Every invoice, issued to paid → All:** the same look.
- [ ] On a test project in New project, type `8.7` in a markup box: it stays 8.7.
- [ ] The release notes page shows 2.20.1 at the top.
