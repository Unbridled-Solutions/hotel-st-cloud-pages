# Upgrade: Project Builder 2.17.1 → 2.17.2

**Date:** 2026-12-04. **Update package:** `fm-project-builder-update-2.17.1-to-2.17.2.zip`. It holds the files changed since 2.17.1, including this note.

One fix: **recording a payment dated after Nov 5 said "The date can't be in the future."** The owner hit it on staging recording Willow Creek's Dec 1 check (#1115, Invoice 2).

## Read first (owner): updates never overwrite data
Same rule as every update (HANDOFF §0 rule 9): back up first, never reset/reseed/re-import over live data, `FMStore.create({ live: true, journal, … })`, never delete uploads or signing history, ask the owner before anything would change existing records.

2.17.2 changes **no records**. The only stored value it touches is the store's `today` clock field (see below), which only ever moves forward to the real date.

## The cause (HANDOFF §50)
- The store keeps `state.today`. It is set once, when the store is first seeded, and saved with the data.
- Staging's saved state (`ns=fm-phase1`, `fm-phase1-state`) still has **`today: "2026-11-05"`**, the import date. `live-boot.js` sets a fresh `FM_SAMPLE.today` every load, but that only reaches a **new** seed; a saved state is loaded as it is.
- `recordPayment()` compared the payment date to `state.today`, so every payment dated after Nov 5 was refused. Everything else (Today list, overdue, due dates) already used the app's fresh `TODAY`, which is why the dashboard shows the right date.

## The fix
1. `src/fm-phase2-store.js`: the store gains `today()` and `setToday('YYYY-MM-DD')`. `setToday` only moves the date forward and rejects anything not `YYYY-MM-DD`. The payment error now says which date it thinks is today.
2. `preview/phase2-app.js`: right after the store is created, `if (store.setToday) store.setToday(TODAY);`

**Hermes: your staging `phase2-app.js` has its own create line** (`ST.create({ live: LIVE, seed: SEED, storage: (window.FM_CONFIG && window.FM_CONFIG.storage) || … })`). Keep your line, and put the `setToday` line directly after it. That's the whole server-side change. If staging is still on 2.16.0, the same two edits apply there: add the `today`/`setToday` methods to the store's returned object and the one line after your create line.

## Changed files
`src/fm-phase2-store.js`, `preview/phase2-app.js`, `tests/store.test.js` (+1 test: Willow Creek's Dec 1 check on data saved with `today` Nov 5), `HANDOFF.md` (§50), `RELEASE-NOTES.md`, `MANIFEST.json`, and this note. `phase2.html` is unchanged (fingerprint 7951b8d6…d21c).

## Server work
None beyond keeping the `setToday` line after your own create line. `live-boot.js` already gives `FM_SAMPLE.today` as today's date in Denver; keep that.

## Tests
Run every file in `tests/` with node. Expect **33 files, 339 tests, all passing**. Changed count: `store` 20.

## Checks after installing (staging)
- [ ] Existing jobs, payments, invoices, files and Job P&L numbers are unchanged.
- [ ] Willow Creek (FM-2609-276) › Invoices › Invoice 2 › **Record payment**: amount 36,783.01, received 2026-12-01, check 1115 saves with no error. (Let the owner enter the real one, or enter it with her OK; don't enter test payments on live jobs.)
- [ ] A date after today is still refused, and the message names today's date.
- [ ] The release notes page shows the 2.17.2 entry at the top.
