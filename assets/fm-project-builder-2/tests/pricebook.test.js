/* Price book (FMPriceBook) and the price book checks on Review. HANDOFF §48. Run with the package runner. */
var isNode = typeof require === 'function' && typeof module === 'object';
var results = [], failed = 0;
function test(name, fn) { try { fn(); results.push('  ok   ' + name); } catch (e) { failed++; results.push('  FAIL ' + name + '\n         ' + e.message); } }
function eq(a, b, msg) { var sa = JSON.stringify(a), sb = JSON.stringify(b); if (sa !== sb) throw new Error((msg ? msg + ': ' : '') + 'expected ' + sb + ', got ' + sa); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }
if (isNode) { globalThis.FMPhase1 = require('../src/fm-phase1-ledger.js'); globalThis.FMQuote = require('../src/fm-phase1-quote.js'); globalThis.FMPriceBook = require('../src/fm-phase2-pricebook.js'); }
var PB = globalThis.FMPriceBook;
var ES = isNode ? require('../src/fm-phase2-estimate.js') : globalThis.FMEstimate;

test('every SKU on past jobs finds its kind, with the color taken off', function () {
  var want = { 'W3018-SBW': 'wall', 'WC3024-VDH': 'wall', 'W362424': 'wall', 'B18-SBW': 'base', 'BC33-VDH': 'base', 'SB36': 'sink', '2DB36': 'drawer', '3DB18': 'drawer',
    '3VDB12': 'vanity', 'VS30S': 'vanity', 'VSB30': 'vanity', 'VDC15': 'vanity', 'F342': 'filler', 'WF342-VDH': 'filler', 'F642': 'filler', 'TUK': 'kickund', 'TU-VDH': 'kickund',
    'TKC': 'toekick', 'TK8-VDH': 'toekick', 'SM8': 'trim', 'SM8(SCR)': 'trim', 'ACM8': 'trim', 'LACM8': 'trim', 'SCR': 'trim', 'FP9624-1.5-VDH': 'panel', 'DWP3': 'panel',
    'PWB18K-VDH': 'panel', 'S2496': 'panel', 'BSV': 'panel', 'WSV42': 'panel', 'P188424': 'tall', 'KNOB-1': 'other' };
  Object.keys(want).forEach(function (k) { eq(PB.categoryOf(k), want[k], k); });
  eq(PB.base('FP9624-1.5-VDH'), 'FP9624-1.5');
});

test('margin and markup convert both ways, with the manufacturer discount', function () {
  eq(PB.marginForMarkup(35, 12), 28.5); eq(PB.marginForMarkup(35), 25.9); eq(PB.markupForMargin(30, 12), 37.7); eq(PB.marginForMarkup(37.7, 12), 30); eq(PB.markupForMargin(50), 100);
});

test('the working book fills blanks from the starting markups; special SKUs win over their kind', function () {
  var b = PB.book({ categories: { filler: { markupPct: 15, set: true } }, skus: { 'pwb18k-vdh': { markupPct: 0, note: 'at cost' } } });
  eq([b.targetMarginPct, b.minMarginPct, b.categories.wall.markupPct, b.categories.filler.markupPct, b.categories.kickund.markupPct], [28, 20, 35, 15, 0]);
  eq(PB.markupFor('F342-SBW', b).markupPct, 15); eq(PB.markupFor('PWB18K-VDH', b), { markupPct: 0, source: 'sku', category: 'panel', label: 'Special SKU PWB18K' });
  eq(PB.progress(b), { done: 1, all: PB.CATEGORIES.length, complete: false });
});

test('changes: target and minimum stay in order, markups in range, the saved book is never changed', function () {
  var saved = { minMarginPct: 20 }, u = { name: 'Lindsay' };
  eq(PB.change(saved, { targetMarginPct: 15 }, u).ok, false, 'target under the minimum');
  eq(PB.change(saved, { minMarginPct: 40 }, u).ok, false, 'minimum over the target');
  var r = PB.change(saved, { targetMarginPct: 32 }, u, '2026-11-21'); eq([r.ok, r.saved.targetMarginPct, r.saved.updatedBy, saved.targetMarginPct], [true, 32, 'Lindsay', undefined]);
  eq(PB.change(saved, { category: { key: 'wall', markupPct: -5 } }, u).ok, false);
  var c = PB.change(r.saved, { category: { key: 'wall', markupPct: 40 } }, u); eq(c.saved.categories.wall, { markupPct: 40, set: true }); ok(/Wall cabinets markup set to 40% by Lindsay/.test(c.text));
  var s = PB.change(c.saved, { sku: { sku: 'TU-VDH', markupPct: 0 } }, u); eq(s.saved.skus.TU.markupPct, 0);
  eq(PB.change(s.saved, { sku: { sku: 'TU', markupPct: '' } }, u).saved.skus, {}, 'a blank markup removes the special SKU');
  var all = PB.change(r.saved, { allToTarget: true, discountPct: 12 }, u);
  eq([all.saved.categories.base.markupPct, all.saved.categories.filler], [PB.markupForMargin(32, 12), undefined], 'cabinets only');
  ok(PB.valid(all.saved)); ok(!PB.valid({ categories: { nope: { markupPct: 1 } } })); ok(!PB.valid({ targetMarginPct: 120 }));
});

test('learning from past jobs: what each kind sold at, and parts always sold at cost', function () {
  var L = PB.learn([{ name: 'Willow', lines: [{ sku: 'W3018-SBW', markupPct: 70 }, { sku: 'B18', markupPct: 70 }, { sku: 'TUK', markupPct: 0 }, { sku: 'F342', markupPct: 0 }] },
                    { name: 'Braddy', lines: [{ sku: 'WC3024-VDH', markupPct: 30 }, { sku: 'PWB18K-VDH', markupPct: 0 }, { sku: 'DC224', markupPct: 0, noCharge: true }] }]);
  eq([L.kinds.wall.lines, L.kinds.wall.min, L.kinds.wall.max, L.kinds.wall.jobs], [2, 30, 70, ['Willow', 'Braddy']]);
  eq(L.atCost, ['F342', 'PWB18K'], 'toe kick under is expected at cost; no-charge lines are skipped');
  ok(!L.kinds.other, 'no-charge lines don\'t count');
});

test('Review with the price book: off-book lines get a fix, the target margin is checked, book-priced parts aren\'t nagged', function () {
  var j = { pricing: { markupPct: 35, discountPctOfCost: 12, gaPct: 0, taxPct: 0 }, models: [{ name: 'Kitchen', qty: 1, lines: [
    { sku: 'B24-SBW', qty: 1, unitCostCents: 20000, markupPct: 35 }, { sku: 'W3030-SBW', qty: 1, unitCostCents: 15000, markupPct: 50 },
    { sku: 'TUK', qty: 1, unitCostCents: 1000, markupPct: 0 }, { sku: 'F342', qty: 1, unitCostCents: 3000, markupPct: 10 }] }] };
  var plain = ES.review(j); ok(plain.flags.some(function (f) { return /TUK is at cost/.test(f.text); }), 'without a book the old checks are unchanged');
  var r = ES.review(j, null, { book: { targetMarginPct: 40 } });
  var w = r.lines.filter(function (l) { return l.sku === 'W3030-SBW'; })[0];
  eq([w.category, w.bookPct, w.offBook], ['wall', 35, true]); eq(r.offBook, 1);
  var f = r.flags.filter(function (x) { return x.kind === 'book'; }); eq([f.length, f[0].group, f[0].fix], [1, 'book', { markupPct: 35 }]);
  ok(r.flags.some(function (x) { return x.kind === 'target' && x.group === 'margin'; }), 'under the 40% target');
  ok(!r.flags.some(function (x) { return /TUK is at cost|F342 makes/.test(x.text); }), 'parts priced at the book markup aren\'t flagged');
  ok(r.flags.every(function (x) { return x.group; }), 'every check has a group');
  eq(ES.CHECK_GROUPS.map(function (g) { return g[0]; }), ['elev', 'book', 'margin', 'math']);
});

console.log('pricebook.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
