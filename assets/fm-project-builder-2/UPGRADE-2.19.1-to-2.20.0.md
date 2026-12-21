# Upgrade: Project Builder 2.19.1 → 2.20.0

**Date:** 2026-12-21. **Update package:** `fm-project-builder-update-2.19.1-to-2.20.0.zip` (changed files since 2.19.1). If 2.19.1 is not installed, use the FULL zip instead.

What changes (owner-approved Dec 21, `HANDOFF.md` §56):
- **Project drafts (item 31).** New project has **Save as draft**, and opens on a list of drafts (customer, project, who started it, last saved, how far) with **Continue**, **Delete** and **Start a blank project**. Everyone sees every draft; a draft stays until it's continued into a project or deleted. Drafts never count in any total.
- **Quick wins:** Shipping opens the type-in form for an unrecognised email (9); no "Sample data" on the live Dashboard (15); close-out packet says "What you received" in plain words (17); quote footers fill in the buyer's initials and date (18); the signing page gives hello@fremontmakers.com for questions or a paper copy (19); payment, change order, invoice and receipt wording matches what really happened (22); every margin says its basis (26); plainer words on Invoices and the Price book, and the menu numbers say what they count (27).

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, never delete uploads or signing history, ask the owner before touching existing data.

**One new piece of saved data: `state.projectDrafts`**, a top-level list next to `jobs`. The app saves the whole state through the storage adapter, so if your adapter stores the whole object nothing needs to change. **If the server stores named parts of the state, add `projectDrafts`**, or drafts will vanish on reload. Existing jobs read as before; nothing is migrated or rewritten.

**Optional config:** `FM_CONFIG.contactEmail` (defaults to hello@fremontmakers.com) is the address on the buyer's signing page.

## Install
1. Back up, then copy the files in this zip over 2.19.1.
2. Check each against `MANIFEST.json` (SHA-256). **`phase2.html` is not in this zip and is unchanged** (fingerprint 7951b8d6…d21c).
3. **Cache:** put a new `?v=` value (e.g. `?v=2200`) on these tags: `src/fm-phase2-store.js`, `src/fm-phase2-invoicing.js`, `src/fm-phase1-docs.js`, `src/fm-phase1-print.css`, `preview/phase2-app.js`, `preview/phase2-flows.js`, `preview/phase2-measure.js`, `preview/phase2-group3.js`, `preview/phase2-shipping.js`, `preview/phase2-sign.js`, `preview/phase2-invoicing.js`, `preview/phase2-pricebook.js`, `preview/phase2-estimate.js`, `preview/phase2-contract.js`. (`phase2-group3.js`, `phase2-measure.js` and the stylesheet may be loaded under another name on your page; bump whatever loads them.) A browser that keeps an old copy of `phase2-shipping.js` will show nothing when an unrecognised email is read, so this matters.
4. Update the version in your page title to **2.20.0**.

## Changed files
The fourteen files above, `tests/store.test.js`, plus `MANIFEST.json`, `HANDOFF.md` (§56), `RELEASE-NOTES.md` and this note.

## Server work
Only the save adapter check above (`projectDrafts`). Nothing new is loaded from outside.

## Tests
Run every file in `tests/` with node. Expect **34 files, 381 tests, all passing**. They passed under JavaScriptCore where this was built; please run them under Node and report the result.

## Server checks while you're in there (from the Dec 13 review; please report what you find)
These are server-side and not part of this code change:
- **Item 12, Update requests:** `/api/projectbuilder/requests` returns 404 on every page. Fix the route or tell me it should come out, then send a test "Need an update?" and confirm it reaches my inbox.
- **Item 13, Invoice email:** "Email it now" returned 502. Try it to a real address (mine). If it only fails for test@example.com, tell me and the message can say so.
- **Item 14, Signing certificate:** it shows "IP (recorded by the server)" as a placeholder. Can the server record each signer's IP address? If not, tell me and we'll stop promising it.
- **Item 15, `/preview/` folder:** the live tool runs from files under `/preview/`. Can the live files move out of `/preview/` (or the folder stop being served as a public preview)? 2.20.0 already hides "Sample data" on the live Dashboard when `FM_CONFIG.live` is set; please confirm it is set on the live page.

## Checks after installing
- [ ] Page title says **Project Builder 2.20.0**; existing jobs, contracts and invoices are unchanged.
- [ ] **Drafts:** start a new project for a test customer with a project name like "TEST … delete me". Press **Save as draft**: it says "Saved as a draft. Pick it up from New project." and the draft is listed with your name. **Reload the page** (and open it from a second browser or person): the draft is still there. This is the save adapter check.
- [ ] **Continue** it, go to the next step, open another page, come back to **New project**: still one draft, now further along. **Delete** asks first and then says "Draft deleted". Create a project from a draft: the draft leaves the list. Dashboard and Pipeline totals don't change for drafts.
- [ ] **Signing page** (on the test job): the buyer sees "Questions, or want a paper copy instead? Email Fremont Makers at hello@fremontmakers.com"; the countersign page doesn't. After signing, the quote pages' "Buyer initials / Date" lines are filled in.
- [ ] **Shipping tab** on the test job: paste any non-Wholesale-Cabinets text and press **Read it**: the reason shows and **Or type it in** opens.
- [ ] **Payments:** record a card payment with no reference: it reads "no last 4 / reference", never "no check number".
- [ ] Mark the test job **Test / Void** afterwards.
- [ ] The release notes page shows 2.20.0 at the top.
