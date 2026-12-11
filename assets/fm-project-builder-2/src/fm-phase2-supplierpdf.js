/*
 * Fremont Makers · Project Builder · Phase 2 · Reading a supplier PDF (FMSupplierPdf)
 * Version 1.1.0. Pure functions: no DOM, storage, network or clock. UMD: window.FMSupplierPdf in a browser.
 *
 * Owner, Nov 19: "The attached PDF is uploaded … but it won't add the SKUs in." The Wholesale Cabinets order PDFs the team
 * gets are often pictures of the page (no text inside), so the page reads the text first (pdf.js) and, when there's none,
 * recognizes it (OCR, tesseract.js) in the browser. Either way the text comes here as lines, and this turns it into items:
 *
 *   VDC42RS-VDH Quantity Price Subtotal          ← an item: its SKU (or its name, for moldings and other products)
 *   Dark Hickory Shaker 1 $707.92 $707.92        ← color, quantity, unit price, subtotal
 *   Type : RTA Cabinets / Size : 96"W|3/4"H…     ← optional details
 *   SHIPPING FEE Quantity Price Subtotal / 185 $1.00 $185.00   ← a fee, not a product
 *   Subtotal $1,600.44 · Discount $80.02 · Tax $132.28 · Shipping $0.00 · Total $1,652.70
 *
 * 1.1.0 (2.17.4): also reads a Wholesale Cabinets QUOTATION, which is a table (Reference | Description | Qty | Unit Price | Subtotal | Tax | Total)
 *   with the list price struck through above the price you pay. The price you pay is the cost; SKUs with no digit (OCM-UMO) or that start with one (3DB24-UMO) count.
 *
 * Returns the items, any fees, the order number and the order totals, and checks the items add up to the subtotal.
 * HANDOFF §40.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FMSupplierPdf = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var VERSION = '1.1.0';
  var SKU = /^[A-Z]{1,6}\d{1,5}[A-Z0-9.\/]*(?:-[A-Z0-9.]+)*$/;   // B24-SBW, VDC42RS-VDH, FP9624-1.5-VDH, WC362424-VDH
  var FEES = /\b(shipping|freight|delivery|fuel|handling|lift ?gate)\b.*\b(fee|charge)?/i;
  var MONEY = /\$\s?([\d,]+\.\d{2})/g;

  function cents(s) { return Math.round(parseFloat(String(s).replace(/[$,\s]/g, '')) * 100); }
  function clean(s) { return String(s || '').replace(/[|~_=]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* OCR leaves bits in front of an item's name ("=)", "es", "wu"): drop short lowercase or symbol tokens at the start. */
  function stripLead(s) {
    var t = clean(s).split(' ');
    while (t.length > 1 && (t[0].length <= 3 && (/^[^A-Za-z0-9]+$/.test(t[0]) || /^[a-z]+\)?$/.test(t[0]) || /[^A-Za-z0-9-]/.test(t[0])))) t.shift();
    return t.join(' ');
  }
  function moneys(s) { var out = [], m; MONEY.lastIndex = 0; while ((m = MONEY.exec(s))) out.push(cents(m[1])); return out; }


  /* ---- A Wholesale Cabinets quotation (2.17.4) ---------------------------------------------------------------------------
   *   Quotation #2026113220 · Date : November 20, 2026
   *   Reference | Description | Qty | Unit Price | Subtotal | Tax | Total (incl tax)
   *   FPV4296-UMO | FPV4296-UMO / Moss Green Shaker / RTA Cabinets | 1 | $188.96 struck through, $122.82 | $122.82 | $0.00 | $122.82
   * pdf.js hands back the cells in an order that moves with the page (the struck-through price, the net price and the subtotal sit
   * on slightly different rows), so a line is read as a block (from its SKU to the next SKU) and the quantity and price are found by
   * arithmetic: the one pair of amounts where quantity × unit = subtotal. The list price never fits, so it is never the cost.
   */
  var QSKU = /^[A-Z0-9][A-Z0-9.()\/]*-[A-Z]{2,4}$/;            // FPV4296-UMO, OCM-UMO, 3DB24-UMO, W2436-UMO, B36-UMO
  function isQuotation(lines) {
    return lines.some(function (l) { return /\bquotation\s*#/i.test(l); }) || lines.some(function (l) { return /^reference\b.*\bqty\b.*\bunit price\b/i.test(l); });
  }
  function parseQuotation(lines, problems) {
    var items = [], blocks = [], cur = null;
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], first = L.split(' ')[0].toUpperCase();
      if (/^totals?\b/i.test(L) || /^(subtotal|discount|tax|shipping|total)\b[^$]*\$/i.test(L)) { cur = null; if (/^totals?\b/i.test(L)) break; continue; }
      if (QSKU.test(first)) { cur = { sku: first, text: [L] }; blocks.push(cur); continue; }
      if (cur) cur.text.push(L);
    }
    blocks.forEach(function (b) {
      var blob = b.text.join(' '), m = moneys(blob).filter(function (c) { return c > 0; });
      var rest = blob.replace(MONEY, ' ').split(' ').filter(function (w) { return w && w.toUpperCase() !== b.sku; });
      var qtys = rest.filter(function (w) { return /^\d{1,3}$/.test(w); }).map(Number).filter(function (n) { return n > 0; });
      var pick = null;
      qtys.some(function (q) {
        for (var a = 0; a < m.length; a++) for (var z = 0; z < m.length; z++) {
          if (a !== z && Math.abs(m[a] * q - m[z]) <= 2) { pick = { qty: q, unit: m[a], sub: m[z] }; return true; }
        }
        return false;
      });
      if (!pick) { problems.push('Couldn\'t read the quantity and price for ' + b.sku + '. Check it against the PDF.'); return; }
      var words = rest.filter(function (w) { return !/^\d{1,3}$/.test(w) && w.toUpperCase() !== b.sku; }), type = '';
      var joined = words.join(' ').replace(/\bRTA Cabinets?\b/i, function (t) { type = t; return ''; }).replace(/\s+/g, ' ').trim();
      items.push({ sku: b.sku, name: b.sku, desc: [joined, type && 'Type: ' + type].filter(Boolean).join(' · '), qty: pick.qty, unitCostCents: pick.unit, subtotalCents: pick.sub, isSku: true });
    });
    return items;
  }

  /*
   * text: the PDF's text (one string, lines separated by \n) or an array of lines.
   * Returns { items: [{ sku, name, desc, qty, unitCostCents, subtotalCents, isSku }], fees: [{ label, qty, amountCents }],
   *           orderNumber, orderDate, totals: { subtotal, discount, tax, shipping, total }, check: { itemsCents, matches }, problems[] }
   */
  function parse(text) {
    var lines = (Array.isArray(text) ? text : String(text || '').split(/\r?\n/)).map(clean).filter(Boolean);
    var items = [], fees = [], totals = {}, order = null, date = null, problems = [];
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      if (/order\s*#/i.test(L) && lines[i + 1]) { var on = /\b(\d{6,})\b/.exec(lines[i + 1]); if (on) order = on[1]; var od = /([A-Z][a-z]{2} \d{1,2}, \d{4})/.exec(lines[i + 1]); if (od) date = od[1]; }
      var qn = /\b(?:quotation|quote)\s*#\s*(\d{6,})/i.exec(L); if (qn) order = qn[1];
      var qd = /^date\s*:\s*([A-Z][a-z]+ \d{1,2}, \d{4})/i.exec(L); if (qd) date = qd[1];
      var tm = /^(subtotal|discount|tax|shipping|total)\b[^$]*\$\s?([\d,]+\.\d{2})/i.exec(L);
      if (tm && !/quantity/i.test(L)) { totals[tm[1].toLowerCase()] = cents(tm[2]); continue; }
      var head = /^(.*?)\bquantity\b.*\bprice\b/i.exec(L);
      if (!head) continue;
      var title = stripLead(head[1]), next = lines[i + 1] || '', m = moneys(next);
      var qm = /(?:^|\s)(\d{1,4})\s+\$/.exec(next), qty = qm ? +qm[1] : null;
      if (!title || qty == null || !m.length) { problems.push('Couldn\'t read the line for "' + (title || L) + '".'); continue; }
      var desc = clean(next.slice(0, qm.index)), details = [];
      for (var k = i + 2; k < lines.length && k < i + 5; k++) { if (/^(type|size|color|finish)\s*:/i.test(lines[k])) details.push(clean(lines[k]).replace(/\s*:\s*/, ': ')); else break; }
      var unit = m[0], sub = m[1] != null ? m[1] : unit * qty;
      if (Math.abs(unit * qty - sub) > 2) problems.push(title + ': ' + qty + ' × $' + (unit / 100).toFixed(2) + ' doesn\'t match the subtotal $' + (sub / 100).toFixed(2) + '. Check the quantity.');
      var code = title.split(' ')[0].toUpperCase(), isSku = SKU.test(code) && /\d/.test(code);
      if (!isSku && FEES.test(title)) { fees.push({ label: title.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }).replace(/\B\w+/g, function (w) { return w.toLowerCase(); }), qty: qty, amountCents: sub }); continue; }
      items.push({ sku: isSku ? code : (desc ? title + ' (' + desc + ')' : title), name: title,   // same molding in two colors stays two lines
                   desc: [desc].concat(details).filter(Boolean).join(' · '), qty: qty, unitCostCents: unit, subtotalCents: sub, isSku: isSku });
    }
    if (!items.length && isQuotation(lines)) items = parseQuotation(lines, problems);
    var itemsCents = items.reduce(function (t, x) { return t + x.subtotalCents; }, 0) + fees.reduce(function (t, x) { return t + x.amountCents; }, 0);
    var matches = totals.subtotal == null ? null : Math.abs(itemsCents - totals.subtotal) <= 2;
    if (matches === false) problems.push('The lines read add up to $' + (itemsCents / 100).toFixed(2) + ' but the PDF\'s subtotal is $' + (totals.subtotal / 100).toFixed(2) + '. Check the lines against the PDF.');
    if (!items.length && !fees.length) problems.push('No items were found in this PDF.');
    return { items: items, fees: fees, orderNumber: order, orderDate: date, totals: totals, check: { itemsCents: itemsCents, matches: matches }, problems: problems };
  }

  /* As lines for a quote or change order: { sku, desc, qty, unitCostCents }. Products without a SKU keep their name as the code. */
  function toLines(res) { return res.items.map(function (x) { return { sku: x.sku, desc: x.isSku ? x.desc : x.desc ? x.name + ' · ' + x.desc : x.name, qty: x.qty, unitCostCents: x.unitCostCents }; }); }

  return { VERSION: VERSION, parse: parse, toLines: toLines };
}));
