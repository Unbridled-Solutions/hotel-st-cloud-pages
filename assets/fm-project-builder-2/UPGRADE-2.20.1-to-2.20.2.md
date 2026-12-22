# Upgrade: Project Builder 2.20.1 → 2.20.2

**Date:** 2026-12-22. **Update package:** `fm-project-builder-update-2.20.1-to-2.20.2.zip` (changed files since 2.20.1). If 2.20.1 is not installed, use the FULL zip instead.

What changes (owner-approved Dec 22, `HANDOFF.md` §58):
- **A discount can be a percent.** On the estimate's Extras and discounts step, and on a change order, a discount row now has **$ off / % off**. The percent comes off the cabinets at sell plus product extras (on a change order, the cabinets it adds), before assembly, G&A, freight and tax. It lowers the sales tax. The tool shows the dollars live and keeps them in step when the cabinets change.
- **Customer estimate** gets an "Extras and discounts" page that prints "Discount (10%) −$X". No cost, markup or margin on any customer page.
- Dollar discounts are unchanged. Approved or signed estimates stay locked.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9). 2.20.2 migrates nothing. A discount entered as a percent stores one extra field, `pct`, on that extras row (and on change order extras). It travels in the saved state like the other extras fields.

## Install
1. Back up the seven script files listed under Changed files.
2. Optional, to be sure: diff your live `preview/phase2-flows.js` against the 2.20.1 one we sent. They should be the same; 2.20.2's `phase2-flows.js` is built from that file, so your decimal-typing fix is kept. If your live file has changed since 2.20.1, stop and tell me.
3. Copy the files in this zip over 2.20.1, and check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c). **Leave your live `preview/phase2-app.js` as it is**; it isn't in this zip.
4. **Cache:** change the `?v=` to a new value (e.g. `?v=2202`) on these seven script tags: `src/fm-phase2-estimate.js`, `src/fm-phase1-docs.js`, `src/fm-phase2-changeorder.js`, `src/fm-phase2-closeout.js`, `preview/phase2-flows.js`, `preview/phase2-estimate.js`, `preview/phase2-contract.js`.
5. Update the version in your page title to **2.20.2**.

## Changed files
`src/fm-phase2-estimate.js`, `src/fm-phase1-docs.js`, `src/fm-phase2-changeorder.js`, `src/fm-phase2-closeout.js`, `preview/phase2-flows.js`, `preview/phase2-estimate.js`, `preview/phase2-contract.js`, `tests/discount.test.js` (new), plus `MANIFEST.json`, `HANDOFF.md` (§58), `RELEASE-NOTES.md` and this note.

## Server work
None. If the save adapter stores extras rows field by field rather than as part of the whole state, make sure it keeps the new `pct` field.

## Tests
Run every file in `tests/` with node. Expect **36 files, 415 tests, all passing**. They passed under JavaScriptCore where this was built; please tell me the Node result.

## Checks after installing
Use a test project only (name it "TEST … delete me"), never a real customer's quote.
- [ ] Page title says **Project Builder 2.20.2**.
- [ ] On the test quote, **Estimate → Extras and discounts → Add a discount**, pick **% off**, type 10: the line under it shows "10% off · −$…" and the total drops by that plus its tax.
- [ ] Type 150: it says "Enter a percent from 0 to 100." and doesn't save.
- [ ] **Customer estimate** shows an "Extras and discounts" page with "Discount (10%)" and no cost, markup or margin.
- [ ] An existing project with a dollar discount shows the same total as before the update.
- [ ] The release notes page shows 2.20.2 at the top.
- [ ] Delete the test project when done.
