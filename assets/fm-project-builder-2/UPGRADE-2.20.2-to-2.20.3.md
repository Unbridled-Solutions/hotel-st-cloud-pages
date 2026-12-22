# Upgrade: Project Builder 2.20.2 → 2.20.3

**Date:** 2026-12-22. **Update package:** `fm-project-builder-update-2.20.2-to-2.20.3.zip` (changed files since 2.20.2). If 2.20.2 is not installed, use the FULL zip instead.

What changes (owner-approved Dec 22, `HANDOFF.md` §59):
- **The discount prints on the quote page itself.** On live 2.20.2 a quote with a discount printed its Final Job Quote page with no discount and a "Contracted total" that left the discount out; the discount was only on the second "Extras and discounts" page. Now, on a quote for one home, extras and discounts print in the quote's own summary ("Discount (5% of product subtotal) −$245.98") and the page ends on the estimate total. The second page is no longer printed for these quotes.
- Quotes with several models or several homes are unchanged: they keep the separate "Extras and discounts" page.
- **No amount changes anywhere.** Totals, tax, invoices and the contract's money are worked out exactly as in 2.20.2. Only where the lines print changes.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9). 2.20.3 migrates nothing and stores nothing new.

## Install
1. Back up the two script files listed under Changed files.
2. Optional, to be sure: diff your live `preview/phase2-flows.js` against the 2.20.2 one we sent. They should be the same; 2.20.3's `phase2-flows.js` is built from that file, so your decimal-typing fix is kept. If your live file has changed since 2.20.2, stop and tell me.
3. Copy the files in this zip over 2.20.2, and check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c). **Leave your live `preview/phase2-app.js` as it is**; it isn't in this zip.
4. **Cache:** change the `?v=` to a new value (e.g. `?v=2203`) on these two script tags: `src/fm-phase1-quote.js`, `preview/phase2-flows.js`.
5. Update the version in your page title to **2.20.3**.

## Changed files
`src/fm-phase1-quote.js`, `preview/phase2-flows.js`, `tests/discount.test.js`, plus `MANIFEST.json`, `HANDOFF.md` (§59), `RELEASE-NOTES.md` and this note.

## Server work
None.

## Tests
Run every file in `tests/` with node. Expect **36 files, 417 tests, all passing**. They passed under JavaScriptCore where this was built; please tell me the Node result.

## Checks after installing
Use a test project only (name it "TEST … delete me"), never a real customer's quote.
- [ ] Page title says **Project Builder 2.20.3**.
- [ ] On a test quote with one home, **Estimate → Extras and discounts → Sale or discount → % off**, type 10. Open **Customer estimate**: there is one page; under **Product subtotal** it prints "Discount (10% of product subtotal)" with the dollars, and **Contracted total** matches the Estimate total at the top of the Estimate tab.
- [ ] No cost, markup or margin on that page.
- [ ] A quote with no extras or discounts prints exactly as before.
- [ ] The release notes page shows 2.20.3 at the top.
- [ ] Delete the test project when done.
