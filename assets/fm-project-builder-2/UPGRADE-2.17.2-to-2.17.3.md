# Upgrade: Project Builder 2.17.2 → 2.17.3

**Date:** 2026-12-05. **Update package:** `fm-project-builder-update-2.17.2-to-2.17.3.zip`. It holds the files changed since 2.17.2, including this note.

One addition, asked for by the owner Dec 5: **add a change order that was signed outside the tool** (HANDOFF §51). Plus one fix: a change order marked signed from an uploaded copy now keeps the date signed.

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, `FMStore.create({ live: true, journal, … })`, never delete uploads or signing history, ask the owner before anything would change existing records. Staging holds real entries (Willow Creek Change Order 2).

2.17.3 changes **no existing records**. New change orders added this way carry two new optional fields: `kind: 'outside'` and `outside: { method, signedOn, enteredBy, enteredOn }`.

## What's new
- Change orders tab: **Add a signed change order** (signed jobs only). The form takes what it's for, the signed total (with its sales tax), optional cost, the date signed, how it was signed, an optional new delivery date and the signed copy. It adds the change order with the next number and marks it signed on that date: contract total, its own invoice due that date, tax and cost on the job, delivery date. The signed copy is filed under Documents like any upload.
- `coSigned()` takes the date signed; the existing **Mark signed** upload passes the date from its form.

## Changed files
`src/fm-phase2-changeorder.js` (`signedElsewhere()`), `src/fm-phase2-reports.js`, `preview/phase2-sign.js`, `preview/phase2-flows.js`, `preview/phase2-app.js`, `tests/signed-elsewhere.test.js` (new), `HANDOFF.md` (§51), `RELEASE-NOTES.md`, `MANIFEST.json`, this note and `UPGRADE-2.16.0-to-2.17.3.md`. `phase2.html` is unchanged (fingerprint 7951b8d6…d21c).

## Server work
None. The signed copy is stored through the same file storage as every other upload.

## Tests
Run every file in `tests/` with node. Expect **34 files, 346 tests, all passing**. New: `signed-elsewhere` 7.

## Checks after installing (staging)
- [ ] Your page title says **Project Builder 2.17.3**.
- [ ] Existing jobs, change orders, invoices, payments and files are unchanged. Willow Creek still shows Change order 2 ($451.70) and Change order 1.
- [ ] A signed job › Change orders shows **Add a signed change order** beside **New change order**, and pressing **Add it as signed** with nothing filled in lists what's missing. Don't save one on a real job; the owner adds real ones.
- [ ] The release notes page shows the 2.17.3 entry at the top.
