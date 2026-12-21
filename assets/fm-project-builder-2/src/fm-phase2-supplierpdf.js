/*
 * Fremont Makers · Project Builder · Phase 2 · Reading a supplier PDF (FMSupplierPdf)
 * Version 1.2.0. Pure functions: no DOM, storage, network or clock. UMD: window.FMSupplierPdf in a browser.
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
 * 1.2.0 (2.19.1): a SKU that wraps onto two lines (SPRAYPAINT- / VDH) is joined, the supplier's page footer is ignored, prices are paired
 *   one group per item, and a price row with no SKU comes in as a "Check this SKU" line (check: true) instead of being folded or dropped.
 *   Quotation descriptions read "Dark Hickory Shaker · RTA Cabinets" (no "Type:" label).
 *
 * Returns the items, any fees, the order number and the order totals, and checks the items add up to the subtotal.
 * HANDOFF §40.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FMSupplierPdf = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var VERSION = '1.2.0';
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
  /* 1.2.0 (2.19.1): Braddy Builders, Delilah House (Quotation #2026123018, Dec 17, 2026) read 13 of its 14 lines.
   *   - A SKU too wide for the Reference column wraps: "SPRAYPAINT- SPRAYPAINT-VDH" / "VDH Dark Hickory Shaker 1 …" (pdf.js), or
   *     "SPRAYPAINT-" / "VDH" / "SPRAYPAINT-VDH" (PDFKit). The broken piece is joined back into one SKU.
   *   - The supplier footer on every page (Address: 4527 Arnold Avenue…, Phone:, Email us:) is not part of any line.
   *   - Prices are paired by count: every item has one price group (subtotal, tax, total, with its unit price and quantity).
   *     A block with more price groups than items never folds the extra into the line before it: when items earlier on the page
   *     have no prices of their own (PDFKit puts all of a page's prices after its items) they take them in order; anything left
   *     over comes in as a "Check this SKU" line with its price filled in, and is reported.
   */
  var FOOTER = /^(address\s*:\s*\d|phone\s*:|e-?mail(\s+us)?\s*:)/i;
  var PART = /^[A-Z0-9][A-Z0-9.()\/]*-$/;                        // SPRAYPAINT- : the first half of a wrapped SKU
  function prepQuotation(lines) {
    var out = lines.filter(function (l) { return !FOOTER.test(l); });
    for (var i = 0; i < out.length; i++) {
      var w = out[i].split(' '), first = w[0].toUpperCase();
      if (!PART.test(first) || QSKU.test(first)) continue;
      var whole = w.slice(1).map(function (t) { return t.toUpperCase(); }).filter(function (t) { return t.indexOf(first) === 0 && t.length > first.length && QSKU.test(t); })[0];
      var frag = null;
      if (whole) { frag = whole.slice(first.length); out[i] = [whole].concat(w.slice(1)).join(' '); }
      else if (out[i + 1] != null) {
        var nw = out[i + 1].split(' '), joined = first + nw[0].toUpperCase();
        if (QSKU.test(joined)) { out[i] = [joined].concat(w.slice(1)).join(' '); out[i + 1] = nw.slice(1).join(' '); }
      }
      if (frag) for (var k = i + 1; k < out.length && k <= i + 4; k++) {   // drop the wrapped piece ("VDH") where pdf.js left it
        var kw = out[k].split(' ');
        if (QSKU.test(kw[0].toUpperCase())) break;
        if (kw[0].toUpperCase() === frag) { out[k] = kw.slice(1).join(' '); break; }
      }
    }
    return out.filter(Boolean);
  }
  /* The price groups in a block, in order: three amounts in a row where subtotal + tax = total (tax at most 15% of the subtotal). */
  function anchorsOf(all) {
    var out = [];
    for (var k = 0; k + 2 < all.length; k++) {
      var a = all[k], b = all[k + 1], z = all[k + 2];
      if (a > 0 && b <= a * 0.15 && Math.abs(a + b - z) <= 1) { out.push({ idx: k, sub: a }); k += 2; }
    }
    return out;
  }
  /* One price group per anchor: the unit price is the nearest amount that isn't part of an anchor and fits quantity × unit = subtotal. */
  function groupsOf(all, anchors, qtys) {
    var used = {}; anchors.forEach(function (an) { used[an.idx] = used[an.idx + 1] = used[an.idx + 2] = true; });
    return anchors.map(function (an) {
      var best = null;
      for (var k = 0; k < all.length; k++) {
        if (used[k] || !(all[k] > 0)) continue;
        for (var qi = 0; qi < qtys.length; qi++) {
          if (Math.abs(all[k] * qtys[qi] - an.sub) <= 2) { var d = Math.abs(k - an.idx); if (!best || d < best.d) best = { d: d, k: k, qty: qtys[qi] }; break; }
        }
      }
      if (best) { used[best.k] = true; return { qty: best.qty, unit: all[best.k], sub: an.sub }; }
      return qtys.indexOf(1) >= 0 ? { qty: 1, unit: an.sub, sub: an.sub } : null;
    });
  }
  function parseQuotation(lines, problems) {
    var items = [], blocks = [], cur = null;
    lines = prepQuotation(lines);
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], first = L.split(' ')[0].toUpperCase();
      if (/^totals?\b/i.test(L) || /^(subtotal|discount|tax|shipping|total)\b[^$]*\$/i.test(L)) { cur = null; if (/^totals?\b/i.test(L)) break; continue; }
      if (QSKU.test(first)) {
        if (cur && cur.sku === first && !moneys(cur.text.join(' ')).length) { cur.text.push(L); continue; }   // the Description column repeats the SKU
        cur = { sku: first, text: [L] }; blocks.push(cur); continue;
      }
      if (cur) cur.text.push(L);
    }
    function describe(b) {
      var words = b.text.join(' ').replace(MONEY, ' ').split(' ').filter(function (w) { return w && w.toUpperCase() !== b.sku && !/^\d{1,3}$/.test(w); }), type = '';
      var joined = words.join(' ').replace(/\bRTA Cabinets?\b/i, function (t) { type = t; return ''; }).replace(/\s+/g, ' ').trim();
      return [joined, type].filter(Boolean).join(' · ');
    }
    function qtysOf(b) {
      return b.text.join(' ').replace(MONEY, ' ').split(' ').filter(function (w) { return w && w.toUpperCase() !== b.sku && /^\d{1,3}$/.test(w); }).map(Number).filter(function (n) { return n > 0; });
    }
    /* The 2.17.4 reader for a block with one item: the one pair of amounts where quantity × unit = subtotal. */
    function pickOne(b) {
      var m = moneys(b.text.join(' ')).filter(function (c) { return c > 0; }), qtys = qtysOf(b), pick = null;
      qtys.some(function (q) {
        for (var a = 0; a < m.length; a++) for (var z = 0; z < m.length; z++) {
          if (a !== z && Math.abs(m[a] * q - m[z]) <= 2) { pick = { qty: q, unit: m[a], sub: m[z] }; return true; }
        }
        return false;
      });
      return pick;
    }
    function add(b, g) { b.priced = true; items.push({ sku: b.sku, name: b.sku, desc: describe(b), qty: g.qty, unitCostCents: g.unit, subtotalCents: g.sub, isSku: true, block: b }); }
    var waiting = [];   // items above with no prices of their own yet
    blocks.forEach(function (b) {
      var all = moneys(b.text.join(' ')), anchors = anchorsOf(all);
      if (!all.length) { waiting.push(b); return; }
      if (anchors.length < 2) {
        var p = pickOne(b);
        if (p) add(b, p); else problems.push('Couldn\'t read the quantity and price for ' + b.sku + '. Check it against the PDF.');
        waiting.forEach(function (w) { problems.push('Couldn\'t read the quantity and price for ' + w.sku + '. Check it against the PDF.'); });
        waiting = []; return;
      }
      var groups = groupsOf(all, anchors, qtysOf(b)), owners = waiting.concat([b]), extra = [];
      if (groups.length === owners.length) owners.forEach(function (o, gi) { if (groups[gi]) add(o, groups[gi]); else problems.push('Couldn\'t read the quantity and price for ' + o.sku + '. Check it against the PDF.'); });
      else {
        waiting.forEach(function (w) { problems.push('Couldn\'t read the quantity and price for ' + w.sku + '. Check it against the PDF.'); });
        if (groups[0]) add(b, groups[0]); else problems.push('Couldn\'t read the quantity and price for ' + b.sku + '. Check it against the PDF.');
        extra = groups.slice(1);
      }
      extra.forEach(function (g) {
        if (!g) return;
        items.push({ sku: 'CHECK SKU', name: 'Check this SKU', desc: 'price row with no SKU read, after ' + b.sku, qty: g.qty, unitCostCents: g.unit, subtotalCents: g.sub, isSku: false, check: true });
        problems.push('A price row (' + g.qty + ' × $' + (g.unit / 100).toFixed(2) + ') had no SKU read next to it, after ' + b.sku + '. It\'s in the list as "Check this SKU": find it on the PDF and correct the SKU.');
      });
      waiting = [];
    });
    waiting.forEach(function (w) { problems.push('Couldn\'t read the quantity and price for ' + w.sku + '. Check it against the PDF.'); });
    items.forEach(function (x) { delete x.block; });
    /* keep the PDF's order (a PDFKit page's priced-later items are added in order already) */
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
  function toLines(res) { return res.items.map(function (x) { var l = { sku: x.sku, desc: x.isSku ? x.desc : x.desc ? x.name + ' · ' + x.desc : x.name, qty: x.qty, unitCostCents: x.unitCostCents }; if (x.check) l.check = true; return l; }); }

  /* 2.19.1: the review's add button. When the lines read don't add up to the PDF's subtotal, adding is a deliberate choice that
     names the gap: "Add 13 lines anyway ($32.21 short)". n: lines to add; readCents: what they add up to; pdfCents: the PDF's subtotal or null. */
  function addLabel(n, readCents, pdfCents) {
    var gap = pdfCents == null ? 0 : pdfCents - readCents;
    if (pdfCents != null && Math.abs(gap) > 2) return { anyway: true, label: 'Add ' + n + ' line' + (n === 1 ? '' : 's') + ' anyway ($' + (Math.abs(gap) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (gap > 0 ? ' short)' : ' over)') };
    return { anyway: false, label: 'Add ' + (n === 1 ? 'this line' : 'these ' + n + ' lines') + ' to the project' };
  }

  return { VERSION: VERSION, parse: parse, toLines: toLines, addLabel: addLabel };
}));
