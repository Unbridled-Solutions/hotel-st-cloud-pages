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
    eq(r.items[0].desc, 'Moss Green Shaker · RTA Cabinets');   // 2.19.1: no "Type:" label on quotation lines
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


/* 2.19.1 (FIX-PLAN item 30): Braddy Builders, Delilah House, Quotation #2026123018 read 13 of 14 lines on live 2.19.0.
   The fixture is the real PDF's text as the app's reader gets it (pdf.js) and as macOS PDFKit reads it. */
var BD = isNode ? require('./fixtures/braddy-delilah-quotation.js') : globalThis.FM_BRADDY_DELILAH_PDF;
var BRADDY_WANT = [['TUK-SOG', 1, 3145], ['TK8-VDH', 2, 2046], ['TKC-SOG', 2, 2705], ['BSV-SOG', 1, 3509], ['SM8(SCR)-SOG', 1, 2486], ['3DB30-SOG', 1, 57519],
  ['SB30-SOG', 1, 35593], ['SM8-VDH', 2, 2297], ['WF342-VDH', 1, 3609], ['SPRAYPAINT-VDH', 1, 3221], ['SB30-VDH', 1, 27333], ['BC36-VDH', 1, 46911],
  ['DC318-VDH', 2, 41446], ['BC24-VDH', 3, 33196]];
[['pdf.js, as the app reads it', BD.PDFJS], ['PDFKit, items first and prices after', BD.PDFKIT.join('\n')]].forEach(function (c) {
  test('Braddy Delilah House (' + c[0] + '): all 14 lines incl. SPRAYPAINT-VDH 1 × $32.21; adds up to $3,799.02 with nothing to check', function () {
    var r = SP.parse(c[1]);
    eq(r.items.map(function (x) { return [x.sku, x.qty, x.unitCostCents]; }), BRADDY_WANT);
    eq([r.orderNumber, r.orderDate, r.totals.subtotal, r.check.itemsCents, r.check.matches, r.problems], ['2026123018', 'December 17, 2026', 379902, 379902, true, []]);
  });
  test('Braddy Delilah House (' + c[0] + '): clean descriptions, the supplier footer never lands in a line', function () {
    var r = SP.parse(c[1]), lines = SP.toLines(r);
    eq(lines[8], { sku: 'WF342-VDH', desc: 'Dark Hickory Shaker · RTA Cabinets', qty: 1, unitCostCents: 3609 });
    eq(lines[9].desc, 'Dark Hickory Shaker · RTA Cabinets');
    eq(lines[0].desc, 'Ornate Grey · RTA Cabinets');
    ok(lines.every(function (l) { return !/address|arnold|phone|email|SPRAYPAINT|VDH\b/i.test(l.desc); }), lines.map(function (l) { return l.desc; }).join(' | '));
  });
});

test('a SKU wrapped onto two lines is joined: "SPRAYPAINT-" then "VDH" on the next line', function () {
  var r = SP.parse('Quotation #2026123099\nReference Description Qty Unit Price Subtotal Tax Total (incl tax)\nSPRAYPAINT-\nVDH Dark Hickory Shaker 1 $49.56 $32.21 $32.21 $0.00 $32.21\nRTA Cabinets\nTotals\nSubtotal $32.21\nTotal $32.21');
  eq(r.items.map(function (x) { return [x.sku, x.qty, x.unitCostCents, x.desc]; }), [['SPRAYPAINT-VDH', 1, 3221, 'Dark Hickory Shaker · RTA Cabinets']]);
  eq([r.check.matches, r.problems.length], [true, 0]);
});

test('a leftover price row is never folded into the line before it: it comes in as "Check this SKU" with its price, and is reported', function () {
  /* the 2.19.0 failure, with a SKU the reader can't recognize at all */
  var r = SP.parse(BD.PDFJS.replace('SPRAYPAINT- SPRAYPAINT-VDH', 'SPRAY'));
  eq(r.items.length, 14);
  eq([r.items[8].sku, r.items[8].qty, r.items[8].unitCostCents], ['WF342-VDH', 1, 3609]);
  eq([r.items[9].sku, r.items[9].qty, r.items[9].unitCostCents, r.items[9].check], ['CHECK SKU', 1, 3221, true]);
  eq(SP.toLines(r)[9].check, true);
  eq(r.check.matches, true);
  ok(r.problems.some(function (p) { return /Check this SKU/.test(p) && /\$32\.21/.test(p) && /WF342-VDH/.test(p); }), r.problems.join(' | '));
});

test('a short read: the add button is a deliberate "Add N lines anyway ($X short)"; a matching read just adds', function () {
  eq(SP.addLabel(13, 376681, 379902), { anyway: true, label: 'Add 13 lines anyway ($32.21 short)' });
  eq(SP.addLabel(2, 10500, 10000), { anyway: true, label: 'Add 2 lines anyway ($5.00 over)' });
  eq(SP.addLabel(14, 379902, 379902), { anyway: false, label: 'Add these 14 lines to the project' });
  eq(SP.addLabel(1, 3221, null), { anyway: false, label: 'Add this line to the project' });
  eq(SP.addLabel(1, 3000, 3221).label, 'Add 1 line anyway ($2.21 short)');
});

console.log('supplierpdf.test.js\n' + results.join('\n'));
console.log((results.length - failed) + ' passed, ' + failed + ' failed');
if (isNode && failed) process.exit(1);
