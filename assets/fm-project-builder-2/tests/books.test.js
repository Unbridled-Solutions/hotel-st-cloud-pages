/*
 * Phase 2 Company Books tests. Run with:   node tests/books.test.js
 * A small fixture with hand-checked numbers (today = 2026-10-28).
 */
var isNode = typeof require === 'function' && typeof module === 'object';
var BK = isNode ? require('../src/fm-phase2-books.js') : globalThis.FMBooks;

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

var TODAY = '2026-10-28';
/* 2.19.1: invoices on signed jobs are issued (numbered); the quote tests below take the number off. */
function inv(id, role, amt, due, pays) { return { id: id, number: 'FM-' + id.replace(/ /g, '-'), label: id, role: role, amountCents: amt, dueDate: due, status: 'open', payments: pays || [] }; }
var JOBS = [
  { jobCode: 'A', customer: 'Alpha', project: 'A1', stage: 'factory_ordered', contractedOn: '2026-09-16', quoteDate: '2026-09-10', deliveryDate: '2026-11-09',
    contractCents: 1000000, taxCents: 80000, costCents: 500000, absorbedCents: 20000,
    invoices: [inv('A dep', 'deposit', 500000, '2026-09-16', [{ amountCents: 500000, date: '2026-09-16', method: 'unknown', reference: '' }]),
               inv('A prog', 'progress', 300000, '2026-10-20'), inv('A final', 'progress', 200000, '2026-11-05')] },
  { jobCode: 'B', customer: 'Beta', project: 'B1', stage: 'quote', quoteDate: '2026-10-01', contractCents: 400000, taxCents: 0, costCents: null, invoices: [] },
  { jobCode: 'C', customer: 'Gamma', project: 'C1', stage: 'lost', quoteDate: '2026-09-01', contractCents: 300000, taxCents: 0, costCents: null, invoices: [] },
  { jobCode: 'D', customer: 'Delta', project: 'D1', stage: 'contract_signed', contractedOn: '2026-10-25', quoteDate: '2026-10-20',
    contractCents: 200000, taxCents: 10000, costCents: null, absorbedCents: 0,
    invoices: [inv('D dep', 'deposit', 100000, '2026-10-25'), inv('D final', 'progress', 100000, '2026-12-01')] }
];

test('pipeline: value by stage, work in progress, win rate', function () {
  var p = BK.pipeline(JOBS, TODAY);
  var by = {}; p.columns.forEach(function (c) { by[c.stage] = [c.count, c.cents]; });
  eq([by.quote, by.contract_signed, by.factory_ordered, by.lost], [[1, 400000], [1, 200000], [1, 1000000], [1, 300000]]);
  eq([p.quotedCents, p.inProgressCents, p.winRatePct, p.decidedCount], [400000, 1200000, 66.7, 3]);
  eq(p.columns[3].jobs[0].balanceCents, 500000);
});

test('pipeline groups: quotes out, in production, finishing up; collected and owed; stale quotes flagged', function () {
  var g = BK.pipelineGroups(JOBS, TODAY), by = {};
  g.groups.forEach(function (x) { by[x.key] = [x.count, x.cents, x.owedCents]; });
  eq(by, { quotes: [1, 400000, 0], production: [2, 1200000, 700000], finishing: [0, 0, 0], complete: [0, 0, 0], lost: [1, 300000, 0] });
  var prod = g.groups[1].rows;
  eq(prod.map(function (r) { return [r.jobCode, r.collectedPct, r.owedCents, r.ageDays]; }), [['A', 50, 500000, 42], ['D', 0, 200000, 3]]);   // A delivers Nov 9; D has no date
  eq([g.groups[0].rows[0].ageDays, g.groups[0].rows[0].staleQuote, g.staleQuotes], [27, false, 0]);
  eq(BK.pipelineGroups(JOBS, '2026-11-15').staleQuotes, 1);
});

test('deposits due: grouped by when they\'re due; deposits holding a factory order are flagged', function () {
  var d = BK.depositsDue(JOBS, TODAY);
  eq(d.groups.map(function (g) { return [g.name, g.items.map(function (x) { return x.label; }), g.cents]; }), [
    ['Overdue', ['A prog', 'D dep'], 400000], ['Due in the next 7 days', [], 0], ['Due in 8–30 days', ['A final'], 200000],
    ['Later', ['D final'], 100000], ['No due date', [], 0]]);
  eq([d.totalCents, d.count], [700000, 4]);
  eq(d.factoryHolds.map(function (x) { return x.label; }), ['D dep']);
  eq(d.groups[0].items[0].daysUntil, -8);
});

test('reconcile: payments without a check number and missing costs', function () {
  var r = BK.reconcile(JOBS);
  eq(r.rows.map(function (x) { return [x.jobCode, x.issues.map(function (i) { return i.kind; })]; }), [['A', ['reference']], ['D', ['cost']]]);
  eq([r.issueCount, r.cleanCount], [2, 0]);
  var bad = JSON.parse(JSON.stringify(JOBS)); bad[0].invoices.pop();
  eq(BK.reconcile(bad).rows[0].issues[0].text, 'Invoices total $8,000.00; the contract is $10,000.00.');
});

test('P&L: gross profit for jobs contracted in the period, sales tax kept out of revenue', function () {
  var pl = BK.profitAndLoss(JOBS, '2026-01-01', TODAY);
  eq(pl.jobs.map(function (j) { return [j.jobCode, j.revenueCents, j.grossProfitCents]; }), [['A', 920000, 400000], ['D', 190000, 190000]]);
  eq(pl.totals, { contractCents: 1200000, taxCents: 90000, cabinetsCents: 0, discountCents: 0, laborCents: 0, gaCents: 0, otherCents: 0, agreedCents: 0, roundingCents: 0, unbrokenCents: 0, revenueCents: 1110000, quotedCostCents: 500000, mfrDiscountCents: 0, costCents: 500000, absorbedCents: 20000, grossProfitCents: 590000, marginPct: 53.2 });
  eq(pl.missingCost, 1);
  eq([pl.cash.collectedCents, pl.cash.salesTaxCents, pl.cash.netOfTaxCents], [500000, 40000, 460000]);
  eq(BK.profitAndLoss(JOBS, '2026-10-01', TODAY).jobs.map(function (j) { return j.jobCode; }), ['D']);
});

test('balance sheet: what customers owe, deposits held, sales tax collected', function () {
  var b = BK.balanceSheet(JOBS, TODAY);
  eq([b.assets[0].cents, b.overdueCents], [700000, 400000]);
  eq(b.liabilities.map(function (l) { return [l.key, l.cents]; }), [['deposits', 500000], ['salesTax', 40000]]);
  eq(b.memo[0].cents, 0);
});

test('dashboard: key numbers, to-dos and upcoming deliveries', function () {
  var d = BK.dashboard(JOBS, TODAY), k = {};
  d.kpis.forEach(function (x) { k[x.key] = x.cents !== undefined ? x.cents : x.pct; });
  eq(k, { contractedYtd: 1200000, collected30: 0, receivable: 700000, due14: 200000, quoted: 400000, margin: 53.2 });
  eq(d.attention.length, 4);
  ok(/A prog is 8 days overdue/.test(d.attention[0].text), d.attention[0].text);
  eq([d.attention[0].kind, d.attention[0].status, d.attention[0].title, d.attention[0].action, d.attention[0].tab], ['overdue', 'Overdue', 'Invoice overdue', 'Record payment', 'invoices']);
  eq(d.deliveries, [{ jobCode: 'A', customer: 'Alpha', project: 'A1', deliveryDate: '2026-11-09', balanceCents: 500000 }]);
});


/* ---------- 2.19.1 · FIX-PLAN items 1, 5 and 6 ---------- */
/* The Dec 13 review: Wendy and Rod were quotes, yet the Dashboard showed Wendy's planned invoices as "overdue" and "Deposit needed",
   and Rod's in "Coming due in 14 days". Money is owed only on an issued invoice of a signed job (the Invoice trace's rule). */
var QJOBS = JSON.parse(JSON.stringify(JOBS));
QJOBS[1].invoices = [inv('W dep', 'deposit', 150000, '2026-10-26'), inv('W final', 'progress', 250000, '2026-11-02')];   // Wendy: a quote, planned invoices
QJOBS[1].invoices.forEach(function (i) { delete i.number; });
QJOBS.push({ jobCode: 'R', customer: 'Rod', project: 'R1', stage: 'quote', quoteDate: '2026-10-20', contractCents: 348037, taxCents: 0, costCents: null, invoices: [Object.assign(inv('R dep', 'deposit', 348037, '2026-11-03'), { number: undefined })] });

test('item 1: invoices on unsigned quotes are not owed: not overdue, not due in 14 days, no "Deposit needed"; shown apart as quotes out', function () {
  var d = BK.depositsDue(QJOBS, TODAY), dash = BK.dashboard(QJOBS, TODAY), base = BK.dashboard(JOBS, TODAY), k = {};
  eq([d.count, d.totalCents], [4, 700000]);
  eq(d.groups[0].items.map(function (x) { return x.label; }), ['A prog', 'D dep']);
  eq(d.factoryHolds.map(function (x) { return x.label; }), ['D dep']);
  eq(d.quotesOut, { count: 3, cents: 748037, jobs: 2 });
  dash.kpis.forEach(function (x) { k[x.key] = x; });
  eq(k.due14.cents, 200000);
  eq(k.due14.note, 'Signed jobs only · Quotes out: $7,480.37, not owed yet');
  eq(dash.attention.map(function (a) { return a.kind + ' ' + a.customer; }), base.attention.map(function (a) { return a.kind + ' ' + a.customer; }));
  ok(!dash.attention.some(function (a) { return a.customer === 'Beta' || a.customer === 'Rod'; }));
});

test('item 1: a signed job\'s invoice that isn\'t issued yet isn\'t counted as owed, but its deposit still holds the factory order', function () {
  var J = JSON.parse(JSON.stringify(JOBS)); J[3].invoices.forEach(function (i) { delete i.number; });
  var d = BK.depositsDue(J, TODAY);
  eq([d.count, d.totalCents], [2, 500000]);
  eq(d.notIssued.map(function (x) { return x.label; }), ['D dep', 'D final']);
  eq(d.factoryHolds.map(function (x) { return [x.label, !!x.notIssued]; }), [['D dep', true]]);
  var t = BK.dashboard(J, TODAY).attention.filter(function (a) { return a.kind === 'deposit'; })[0];
  eq([t.customer, t.amountCents, t.detail], ['Delta', 100000, 'Issue the invoices, then collect the deposit. The factory order can\'t be placed until it\'s in.']);
});

test('item 1: a job imported from the old tool was invoiced there, so its open invoices still count', function () {
  var J = JSON.parse(JSON.stringify(JOBS)); J[3].legacy = true; J[3].invoices.forEach(function (i) { delete i.number; });
  eq([BK.depositsDue(J, TODAY).count, BK.depositsDue(J, TODAY).totalCents], [4, 700000]);
});

test('items 4–5: a deposit paid with a payment nobody has verified yet: not "Collect deposit", but "waiting for verification"', function () {
  var J = JSON.parse(JSON.stringify(JOBS)); J[3].invoices[0].payments = [{ amountCents: 100000, date: '2026-10-27', method: 'check', reference: '1001', by: 'Lindsay' }];
  var d = BK.depositsDue(J, TODAY);
  eq(d.groups[0].items.map(function (x) { return x.label; }), ['A prog']);
  eq(d.factoryHolds.map(function (x) { return [x.label, x.waitingVerify, x.verifyCents]; }), [['D dep', 1, 100000]]);
  var t = BK.dashboard(J, TODAY).attention.filter(function (a) { return a.customer === 'Delta' && a.tone === 'alert'; });
  eq(t.map(function (a) { return [a.kind, a.title, a.status]; }), [['verifyDeposit', 'Deposit paid, waiting for verification', 'Verify']]);
  ok(/waiting for verification by someone else/.test(t[0].detail), t[0].detail);
  J[3].invoices[0].payments[0].verified = { by: 'Kristy', at: '2026-10-28' };
  eq(BK.depositsDue(J, TODAY).factoryHolds.length, 0);
});

test('item 6: reconcile flags a payment with no check number or reference, and a payment not verified yet', function () {
  var J = JSON.parse(JSON.stringify(JOBS));
  J[3].costCents = 90000;
  J[3].invoices[0].payments = [{ amountCents: 60000, date: '2026-10-26', method: 'card', reference: '', by: 'Lindsay' },
                               { amountCents: 40000, date: '2026-10-27', method: 'check', reference: '1002', by: 'Lindsay', verified: { by: 'Kristy' } }];
  var r = BK.reconcile(J), d = r.rows[1];
  eq(d.issues.map(function (i) { return i.kind; }), ['reference', 'unverified']);
  eq(d.issues.map(function (i) { return i.text; }), ['D dep: payment of $600.00 on Oct 26, 2026 has no reference.',
    'D dep: payment of $600.00 on Oct 26, 2026 isn\'t verified yet. Someone other than Lindsay (who recorded it) needs to verify it.']);
  eq([d.clean, r.cleanCount, r.rows.length], [false, 0, 2]);
  J[3].invoices[0].payments[0].reference = 'Visa 4242'; J[3].invoices[0].payments[0].verified = { by: 'Kristy' };
  eq(BK.reconcile(J).rows[1].clean, true);
  /* the Dec 13 test job: "3 of 3 check out" with 3 unverified payments, 2 with no reference */
  var dash = BK.dashboard(J, TODAY);
  ok(!dash.attention.some(function (a) { return a.kind === 'unverified'; }), 'verify tasks come from FMInvoicing.todo, not twice');
});

console.log('books.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
