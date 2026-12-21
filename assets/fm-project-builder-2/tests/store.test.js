/*
 * Phase 2 store tests, on the real sample jobs. Run with:   node tests/store.test.js
 */
var isNode = typeof require === 'function' && typeof module === 'object';
var FM = isNode ? require('../src/fm-phase1-ledger.js') : globalThis.FMPhase1;
var ST = isNode ? require('../src/fm-phase2-store.js') : globalThis.FMStore;
var BK = isNode ? require('../src/fm-phase2-books.js') : globalThis.FMBooks;
var SAMPLE = isNode ? require('../preview/sample-data.js') : globalThis.FM_SAMPLE;
var W = isNode ? require('../preview/willow-creek-full-order.js') : globalThis.FM_WILLOW_ORDER;
var B = isNode ? require('../preview/braddy-penrose-order.js') : globalThis.FM_BRADDY_ORDER;

var results = [], failed = 0;
function test(name, fn) {
  try { fn(); results.push('  ok   ' + name); }
  catch (e) { failed++; results.push('  FAIL ' + name + '\n         ' + e.message); }
}
function eq(a, b, msg) {
  var sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa !== sb) throw new Error((msg ? msg + ': ' : '') + 'expected ' + sb + ', got ' + sa);
}
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }

var SEED = ST.seed({ sample: SAMPLE, willow: W, braddy: B });
/* Penrose invoice 3 as it stood on Oct 27, still open (paid Nov 4), for the payment tests. */
var SAMPLE27 = JSON.parse(JSON.stringify(SAMPLE)); SAMPLE27.today = '2026-10-27';
SAMPLE27.legacyProjects.forEach(function (p) { (p.invoices || []).forEach(function (i) { if (i.paidDate && i.paidDate > '2026-10-27') { i.status = 'Due'; delete i.paidDate; delete i.check; } }); });
var SEED27 = ST.seed({ sample: SAMPLE27, willow: W, braddy: B });
function fresh() { return ST.create({ seed: SEED }); }

test('seed: the Willow Creek change order is attached, not a separate project', function () {
  var s = fresh();
  eq(s.jobs().map(function (j) { return j.jobCode; }), ['FM-2609-276', 'FM-2609-314', 'FM-2609-991']);
  eq(FM.contractSummary(s.job('FM-2609-276')).currentCents, 8088805);
});

test('seed: tax and supplier cost for the books come from the signed quotes', function () {
  var s = fresh(), w = s.job('FM-2609-276'), p = s.job('FM-2609-314');
  eq([w.taxCents, w.costCents], [502418 + 62080, 5042754 + 538873]);   // 10 houses (tax $5,024.18, cost $50,427.54) + change order 1 (tax $620.80, cost $5,388.73 from its line costs)
  eq([p.taxCents, p.costCents, p.absorbedCents], [62079, 576696, 6291]);   // $1,652.70 paid − $1,589.79 refunded
  eq(p.changeOrders.map(function (c) { return [c.number, c.kind, c.amountCents]; }), [[1, 'courtesy', 0]]);
  eq(p.documents.length, 3); eq(p.documents[2].changeOrder, 1);   // + change order 1 PDF (Nov 6) eq(w.documents.length, 3);
  eq([w.contractedOn, p.contractedOn, s.job('FM-2609-991').contractedOn], ['2026-10-01', '2026-09-16', null]);
});

test('books on the real jobs: P&L this year', function () {
  var pl = BK.profitAndLoss(fresh().books(), '2026-01-01', SEED.today);
  eq(pl.jobs.map(function (j) { return [j.jobCode, j.revenueCents, j.grossProfitCents]; }),
     [['FM-2609-276', 7524307, 2574754], ['FM-2609-314', 1035232, 481080]]);   // cost is the quoted cost less the manufacturer's discount (owner, Nov 4); Willow Creek includes change order 1
  eq(pl.jobs.map(function (j) { return [j.quotedCostCents, j.mfrDiscountCents, j.costCents]; }), [[5581627, 632074, 4949553], [576696, 28835, 547861]]);
});

test('books on the real jobs: reconcile finds Penrose invoice 1 has no check number', function () {
  var r = BK.reconcile(fresh().books());
  eq(r.rows.map(function (x) { return [x.jobCode, x.issues.map(function (i) { return i.kind; })]; }), [['FM-2609-276', []], ['FM-2609-314', ['reference']]]);
});

test('record a payment: checks the amount, date, method and check number, then logs it', function () {
  var s = ST.create({ seed: SEED27 }), inv = s.job('FM-2609-314').invoices[2];
  var bad = s.recordPayment('FM-2609-314', inv.id, { amountCents: 999999, date: '2026-11-30', method: 'check', reference: '' }, 'Linds');
  eq(bad.errors, ['That\'s more than the $2,243.74 still owed on this invoice.', 'The date can\'t be in the future (today is 2026-10-27).', 'Enter the check number.']);
  var good = s.recordPayment('FM-2609-314', inv.id, { amountCents: 224374, date: '2026-10-27', method: 'check', reference: '3012' }, 'Linds', '2026-10-27T15:00:00Z');
  ok(good.ok);
  eq(FM.invoicePaidCents(s.job('FM-2609-314').invoices[2]), 224374);
  eq(s.log('FM-2609-314')[0].text, 'Payment of $2,243.74 recorded on Invoice 3 · 20% (Check 3012).');
  eq(BK.depositsDue(s.books(), SEED.today).groups.reduce(function (t, g) { return t.concat(g.items.map(function (x) { return x.jobCode; })); }, []).indexOf('FM-2609-314'), -1);
});

test('jobs are added once; updates are logged with who did it; the seed is never changed', function () {
  var s = fresh();
  ok(s.addJob({ jobCode: 'FM-2610-700', customer: 'Test', invoices: [], changeOrders: [] }, 'Linds').ok);
  eq(s.addJob({ jobCode: 'FM-2610-700' }, 'Linds').error, 'Job FM-2610-700 already exists.');
  s.update('FM-2609-276', function (j) { j.deliveryDate = '2026-11-24'; return j; }, 'Delivery moved to Nov 24 (estimate).', 'Sam');
  eq([s.job('FM-2609-276').deliveryDate, s.log()[0].by], ['2026-11-24', 'Sam']);
  eq(SEED.jobs.length, 3); eq(SEED.jobs[0].deliveryDate, '2026-11-20');
});

test('P&L breaks out every charge; the parts add up to the contract, and gross profit is unchanged', function () {
  var pl = BK.profitAndLoss(fresh().books(), '2026-01-01', SEED.today), w = pl.jobs[0], p = pl.jobs[1];
  eq([w.cabinetsCents, w.discountCents, w.laborCents, w.gaCents, w.otherCents, w.taxCents], [7777631, -632074, 231212, 147535, 3, 564498]);
  eq(w.cabinetsCents + w.discountCents + w.laborCents + w.gaCents + w.otherCents + w.taxCents, w.contractCents, 'Willow Creek adds up to $80,888.05');
  eq(w.parts.map(function (x) { return x.label; }), ['San Luis × 2', 'Mesa Ridge × 2', 'Sangre Vista × 2', 'Pinyon Crest × 2', 'Cimarron Peak × 2', 'Change order 1']);
  eq(w.parts[5].laborCents, 10250, 'the change order brings its own 5 h of assembly');
  eq(p.parts.map(function (x) { return [x.label, x.totalCents]; }), [['Penrose', 878505], ['Agreed bid price above the itemized quote (grandfathered)', 218806]]);
  eq([p.laborCents, p.taxCents, p.otherCents, p.grossProfitCents], [64000, 62079, 218806, 481080]);
  eq(pl.totals.laborCents, 231212 + 64000);
  eq([pl.totals.agreedCents, pl.totals.roundingCents, pl.totals.unbrokenCents], [218806, 3, 0], 'Other = Penrose agreed price + 3¢ old-tool rounding; nothing unexplained');
  var R = isNode ? require('../src/fm-phase2-reports.js') : globalThis.FMReports, row = R.jobs(fresh().jobs()).rows.filter(function (r) { return r.jobCode === 'FM-2609-276'; })[0];
  eq([row.cabinetsCents, row.laborCents, row.gaCents, row.taxCents, row.quotedCostCents, row.mfrDiscountCents, row.costCents, row.grossProfitCents], [7777631, 231212, 147535, 564498, 5581627, 632074, 4949553, 2574754], 'the finance CSV carries the same breakdown and net cost');
  eq(pl.totals.cabinetsCents + pl.totals.discountCents + pl.totals.laborCents + pl.totals.gaCents + pl.totals.otherCents + pl.totals.taxCents, pl.totals.contractCents);
});

test('data saved before the breakdown picks it up from the seed on load (and the change order\'s tax and cost)', function () {
  var old = JSON.parse(JSON.stringify(SEED));
  old.jobs.forEach(function (j) { delete j.charges; (j.changeOrders || []).forEach(function (c) { delete c.priced; delete c.pricing; c.taxCents = 0; c.costCents = 0; }); });
  var p0 = old.jobs[1]; p0.changeOrders[0].supplierCreditCents = 0; p0.changeOrders[0].absorbedCents = 165270; p0.absorbedCents = 165270;   // saved before the refund was known
  var w0 = old.jobs[0]; w0.taxCents -= 62080; w0.costCents -= 538873; w0.documents = w0.documents.slice(0, 1);
  var s = ST.create({ seed: SEED, storage: { load: function () { return old; }, save: function () {} } }), w = s.job('FM-2609-276');
  eq([w.charges.parts.length, w.taxCents, w.costCents, w.documents.length, w.changeOrders[0].priced.lines.length], [5, 564498, 5581627, 3, 14]);
  eq([s.job('FM-2609-314').absorbedCents, s.job('FM-2609-314').changeOrders[0].supplierCreditCents], [6291, 158979], 'the Penrose refund reaches saved data too');
  var pl = BK.profitAndLoss(s.books(), '2026-01-01', SEED.today);
  eq(pl.jobs.map(function (j) { return j.grossProfitCents; }), [2574754, 481080], 'same gross profit as fresh data');
});

test('Willow Creek change order 1 comes in with its lines and its own pricing (5% discount, 5 h assembly)', function () {
  var w = fresh().job('FM-2609-276'), co = w.changeOrders[0], sm = co.priced.summary;
  eq([co.kind, co.amountCents, co.priced.lines.length, co.pricing.discountPctOfCost, co.pricing.labor[0].hours], ['charge', 874071, 14, 5, 5]);
  eq(sm.cabinetsCents + sm.discountCents + sm.laborCents + sm.gaCents + sm.taxCents, 874070, 'printed parts add to $8,740.70; the PDF shows $8,740.71 (old-tool rounding)');
  eq(co.priced.lines.reduce(function (t, l) { return t + l.totalCents; }, 0), 812764, 'line totals $8,127.64 vs Cabinets $8,127.63');
  eq(Math.round(538880 * 5 / 100), 26944, 'cost $5,388.80 × 5% = the printed discount');
  eq(w.documents.filter(function (d) { return d.changeOrder === 1; }).map(function (d) { return d.pages; }), [2, 1]);
});

test('Test / Void: Full access only, needs a reason, leaves every total, Restore puts it back', function () {
  var s = fresh(), full = { name: 'Linds', access: 'full' }, coord = { name: 'Sam', access: 'coordinator' };
  var before = BK.dashboard(s.books(), SEED.today);
  eq(s.markTestVoid('FM-2609-314', 'test project', coord).error, 'Only someone with Full access can mark a project Test / Void.');
  ok(/Say why/.test(s.markTestVoid('FM-2609-314', '  ', full).error));
  ok(s.markTestVoid('FM-2609-314', 'test project', full, '2026-10-30T10:00:00Z').ok);
  eq(s.jobs().map(function (j) { return j.jobCode; }), ['FM-2609-276', 'FM-2609-991'], 'left out of the list');
  eq(s.jobs({ all: true }).length, 3, 'still there with { all: true }');
  eq(s.books().length, 2);
  eq(s.job('FM-2609-314').stage, SEED.jobs[1].stage, 'stage kept');
  ok(/no longer count/.test(s.log()[0].text), 'payments noted in the log');
  eq(BK.dashboard(s.jobs({ all: true }).map(ST.toBooks), SEED.today), BK.dashboard(s.books(), SEED.today), 'books ignore it even if passed in');
  ok(JSON.stringify(BK.dashboard(s.books(), SEED.today)) !== JSON.stringify(before), 'totals changed');
  eq(s.restore('FM-2609-314', coord).error, 'Only someone with Full access can restore a project.');
  ok(s.restore('FM-2609-314', full).ok);
  eq(BK.dashboard(s.books(), SEED.today), before, 'restored totals match');
});


test('Nov 5: payments made in the existing tool, and the real change order cost, reach data saved earlier', function () {
  eq(FM.invoicePaidCents(fresh().job('FM-2609-314').invoices[2]), 224374, 'Penrose invoice 3, check 2980, Nov 4');
  var co = fresh().job('FM-2609-276').invoices.filter(function (i) { return i.role === 'change_order'; })[0];
  eq([FM.invoicePaidCents(co), co.payments[0].reference, co.payments[0].date], [874071, '5568', '2026-10-28']);
  var old = JSON.parse(JSON.stringify(SEED27)), w0 = old.jobs[0];
  w0.changeOrders[0].costCents = 538880; w0.changeOrders[0].costIsEstimate = true; w0.costCents += 7; w0.costNote = 'worked back';
  var s = ST.create({ seed: SEED, storage: { load: function () { return old; }, save: function () {} } }), w = s.job('FM-2609-276');
  eq([w.changeOrders[0].costCents, w.changeOrders[0].costIsEstimate, w.costCents, w.costNote], [538873, false, 5581627, null]);
  eq(FM.invoicePaidCents(s.job('FM-2609-314').invoices[2]), 224374, 'the Nov 4 payment fills in');
  var s2 = ST.create({ seed: SEED, storage: { load: function () { var o = JSON.parse(JSON.stringify(SEED27)); o.jobs[1].invoices[2].payments = [{ amountCents: 100000, date: '2026-11-01', method: 'cash', reference: '' }]; return o; }, save: function () {} } });
  eq(s2.job('FM-2609-314').invoices[2].payments.length, 1, 'a payment already recorded in the new tool is never overwritten');
});

test('a live store is never overwritten: no seed corrections on load, and reset is refused', function () {
  var saved = { jobs: [{ jobCode: 'FM-1', invoices: [{ id: 'i1', amountCents: 100, payments: [] }], changeOrders: [], documents: [] }], log: [], seq: 0 };
  var seedX = { jobs: [{ jobCode: 'FM-1', invoices: [{ id: 'i1', amountCents: 100, payments: [{ amountCents: 100 }] }], changeOrders: [], documents: [{ file: 'x.pdf' }] }], company: { months: [] }, log: [], seq: 0 };
  var copy = JSON.stringify(saved);
  var st = ST.create({ live: true, seed: seedX, storage: { load: function () { return JSON.parse(copy); }, save: function () {} } });
  var j = st.job('FM-1');
  eq([j.invoices[0].payments.length, j.documents.length], [0, 0]);
  eq(st.reset().ok, false);
  eq(st.job('FM-1').invoices[0].id, 'i1');
});

test('a live store loads data saved before 2.14.0 as it is: job costs, reviews and tax rates stay absent until someone adds them; books fall back to the quoted cost', function () {
  var saved = { jobs: [{ jobCode: 'FM-1', customer: 'A', stage: 'delivered', originalContractCents: 1000, taxCents: 0, costCents: 500, history: [], invoices: [{ id: 'i1', amountCents: 1000, payments: [] }], changeOrders: [], documents: [], pricing: { taxPct: 7.9 } }], log: [], seq: 0 };
  var copy = JSON.stringify(saved), wrote = null;
  var st = ST.create({ live: true, seed: SEED, storage: { load: function () { return JSON.parse(copy); }, save: function (d) { wrote = d; } } });
  var j = st.job('FM-1');
  eq([j.jobCosts, j.review, j.referrals, j.taxRate, j.pricing.taxPct, wrote], [undefined, undefined, undefined, undefined, 7.9, null]);
  eq(ST.toBooks(j).actualCostCents, null);
  var me = { name: 'Linds', access: 'full' };
  eq(st.saveSetting('reviewLink', 'g.page/x', me).ok, false);
  eq(st.saveSetting('reviewLink', 'https://g.page/r/x/review', me).ok, true);
  eq(st.saveSetting('reviewLink', 'https://x', { name: 'T', access: 'standard' }).ok, false);
  eq(JSON.stringify(st.job('FM-1')) === JSON.stringify(j), true, 'a setting never touches a job');
});

test('email templates (2.15.0) are a company setting: Full access only, blank ones dropped, logged, and no job changes', function () {
  var st = fresh(), before = JSON.stringify(st.jobs({ all: true })), me = { name: 'Linds', access: 'full' };
  eq(st.saveSetting('emailTemplates', { invoice: { subject: 'Hi', body: 'x' } }, { name: 'T', access: 'standard' }).ok, false);
  eq(st.saveSetting('emailTemplates', 'nope', me).ok, false);
  eq(st.saveSetting('emailTemplates', { invoice: { subject: 'Invoice {invoiceNumbers}', body: '' }, 'thank-you': { subject: ' ', body: '' } }, me).ok, true);
  eq(st.settings().emailTemplates, { invoice: { subject: 'Invoice {invoiceNumbers}', body: '' } });
  ok(st.log().some(function (e) { return /Email templates changed by Linds \(reworded: invoice\)/.test(e.text); }));
  eq(st.saveSetting('emailTemplates', {}, me).ok, true); eq(st.settings().emailTemplates, {});
  eq(JSON.stringify(st.jobs({ all: true })), before, 'templates never touch a job');
});

test('cabinet colors (2.16.0) are a company setting: Full access, a valid list only, logged, and no job changes', function () {
  var st = fresh(), before = JSON.stringify(st.jobs({ all: true })), me = { name: 'Linds', access: 'full' };
  eq(st.saveSetting('cabinetColors', ['scandi-sage-green'], { name: 'T', access: 'standard' }).ok, false);
  eq(st.saveSetting('cabinetColors', [{ key: 'x', name: 'X', hex: 'red' }], me).ok, false);
  eq(st.saveSetting('cabinetColors', ['scandi-sage-green', { key: 'c-bronze', name: 'Bronze', hex: '#54504a' }], me).ok, true);
  eq(st.settings().cabinetColors.length, 2); ok(st.log().some(function (e) { return /Cabinet colors changed by Linds \(0 → 2/.test(e.text); }));
  eq(JSON.stringify(st.jobs({ all: true })), before);
});

test('a missing check number can be added to a payment, once; an existing one is never overwritten', function () {
  var st = fresh(), j = st.job('FM-2609-314'), inv = j.invoices[0];
  eq(String(inv.payments[0].reference || ''), '');
  eq(st.setPaymentReference('FM-2609-314', inv.id, 0, '', 'Linds').ok, false);
  eq(st.setPaymentReference('FM-2609-314', inv.id, 0, ' 2911 ', 'Linds').ok, true);
  eq(st.job('FM-2609-314').invoices[0].payments[0].reference, '2911');
  eq(st.setPaymentReference('FM-2609-314', inv.id, 0, '9999', 'Linds').ok, false);
  ok(/Check number 2911 added/.test(st.log('FM-2609-314')[0].text));
});

test('nothing entered gets lost: a pending server save is journaled in the browser; a failure is reported; the journal comes back on load', function () {
  var resolveSave, journal = null;
  var storage = { load: function () { return null; }, save: function () { return { then: function (ok, bad) { resolveSave = { ok: ok, bad: bad }; } }; } };
  var jr = { read: function () { return journal; }, write: function (x) { journal = JSON.parse(JSON.stringify(x)); }, clear: function () { journal = null; } };
  var st = ST.create({ seed: SEED, storage: storage, journal: jr });
  st.update('FM-2609-314', function (x) { x.projectName = 'Penrose (edited)'; return x; }, 'edit', 'Linds');
  eq([st.status().pending, !!journal, journal.changes], [1, true, 1]);
  resolveSave.bad(new Error('offline'));
  eq([st.status().pending, st.status().failed], [0, 'offline']);
  var again = ST.create({ seed: SEED, storage: { load: function () { return null; }, save: function () {} }, journal: jr });
  eq([again.job('FM-2609-314').projectName, again.status().restored], ['Penrose (edited)', 1]);
  st.update('FM-2609-314', function (x) { return x; }, null, 'Linds'); resolveSave.ok();
  eq([st.status().pending, journal], [0, null]);
});


test('2.19.1 (FIX-PLAN item 1): jobs imported from the old tool carry legacy, so their unnumbered invoices still count as owed', function () {
  var b = fresh().books(), w = b.filter(function (x) { return x.jobCode === 'FM-2609-276'; })[0];
  eq([w.legacy, w.invoices.some(function (i) { return i.number; })], [true, false]);
  eq(BK.depositsDue(b, '2026-10-27').groups.reduce(function (t, g) { return t.concat(g.items.map(function (x) { return x.jobCode; })); }, []).indexOf('FM-2609-276') >= 0, true);
});

console.log('store.test.js\n' + results.join('\n'));

test('saved data picks up documents added later (Braddy change order 1 PDF) and keeps uploads', function () {
  var seedS = ST.seed({ sample: SAMPLE, willow: W, braddy: B }), saved = JSON.parse(JSON.stringify(seedS));
  var p = saved.jobs.filter(function (j) { return j.jobCode === 'FM-2609-314'; })[0];
  p.documents = p.documents.filter(function (d) { return d.kind !== 'change_order'; }).concat([{ id: 'FM-2609-314-doc9', kind: 'supporting', category: 'photo', title: 'Site', file: 'site.jpg', bytes: 1, uploadedBy: 'Linds' }]);
  ST.upgrade(saved, seedS);
  eq(p.documents.map(function (d) { return d.kind; }), ['contract', 'supplier-order', 'supporting', 'change_order']);
});


test('Braddy CO 1: VSB30 3 → 2 (owner, Nov 6) reaches saved data, and the answered check note goes', function () {
  var seedS = ST.seed({ sample: SAMPLE, willow: W, braddy: B }), saved = JSON.parse(JSON.stringify(seedS));
  var p = saved.jobs.filter(function (j) { return j.jobCode === 'FM-2609-314'; })[0], co = p.changeOrders[0];
  eq(co.removed.map(function (r) { return r.sku + ' ' + (r.from != null ? r.from + '→' + r.to : r.qty + '→0'); }), ['DC324-VDH 2→0', 'VDC12-VDH 1→0', 'VSB30-VDH 3→2']);
  co.removed = co.removed.slice(0, 2); p.documents[2].flag = 'old note';
  ST.upgrade(saved, seedS);
  eq([co.removed.length, co.removed[2].to, p.documents[2].flag, /Owner, Nov 6/.test(p.documents[2].note)], [3, 2, undefined, true]);
  eq(co.absorbedCents, 6291, 'the refund already covers it; absorbed unchanged');
});

test('payment received after the import date: saved data keeps its old today, setToday moves it forward (staging Dec 4)', function () {
  var saved = JSON.parse(JSON.stringify(SEED)); saved.today = '2026-11-05';   // as staging saved it
  var s = ST.create({ seed: SEED, storage: { load: function () { return saved; }, save: function () {} }, live: true });
  var inv = s.job('FM-2609-276').invoices.filter(function (i) { return i.amountCents === 3678301; })[0];
  ok(inv, 'Willow Creek invoice 2 ($36,783.01)');
  var before = s.recordPayment('FM-2609-276', inv.id, { amountCents: 3678301, date: '2026-12-01', method: 'check', reference: '1115' }, 'Linds');
  eq(before.errors, ['The date can\'t be in the future (today is 2026-11-05).'], 'the bug, without setToday');
  eq(s.setToday('2026-12-04').today, '2026-12-04');
  eq(s.setToday('2026-11-01').today, '2026-12-04', 'never moves back');
  eq(s.setToday('12/4/2026').ok, false);
  var r = s.recordPayment('FM-2609-276', inv.id, { amountCents: 3678301, date: '2026-12-01', method: 'check', reference: '1115' }, 'Linds', '2026-12-04T17:00:00Z');
  ok(r.ok, JSON.stringify(r.errors));
  eq(FM.invoicePaidCents(s.job('FM-2609-276').invoices.filter(function (i) { return i.id === inv.id; })[0]), 3678301);
  eq(s.recordPayment('FM-2609-276', s.job('FM-2609-276').invoices[0].id, { amountCents: 1, date: '2026-12-05', method: 'check', reference: 'x' }, 'Linds').ok, false, 'tomorrow still refused');
});

/* Project drafts (2.20.0, HANDOFF §56) */
function npDraft(over) { return Object.assign({ step: 2, customer: '__new', newCustomer: 'TEST Draft Homes', project: 'TEST kitchen delete me', models: [{ id: 'm1', qty: 3, lines: [{ sku: 'B24' }, { sku: 'W3030' }] }], errors: ['x'] }, over || {}); }
test('a project draft is shared, labeled with who started it, and keeps that label when someone else saves it', function () {
  var s = fresh(), jobsBefore = s.jobs().length, r = s.saveProjectDraft(npDraft(), 'Kelsey', '2026-12-21T10:00:00Z');
  ok(r.ok && r.created, r.error); ok(/^PD-/.test(r.draft.draftId), r.draft.draftId); eq(r.draft.errors, undefined, 'errors are not kept');
  var r2 = s.saveProjectDraft(Object.assign({}, r.draft, { step: 3 }), 'Lindsay', '2026-12-21T11:00:00Z');
  ok(r2.ok && !r2.created); eq(s.projectDrafts().length, 1);
  var sum = ST.draftSummary(s.projectDraft(r.draft.draftId));
  eq([sum.customer, sum.project, sum.startedBy, sum.startedAt, sum.updatedBy, sum.progress], ['TEST Draft Homes', 'TEST kitchen delete me', 'Kelsey', '2026-12-21T10:00:00Z', 'Lindsay', 'Step 4 of 5 · Price · 2 cabinet lines · 3 homes']);
  eq(s.jobs().length, jobsBefore, 'a draft is never a job'); eq(s.jobs({ all: true }).length, jobsBefore + 0, 'not even with all');
  ok(s.log().some(function (l) { return /Project draft started by Kelsey: TEST Draft Homes · TEST kitchen delete me/.test(l.text); }), 'logged once when started');
});
test('an empty form is not a draft; drafts list newest first; delete and continue-to-project remove it and log why', function () {
  var s = fresh();
  eq(s.saveProjectDraft({ step: 0, customer: '', project: '', models: [{ lines: [] }] }, 'Kelsey').ok, false);
  var a = s.saveProjectDraft(npDraft({ project: 'A' }), 'Kelsey', '2026-12-20T10:00:00Z').draft, b = s.saveProjectDraft(npDraft({ project: 'B' }), 'Tim', '2026-12-21T10:00:00Z').draft;
  eq(s.projectDrafts().map(function (d) { return d.project; }), ['B', 'A']);
  var del = s.removeProjectDraft(a.draftId, 'deleted', 'Lindsay'); ok(del.ok);
  ok(/Project draft deleted by Lindsay: TEST Draft Homes · A \(started by Kelsey\)/.test(s.log()[0].text), s.log()[0].text);
  ok(s.removeProjectDraft(b.draftId, 'created', 'Tim', null, 'FM-TEST-1').ok); ok(/became FM-TEST-1/.test(s.log()[0].text), s.log()[0].text);
  eq(s.projectDrafts().length, 0); eq(s.removeProjectDraft(b.draftId, 'deleted', 'Tim').ok, false, 'a second delete says it is gone');
  eq(ST.draftName({ customer: 'Willow Creek Estates', project: '' }), 'Willow Creek Estates'); eq(ST.draftName({}), 'Untitled draft');
});
test('drafts are saved through the storage adapter and come back on the next load', function () {
  var saved = null, s = ST.create({ seed: SEED, storage: { load: function () { return null; }, save: function (st) { saved = JSON.parse(JSON.stringify(st)); } } });
  s.saveProjectDraft(npDraft(), 'Kelsey');
  ok(saved && saved.projectDrafts && saved.projectDrafts.length === 1, 'the adapter got state.projectDrafts');
  var s2 = ST.create({ seed: SEED, storage: { load: function () { return saved; }, save: function () {} } });
  eq(s2.projectDrafts()[0].startedBy, 'Kelsey');
});

console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
