/* One clear next step and the Today list (FMSteps). Run with:   node tests/steps.test.js */
var isNode = typeof require === 'function' && typeof module === 'object';
var STP = isNode ? require('../src/fm-phase2-steps.js') : globalThis.FMSteps;
var SG = isNode ? require('../src/fm-phase2-sign.js') : globalThis.FMSign;
var results = [], failed = 0;
function test(name, fn) { try { fn(); results.push('  ok   ' + name); } catch (e) { failed++; results.push('  FAIL ' + name + '\n         ' + e.message); } }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }
function eq(a, b, msg) { var sa = JSON.stringify(a), sb = JSON.stringify(b); if (sa !== sb) throw new Error((msg ? msg + ': ' : '') + 'expected ' + sb + ', got ' + sa); }
function base(x) { return Object.assign({ jobCode: 'FM-1', customer: 'Rod', stage: 'quote', contacts: { signer: 'Rod', buyerEmail: 'rod@example.com' }, projectName: 'Kitchen', installAddress: '1 Main St, Cañon City, CO 81212', deliveryDate: '2027-01-15', models: [{ name: 'Kitchen', lines: [] }] }, x || {}); }
function states(r) { return r.steps.map(function (s) { return s.state[0]; }).join(''); }

test('a sketch project: Design is the step, drawing then approval is next up', function () {
  var r = STP.of(base({ designFirst: true }));
  eq([states(r), r.next.text, r.next.tab], ['dnlll', 'Draw the elevations', 'elevations']);
  r = STP.of(base({ designFirst: true, elevations: { rooms: [{}] } }));
  eq(r.next.text, 'Get the customer\'s approval on the design');
});

test('approved design: add SKUs, approve the estimate, then build and send the contract', function () {
  var j = base({ designFirst: true, designApproval: { version: 1 } });
  eq([states(STP.of(j)), STP.of(j).next.text], ['ddnll', 'Add the SKUs and price it']);
  j.models[0].lines = [{ sku: 'B24' }];
  eq(STP.of(j, { estimateStatus: { key: 'none' } }).next.tab, 'estimate');
  eq(STP.of(j, { estimateStatus: { key: 'approved' } }).next.text, 'Estimate approved and locked. Build the contract from it');
  j.esign = { state: 'buyer_signed' }; eq(STP.of(j, { estimateStatus: { key: 'approved' } }).next.text, 'Countersign the contract');
});

test('after signing: deposit, factory order, delivery, final payment, close out', function () {
  eq(STP.of(base({ stage: 'contract_signed' })).next.text, 'Collect the deposit');
  eq(STP.of(base({ stage: 'deposit_paid' })).next.action, 'factory');
  var dl = base({ stage: 'delivered', invoices: [{ id: 'i2', role: 'progress', amountCents: 100, status: 'open', payments: [] }] });   // 2.19.1: "Collect" only when something is owed
  eq([states(STP.of(dl)), STP.of(dl).next.text], ['ddddn', 'Collect the final payment']);
  eq(states(STP.of(base({ stage: 'complete' }))), 'ddddd');
});

test('Today: countersign first, then reminders due, approvals and courtesy change orders', function () {
  var req = SG.create({ kind: 'contract', sha256: 'a'.repeat(64) }, { jobCode: 'FM-1', buyer: { name: 'Rod', email: 'r@x.com' }, fremont: { name: 'Kristy', email: 'k@x.com' }, tokens: ['a'.repeat(40), 'b'.repeat(40)], today: '2026-11-10', by: 'L' }).request;
  var signed = SG.sign(req, 'a'.repeat(40), { consent: true, agree: true, typedName: 'Rod' }, { at: '2026-11-11T10:00:00Z', today: '2026-11-11' }).request;
  var jobs = [base({ jobCode: 'FM-1', esign: { request: signed }, salesperson: 'Lindsay' }), base({ jobCode: 'FM-2', esign: { request: req } }), base({ jobCode: 'FM-3', designFirst: true, elevations: { rooms: [{}] } }), base({ jobCode: 'FM-4', stage: 'deposit_paid', changeOrders: [{ number: 2, status: 'pending approval' }] })];
  var t = STP.today(jobs, SG, '2026-11-14');
  eq(t.map(function (x) { return [x.jobCode, x.kind]; }), [['FM-1', 'countersign'], ['FM-1', 'remind'], ['FM-2', 'remind'], ['FM-3', 'design'], ['FM-4', 'courtesy']]);
});

test('estimate first (owner, Nov 21): customer + project name is started; contract details are next up at the contract', function () {
  var j = base({ contacts: {}, installAddress: '', deliveryDate: '', models: [{ name: 'Kitchen', lines: [{ sku: 'B24' }] }] });
  var r = STP.of(j, { estimateStatus: { key: 'approved' } });
  eq([states(r), r.next.text, r.next.tab], ['ddnll', 'Add who signs, their email, the install address and the install date for the contract', 'contract']);
  eq(STP.missing(j).map(function (x) { return x.key; }), ['signer', 'buyerEmail', 'installAddress', 'installDate']);
  j.contacts = { signer: 'Rod', buyerEmail: 'rod@example.com' }; j.deliveryDate = '2027-02-01';
  eq(STP.of(j, { estimateStatus: { key: 'approved' } }).next.text, 'Add the install address for the contract');
  eq(STP.of(j, { estimateStatus: { key: 'none' } }).next.text, 'Review and approve the estimate', 'the estimate comes before the contract details');
  eq(STP.of(base({ customer: '', projectName: '' })).next.text, 'Add the customer and a project name');
});


/* ---------- 2.19.1 · FIX-PLAN items 4 and 5: Next up never says "Collect…" when nothing is owed ---------- */
function pinv(role, amt, pays) { return { id: role, label: role, role: role, amountCents: amt, status: 'open', payments: pays || [] }; }
var CHK = { amountCents: 50000, date: '2026-12-01', method: 'check', reference: '101', by: 'Lindsay' };
test('deposit: owed → "Collect the deposit"; paid, not verified → waiting for verification; verified → confirm it (unlocks the factory order)', function () {
  var j = base({ stage: 'contract_signed', invoices: [pinv('deposit', 50000), pinv('progress', 50000)] });
  eq(STP.of(j).next.text, 'Collect the deposit');
  j.invoices[0].payments = [Object.assign({}, CHK)];
  eq([STP.of(j).next.text, STP.of(j).next.tab, STP.of(j).next.action], ['Deposit recorded, waiting for verification by someone else', 'invoices', undefined]);
  j.invoices[0].payments[0].verified = { by: 'Kristy' };
  eq([STP.of(j).next.text, STP.of(j).next.action], ['Deposit paid and verified. Confirm it to unlock the factory order', 'deposit']);
});
test('final payment: owed → "Collect the final payment"; $0 with 2 unverified → "Waiting for verification (2 payments)"; all verified → "Paid in full"', function () {
  var j = base({ stage: 'delivered', invoices: [pinv('deposit', 50000, [Object.assign({}, CHK, { verified: { by: 'Kristy' } })]), pinv('progress', 50000, [Object.assign({}, CHK, { amountCents: 20000 })])] });
  eq(STP.of(j).next.text, 'Collect the final payment');
  j.invoices[1].payments.push(Object.assign({}, CHK, { amountCents: 30000, method: 'card', reference: 'Visa 4242' }));
  eq([STP.of(j).next.text, STP.of(j).next.waiting], ['Waiting for verification (2 payments)', 2]);
  ok(!/Collect/.test(STP.of(j).next.text));
  j.invoices[1].payments.forEach(function (p) { p.verified = { by: 'Kristy' }; });
  eq([STP.of(j).next.text, STP.of(j).next.action], ['Paid in full', 'final']);
  eq(STP.payState(j), { owedCents: 0, waiting: 0, deposit: { owedCents: 0, waiting: 0 } });
});

console.log('steps.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
