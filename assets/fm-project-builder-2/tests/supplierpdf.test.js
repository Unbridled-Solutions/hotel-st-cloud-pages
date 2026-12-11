/* Reading a supplier PDF (FMSupplierPdf). Run with:   node tests/supplierpdf.test.js
   The texts are what OCR read from two real Wholesale Cabinets order PDFs (pictures of the page), Nov 2026. */
var isNode = typeof require === 'function' && typeof module === 'object';
var SP = isNode ? require('../src/fm-phase2-supplierpdf.js') : globalThis.FMSupplierPdf;
var results = [], failed = 0;
function test(name, fn) { try { fn(); results.push('  ok   ' + name); } catch (e) { failed++; results.push('  FAIL ' + name + '\n         ' + e.message); } }
function eq(a, b, msg) { var sa = JSON.stringify(a), sb = JSON.stringify(b); if (sa !== sb) throw new Error((msg ? msg + ': ' : '') + 'expected ' + sb + ', got ' + sa); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }

var CABINETS = 'WHOLESALE\nCABINDITS\nThank you for your order!\n\nOrder # Order Date\n\n1000173203 Oct 9, 2026\n\nShipping Information ~~ Shipping Method Billing Information Payment Method\n\nKristy Slaughenhaupt Free Shipping - Free Kristy Slaughenhaupt Credit Card\n\n=) VDC42RS-VDH Quantity Price Subtotal\nDark Hickory Shaker 1 $707.92 $707.92\nes DC224-VDH Quantity Price Subtotal\nDark Hickory Shaker 2 $446.26 $892.52\n\nOrder Total\nSubtotal $1,600.44\nDiscount $80.02\nTax $132.28\nShipping $0.00\nTotal $1,652.70\n';
var MOLDINGS = 'Order # Order Date\n1000175910 Nov 18, 2026\nMoldings - Outside Corner Quantity Price Subtotal\nBayview White Shaker 2 $19.10 $38.20\nType : RTA Cabinets\nSize : 96"W|3/4"H|3/4\'D\nMoldings - Scribe Quantity Price Subtotal\nBayview White Shaker 2 $17.97 $35.94\nType: RTA Cabinets\n_ Moldings - Outside Corner Quantity Price Subtotal\nMoss Green Shaker 1 $44.16 $44.16\n_ Moldings - Scribe Quantity Price Subtotal\nMoss Green Shaker 2 $20.24 $40.48\n_ Moldings - Outside Corner Quantity Price Subtotal\nBayview Wood Shaker 1 $26.31 $26.31\nMoldings - Scribe Quantity Price Subtotal\nBayview Wood Shaker 1 $26.31 $26.31\nwu SHIPPING FEE Quantity Price Subtotal\n185 $1.00 $185.00\nOrder Total\nSubtotal $396.40\nDiscount $50.73\nTax $0.00\nShipping $0.00\nTotal $345.67\n';

test('cabinet order: SKUs, quantities and prices; the order number and totals; it adds up to the subtotal', function () {
  var r = SP.parse(CABINETS);
  eq(r.items.map(function (x) { return [x.sku, x.qty, x.unitCostCents, x.desc]; }), [['VDC42RS-VDH', 1, 70792, 'Dark Hickory Shaker'], ['DC224-VDH', 2, 44626, 'Dark Hickory Shaker']]);
  eq([r.orderNumber, r.orderDate, r.totals.total, r.check.matches, r.problems.length], ['1000173203', 'Oct 9, 2026', 165270, true, 0]);
});

test('moldings and other products without a SKU keep their name and color; a shipping fee is a fee, not a product', function () {
  var r = SP.parse(MOLDINGS);
  eq(r.items.length, 6);
  eq(r.items[0].sku, 'Moldings - Outside Corner (Bayview White Shaker)');
  ok(/Type: RTA Cabinets/.test(r.items[0].desc));
  eq(r.fees, [{ label: 'Shipping Fee', qty: 185, amountCents: 18500 }]);
  eq([r.check.itemsCents, r.check.matches], [39640, true]);
  var lines = SP.toLines(r); eq(lines.length, 6); eq(lines[2].qty, 1);
});

test('a misread quantity or a missing line is reported, not hidden', function () {
  var r = SP.parse('B24-SBW Quantity Price Subtotal\nBayview White Shaker 3 $100.00 $200.00\nSubtotal $200.00');
  ok(r.problems.some(function (p) { return /doesn't match the subtotal/.test(p); }), r.problems.join(' | '));
  eq(SP.parse('nothing useful here').problems, ['No items were found in this PDF.']);
});

/* Rod's office kitchen: Wholesale Cabinets QUOTATION #2026113220 (Nov 20, 2026), a table with the list price struck through above the price paid. */
var QTAIL = 'Totals\nSubtotal $2,513.95\nShipping Fee $0.00\nTax $0.00\nTotal $2,513.95\nAddress: 4527 Arnold Avenue, Naples, FL 34104\nPhone: (844) 777-1337';
var QHEAD = 'Quotation #2026113220\nDate : November 20, 2026\nBilling Address : Shipping Address :\nFremont Makers LLC 719 Main St\nReference Description Qty Unit Price Subtotal Tax Total (incl tax)\n';
var QUOTE_TIDY = QHEAD + ['FPV4296-UMO FPV4296-UMO 1 $188.96 $122.82 $122.82 $0.00 $122.82\nMoss Green Shaker\nRTA Cabinets', 'OCM-UMO OCM-UMO 1 $67.94 $44.16 $44.16 $0.00 $44.16\nMoss Green Shaker\nRTA Cabinets', 'F342-UMO F342-UMO 2 $33.97 $22.08 $44.16 $0.00 $44.16\nMoss Green Shaker\nRTA Cabinets', '3DB24-UMO 3DB24-UMO 1 $820.94 $533.61 $533.61 $0.00 $533.61\nMoss Green Shaker\nRTA Cabinets', '2DB24-UMO 2DB24-UMO 1 $818.81 $532.23 $532.23 $0.00 $532.23\nMoss Green Shaker\nRTA Cabinets', 'B36-UMO B36-UMO 1 $876.85 $569.95 $569.95 $0.00 $569.95\nMoss Green Shaker\nRTA Cabinets', 'W2436-UMO W2436-UMO 2 $513.09 $333.51 $667.02 $0.00 $667.02\nMoss Green Shaker\nRTA Cabinets'].join('\n') + '\n' + QTAIL;
/* pdf.js splits the struck-through price, the price paid and the subtotal onto different rows, in an order that moves with the page */
var QUOTE_JUMBLED = QHEAD + 'FPV4296-UMO FPV4296-UMO $188.96\nMoss Green Shaker 1 $122.82 $122.82 $0.00 $122.82\nRTA Cabinets\nOCM-UMO OCM-UMO $67.94\n1 $44.16 $44.16 $0.00 $44.16 Moss Green Shaker\nRTA Cabinets\nF342-UMO F342-UMO $33.97\nMoss Green Shaker 2 $44.16 $0.00 $44.16\n$22.08\nRTA Cabinets\n3DB24-UMO 3DB24-UMO 1 $820.94 $533.61\nMoss Green Shaker $533.61 $0.00 $533.61\nRTA Cabinets\n2DB24-UMO 2DB24-UMO 1 $818.81 $532.23 $532.23 $0.00 $532.23\nMoss Green Shaker\nRTA Cabinets\nB36-UMO B36-UMO 1 $876.85 $569.95 $569.95 $0.00 $569.95\nMoss Green Shaker\nRTA Cabinets\nW2436-UMO W2436-UMO 2 $513.09 $333.51 $667.02 $0.00 $667.02\nMoss Green Shaker\nRTA Cabinets\n' + QTAIL;
var QUOTE_WANT = [['FPV4296-UMO', 1, 12282], ['OCM-UMO', 1, 4416], ['F342-UMO', 2, 2208], ['3DB24-UMO', 1, 53361], ['2DB24-UMO', 1, 53223], ['B36-UMO', 1, 56995], ['W2436-UMO', 2, 33351]];

[['in table order', QUOTE_TIDY], ['with the cells jumbled', QUOTE_JUMBLED]].forEach(function (c) {
  test('quotation (' + c[0] + '): all 7 SKUs at the price paid, never the struck-through list price; adds up to the subtotal', function () {
    var r = SP.parse(c[1]);
    eq(r.items.map(function (x) { return [x.sku, x.qty, x.unitCostCents]; }), QUOTE_WANT);
    eq([r.orderNumber, r.orderDate, r.totals.subtotal, r.check.itemsCents, r.check.matches, r.problems.length], ['2026113220', 'November 20, 2026', 251395, 251395, true, 0]);
    eq(r.items[0].desc, 'Moss Green Shaker · Type: RTA Cabinets');
    eq(SP.toLines(r).length, 7);
  });
});

test('quotation: a line that can\'t be read is reported and the subtotal check fails, so it can\'t slip through', function () {
  var r = SP.parse(QUOTE_TIDY.replace('B36-UMO B36-UMO 1 $876.85 $569.95 $569.95 $0.00 $569.95', 'B36-UMO B36-UMO'));
  eq(r.items.length, 6);
  ok(r.problems.some(function (p) { return /B36-UMO/.test(p); }), r.problems.join(' | '));
  ok(r.problems.some(function (p) { return /add up to/.test(p); }), 'the subtotal check should fail');
  eq(r.check.matches, false);
});

test('quotation: an item with no strike-through (list price = price paid) and a tax column', function () {
  var r = SP.parse('Quotation #2026113999\nReference Description Qty Unit Price Subtotal Tax Total (incl tax)\nB24-SBW B24-SBW 3 $100.00 $300.00 $22.20 $322.20\nBayview White Shaker\nTotals\nSubtotal $300.00\nTax $22.20\nTotal $322.20');
  eq(r.items.map(function (x) { return [x.sku, x.qty, x.unitCostCents]; }), [['B24-SBW', 3, 10000]]);
  eq([r.check.matches, r.problems.length, r.totals.tax], [true, 0, 2220]);
});

console.log('supplierpdf.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
