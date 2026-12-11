/*
 * A change order signed outside the tool, added already executed (2.17.3, HANDOFF §51). Run with:   node tests/signed-elsewhere.test.js
 * Uses Willow Creek Change Order 2 as signed on paper Nov 20: $451.70 including $17.87 sales tax.
 */
var isNode = typeof require === 'function' && typeof module === 'object';
var CO = isNode ? require('../src/fm-phase2-changeorder.js') : globalThis.FMChangeOrder;
var FM = isNode ? require('../src/fm-phase1-ledger.js') : globalThis.FMPhase1;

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
var METHODS = { paper: { label: 'Paper, in person' }, email_pdf: { label: 'Emailed PDF' } };
var OPTS = { today: '2026-12-05', methods: METHODS, contractedOn: '2026-09-30' };
var HASH = 'ab'.repeat(32);
function input(over) {
  var i = { number: 2, what: 'Added scribe, crown and shipping (from the old quote tool)', amountCents: 45170, taxCents: 1787, costCents: null,
    signedOn: '2026-11-20', method: 'paper', buyerSignedAll: true, by: 'Linds', file: { name: 'CO2-signed.jpg', bytes: 812345, sha256: HASH } };
  for (var k in over) i[k] = over[k]; return i;
}

test('Willow Creek CO 2 as signed on paper is accepted and taken as signed, with no re-pricing', function () {
  var r = CO.signedElsewhere(input(), OPTS);
  eq(r.ok, true, r.problems.join(' | '));
  eq([r.co.number, r.co.kind, r.co.status, r.co.amountCents, r.co.taxCents, r.co.date], [2, 'outside', 'sent', 45170, 1787, '2026-11-20']);
  eq(r.co.outside, { method: 'paper', signedOn: '2026-11-20', enteredBy: 'Linds', enteredOn: '2026-12-05' });
  eq([r.document.kind, r.document.sha256, r.document.title], ['change_order', HASH, 'Change order 2, signed (Paper, in person)']);
  ok(/Change order 2 added as signed outside the tool \(Paper, in person, dated 2026-11-20\).*\$451\.70 including \$17\.87 sales tax/.test(r.log), r.log);
});

test('Once signed it counts toward the contract and gets its own invoice for the signed amount', function () {
  var co = CO.signedElsewhere(input(), OPTS).co; co.id = 'FM-X-co2';
  eq(FM.coCountsTowardContract(co), false, 'not until it is marked signed');
  co.status = 'signed';
  eq(FM.coCountsTowardContract(co), true);
  var inv = CO.invoiceFor(co, { today: '2026-11-20' });
  eq([inv.role, inv.label, inv.amountCents], ['change_order', 'Change order 2', 45170]);
});

test('A credit and a $0 change are allowed; $0 makes no invoice and says so', function () {
  var cr = CO.signedElsewhere(input({ amountCents: -12000, taxCents: -500 }), OPTS);
  eq(cr.ok, true, cr.problems.join(' | ')); eq(CO.invoiceFor(Object.assign(cr.co, { id: 'x' })).role, 'change_order_credit');
  var z = CO.signedElsewhere(input({ amountCents: 0, taxCents: 0 }), OPTS);
  eq(z.ok, true); eq(CO.invoiceFor(z.co), null); ok(/\$0/.test(z.warnings.join(' ')));
});

test('Every required piece is asked for in plain words', function () {
  var r = CO.signedElsewhere({ number: 2 }, OPTS);
  eq(r.ok, false);
  eq(r.problems, ['Say what the change order is for (as written on the signed copy).',
    'Enter the total the buyer agreed to, as on the signed copy. Use a minus sign for a credit, or 0.',
    'Enter the date it was signed.', 'Choose how it was signed.',
    'Choose the signed copy (a PDF or a photo: JPG, PNG or HEIC).', 'Check the buyer signed and dated it.', 'Sign in so it\'s recorded under your name.']);
});

test('Dates: not in the future; before the contract is a warning, not a block', function () {
  eq(CO.signedElsewhere(input({ signedOn: '2026-12-06' }), OPTS).problems, ['The signed date can\'t be in the future.']);
  var early = CO.signedElsewhere(input({ signedOn: '2026-09-01' }), OPTS);
  eq(early.ok, true); ok(/before the contract was signed/.test(early.warnings[0]));
  eq(CO.signedElsewhere(input({ newDeliveryDate: 'soon' }), OPTS).problems, ['The new delivery date isn\'t a date.']);
});

test('Tax must be part of the total; cost can be blank but not negative', function () {
  eq(CO.signedElsewhere(input({ taxCents: 45170 }), OPTS).problems, ['The sales tax has to be part of the total (smaller than it, and the same sign).']);
  eq(CO.signedElsewhere(input({ amountCents: -12000, taxCents: 500 }), OPTS).ok, false);
  eq(CO.signedElsewhere(input({ costCents: -1 }), OPTS).ok, false);
  eq(CO.signedElsewhere(input({ costCents: 30000 }), OPTS).co.costCents, 30000);
});

test('The signed copy is checked like any other: type, size, fingerprint', function () {
  eq(CO.signedElsewhere(input({ file: { name: 'co.docx', bytes: 10, sha256: HASH } }), OPTS).ok, false);
  eq(CO.signedElsewhere(input({ file: { name: 'co.pdf', bytes: 0, sha256: HASH } }), OPTS).problems, ['The signed copy is empty.']);
  eq(CO.signedElsewhere(input({ file: { name: 'co.pdf', bytes: 26 * 1024 * 1024, sha256: HASH } }), OPTS).ok, false);
  eq(CO.signedElsewhere(input({ file: { name: 'co.pdf', bytes: 10, sha256: null } }), OPTS).ok, false);
});

console.log('signed-elsewhere.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
