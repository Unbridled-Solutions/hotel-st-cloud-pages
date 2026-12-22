/* A percent discount on a quote and on a change order (2.20.2, HANDOFF §58). Run with:   node tests/discount.test.js
 * The percent comes off the cabinets at sell (after the manufacturer discount) plus product extras, before assembly, G&A, freight and tax.
 * It lowers the sales tax. Dollar discounts work exactly as before. */
var isNode = typeof require === "function" && typeof module === "object";
var results = [], failed = 0;
function test(name, fn) { try { fn(); results.push("  ok   " + name); } catch (e) { failed++; results.push("  FAIL " + name + "\n         " + e.message); } }
function eq(a, b, msg) { var sa = JSON.stringify(a), sb = JSON.stringify(b); if (sa !== sb) throw new Error((msg ? msg + ": " : "") + "expected " + sb + ", got " + sa); }
function ok(v, msg) { if (!v) throw new Error(msg || "expected truthy"); }
if (isNode) { globalThis.FMPhase1 = require('../src/fm-phase1-ledger.js'); globalThis.FMQuote = require('../src/fm-phase1-quote.js'); }
var ES = isNode ? require('../src/fm-phase2-estimate.js') : globalThis.FMEstimate;
globalThis.FMEstimate = ES;   // the documents and close-out read it from the page
var D = isNode ? require('../src/fm-phase1-docs.js') : globalThis.FMDocs;
var CO = isNode ? require('../src/fm-phase2-changeorder.js') : globalThis.FMChangeOrder;
var CL = isNode ? require('../src/fm-phase2-closeout.js') : globalThis.FMCloseout;

// the same job as estimate.test.js: $550 of cabinets at cost, 35% markup → $742.50, less the 12% mfr. discount ($66) → $676.50 at sell
function job() { return { jobCode: 'FM-2611-101', customer: 'TEST Discount delete me', stage: 'quote', pricing: { markupPct: 35, discountPctOfCost: 12, gaPct: 2, taxPct: 7.9, assemblyHours: 6, assemblyRateCents: 2050 },
  models: [{ name: 'Office kitchen', qty: 1, lines: [{ sku: 'B24-SBW', desc: 'Base 24', qty: 2, unitCostCents: 20000, markupPct: 35 }, { sku: 'W3030-SBW', desc: 'Wall 30x30', qty: 1, unitCostCents: 15000, markupPct: 35 }] }] }; }
function pctLine(p) { return { label: 'Sale or discount', kind: 'discount', amountCents: 0, pct: p }; }

test('10% off: the right dollars, a lower tax, and the right total', function () {
  var j = job(), before = ES.totals(j);
  eq(ES.pctBase(j).baseCents, 67650, 'cabinets at sell after the mfr. discount');
  j.extras = [pctLine(10)];
  var t = ES.totals(j), r = t.extras.rows[0];
  eq(r.amountCents, -6765);
  eq(r.taxCents, Math.round(-6765 * 7.9 / 100));
  eq(t.taxCents, before.taxCents + r.taxCents, 'the discount lowers the tax');
  eq(t.totalCents, before.totalCents - 6765 + r.taxCents);
  eq(r.docLabel, 'Discount (10%)');
});

test('the percent includes product extras, but not labor, freight or assembly', function () {
  var j = job(); j.extras = [{ label: 'Hardware', kind: 'product', amountCents: 25000 }, { label: 'Freight', kind: 'other', amountCents: 9000 }, { label: 'Install', kind: 'labor', amountCents: 40000 }, pctLine(10)];
  eq(ES.pctBase(j).baseCents, 67650 + 25000);
  eq(ES.totals(j).extras.rows.filter(function (x) { return x.pct != null; })[0].amountCents, -9265);
});

test('changing the cabinets changes the discount; syncPct keeps the stored dollars in step', function () {
  var j = job(); j.extras = [pctLine(10)];
  var a = ES.totals(j).extras.rows[0].amountCents;
  j.models[0].lines[0].qty = 4;
  var b = ES.totals(j).extras.rows[0].amountCents;
  ok(b < a, 'more cabinets, a bigger discount: ' + a + ' → ' + b);
  ES.syncPct(j); eq(j.extras[0].amountCents, b);
  eq(j.extras[0].pct, 10, 'the percent is what is kept');
});

test('more homes of a model raise the base', function () {
  var j = job(); j.models[0].qty = 3; j.extras = [pctLine(10)];
  eq(ES.pctBase(j).baseCents, 67650 * 3);
});

test('dollar discounts are unchanged, fingerprint and all', function () {
  var j = job(); j.extras = [{ label: 'Fall sale', kind: 'discount', amountCents: -10000 }];
  var t = ES.totals(j), r = t.extras.rows[0];
  eq([r.amountCents, r.taxCents, r.pct, r.docLabel], [-10000, Math.round(-10000 * 7.9 / 100), undefined, 'Fall sale']);
  var fp = ES.fingerprint(j);
  ok(fp.indexOf('pct') < 0, 'no new field in an old fingerprint');
  var a = ES.approve(j, { name: 'Linds' }, '2026-12-22T10:00:00Z'); j.estimateApproval = a.approval;
  eq(ES.status(j).key, 'approved');
});

test('a percent discount is part of the approval: changing the percent shows as changed', function () {
  var j = job(); j.extras = [pctLine(10)];
  var a = ES.approve(j, { name: 'Linds' }, '2026-12-22T10:00:00Z'); j.estimateApproval = a.approval;
  ES.syncPct(j); eq(ES.status(j).key, 'approved', 'syncing the dollars does not unlock it');
  j.extras[0].pct = 12; eq(ES.status(j).key, 'changed');
});

test('0% adds nothing and prints nothing; 100% takes off the whole base and nothing breaks', function () {
  var j = job(), before = ES.totals(j);
  j.extras = [pctLine(0)];
  var t0 = ES.totals(j); eq(t0.extras.rows.length, 0); eq(t0.totalCents, before.totalCents);
  j.extras = [pctLine(100)];
  var t1 = ES.totals(j); eq(t1.extras.rows[0].amountCents, -67650); ok(t1.totalCents > 0, 'assembly and G&A are still charged');
  j.extras = [pctLine(250)]; eq(ES.totals(j).extras.rows[0].amountCents, -67650, 'capped at 100%');
  j.extras = [pctLine('')]; eq(ES.totals(j).extras.rows.length, 0, 'a blank percent is no line');
});

test('the customer page prints "Discount (10%) −$X" and never cost, markup or margin', function () {
  var j = job(); j.extras = [pctLine(10)];
  var html = D.renderExtrasDoc(ES.totals(j), { buyer: j.customer, jobCode: j.jobCode, quoteDate: '2026-12-22' });
  ok(/Discount \(10%\)/.test(html), 'label');
  ok(html.indexOf('67.65') >= 0, 'the dollars');
  ok(!/markup|margin|our cost/i.test(html), 'nothing internal');
});

test('the invoice notes the discount is already in the contract total', function () {
  var j = job(); j.extras = [pctLine(10)];
  var rows = D.discountRows(j); eq(rows.length, 1); eq(rows[0].docLabel, 'Discount (10%)');
  j.bid = true; eq(D.discountRows(j).length, 0, 'a bid job prints no discount line');
});

test('the close-out check shows the discount in dollars; what\'s taxed names it', function () {
  var j = job(); j.extras = [pctLine(10)]; j.stage = 'complete'; j.originalContractCents = ES.totals(j).totalCents; j.invoices = []; j.changeOrders = []; j.history = [];
  var it = CL.check(j).items.filter(function (i) { return i.key === 'discount'; })[0];
  ok(it && /Discount \(10%\) −\$67\.65/.test(it.text), it ? it.text : 'missing');
  ok(CL.whatsTaxed(j).some(function (w) { return w.what === 'Discount (10%)' && w.taxed; }));
});

test('a change order takes the percent off its own added cabinets, and lowers its tax', function () {
  var settings = { markupPct: 30, discountPctOfCost: 5, gaPct: 5, taxPct: 8.7 };
  var bc24 = { sku: 'BC24-VDH', desc: 'Dark Hickory Shaker BC24', qty: 1, unitCostCents: 33196 };
  var plain = CO.priceChange({ added: [bc24], removed: [] }, settings);
  var p = CO.priceChange({ added: [bc24], removed: [], extras: [{ label: 'Sale or discount', pct: 10, taxable: true }] }, settings);
  eq(p.ok, true);
  var x = p.extras[0]; eq(x.amountCents, -4150);   // product $414.95 × 10% = $41.50 (rounded)
  eq(p.summary.taxCents, plain.summary.taxCents + Math.round(-4150 * 8.7 / 100));
  eq(p.deltaCents, plain.deltaCents - 4150 + Math.round(-4150 * 8.7 / 100));
  ok(p.lines.some(function (l) { return l.extra && l.desc === 'Discount (10%)'; }), 'the document line');
});

test('a change order percent ignores removed cabinets; 0% and nothing added give no line', function () {
  var settings = { markupPct: 30, discountPctOfCost: 5, gaPct: 5, taxPct: 8.7 };
  var bc24 = { sku: 'BC24-VDH', qty: 1, unitCostCents: 33196 };
  var rm = CO.priceChange({ added: [], removed: [bc24], extras: [{ label: 'Sale or discount', pct: 10 }] }, settings);
  eq(rm.extras.length, 0, 'nothing added, nothing to discount');
  var z = CO.priceChange({ added: [bc24], removed: [], extras: [{ label: 'Sale or discount', pct: 0 }] }, settings);
  eq(z.extras.length, 0);
  var full = CO.priceChange({ added: [bc24], removed: [], extras: [{ label: 'Sale or discount', pct: 100 }] }, settings);
  eq(full.extras[0].amountCents, -41495);
});

test('change order dollar extras are unchanged', function () {
  var settings = { markupPct: 30, discountPctOfCost: 5, gaPct: 5, taxPct: 8.7 };
  var p = CO.priceChange({ added: [], removed: [], extras: [{ label: 'Restocking fee', amountCents: 5000, taxable: true }, { label: 'Credit', amountCents: -2000 }] }, settings);
  eq(p.extras, [{ label: 'Restocking fee', amountCents: 5000, taxable: true }, { label: 'Credit', amountCents: -2000, taxable: false }]);
  eq(p.lines.map(function (l) { return l.desc; }), ['Restocking fee (taxable)', 'Credit']);
});

test('2.20.3: on a one-home quote the discount prints in the quote summary, under Product subtotal, and the page ends on the estimate total', function () {
  var Q = globalThis.FMQuote || require('../src/fm-phase1-quote.js');
  var j = job(); j.extras = [pctLine(10)];
  var t = ES.totals(j), p0 = ES.priceModel(j, j.models[0]), p = Q.withExtras(p0, ES.extras(j));
  var keys = p.rows.map(function (r) { return r.key; });
  ok(keys.indexOf('sale0') === keys.indexOf('product') + 1, 'the discount sits right under Product subtotal: ' + keys.join());
  var d = p.rows[keys.indexOf('sale0')];
  eq(d.label, 'Discount (10% of product subtotal)'); eq(d.cents, -6765);
  eq(d.cents, -Math.round(p.rows[keys.indexOf('product')].cents * 10 / 100), 'the percent of the amount printed above it');
  eq(p.summary.totalCents, t.totalCents, 'the page total is the estimate total');
  eq(p.rows[p.rows.length - 1].cents, t.totalCents);
  eq(p.rows.filter(function (r) { return r.key === 'tax'; })[0].cents, t.taxCents, 'the lower tax');
  ok(/after discount/.test(p.rows.filter(function (r) { return r.key === 'tax'; })[0].label));
  eq(p.rows.slice(0, -1).filter(function (r) { return r.key !== 'product' && r.key !== 'cabinets' && r.key !== 'discount'; }).reduce(function (s, r) { return s + r.cents; }, p.summary.productCents), t.totalCents, 'the printed rows add up to the total');
  eq(p0.rows.length, ES.priceModel(j, j.models[0]).rows.length, 'the priced quote is not changed');
  var html = Q.renderHouseQuoteDoc(p, { house: 'Office kitchen' });
  ok(/Discount \(10% of product subtotal\)/.test(html) && html.indexOf('67.65') >= 0, 'printed on the quote page');
  ok(!/markup|margin|our cost/i.test(html), 'nothing internal');
});

test('2.20.3: dollar discounts and other extras fold in too; no extras leaves the quote exactly as it was', function () {
  var Q = globalThis.FMQuote || require('../src/fm-phase1-quote.js');
  var j = job(), p0 = ES.priceModel(j, j.models[0]);
  eq(JSON.stringify(Q.withExtras(p0, ES.extras(j))), JSON.stringify(p0), 'no extras: unchanged');
  j.extras = [{ label: 'Crown molding', kind: 'product', amountCents: 10000 }, { label: 'Install', kind: 'labor', amountCents: 20000 }, { label: 'Holiday sale', kind: 'discount', amountCents: -5000 }, pctLine(10)];
  var t = ES.totals(j), p = Q.withExtras(ES.priceModel(j, j.models[0]), ES.extras(j));
  eq(p.summary.totalCents, t.totalCents); eq(p.summary.taxCents, t.taxCents);
  var labels = p.rows.map(function (r) { return r.label; });
  ok(labels.indexOf('Crown molding') > labels.indexOf('Product subtotal') && labels.indexOf('Holiday sale') > labels.indexOf('Crown molding'), labels.join(' | '));
  ok(labels.indexOf('Discount (10% of product subtotal and extras)') > 0, labels.join(' | '));
  ok(labels.indexOf('Install') > labels.indexOf('Assembly labor'), 'labour extras sit with assembly');
  var sum = p.rows.filter(function (r) { return ['cabinets', 'discount', 'total'].indexOf(r.key) < 0; }).reduce(function (s, r) { return s + r.cents; }, 0);
  eq(sum, t.totalCents, 'the printed rows add up to the total');
});

console.log('discount.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
