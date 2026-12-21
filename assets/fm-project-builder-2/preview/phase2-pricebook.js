/*
 * Phase 2 preview · Company → Price book (window.P2PriceBook). Uses FMPriceBook. HANDOFF §48.
 *   The team's markups by kind of cabinet or part, special SKUs, and the target and minimum margins. Each kind starts from a
 *   suggested markup and shows what past jobs actually sold it at; the team sets the real number (Full access), and the page
 *   counts how many kinds are done. New estimate lines take these markups; Review checks lines and margins against them.
 */
(function () {
  'use strict';
  var PB = window.FMPriceBook;
  function saved(c) { return (c.store.settings ? c.store.settings() : {}).priceBook || {}; }
  function U(c) { return c.ui.pb || (c.ui.pb = { sku: '', mk: '', note: '' }); }
  function disc() { return window.P2Flows ? window.P2Flows.DEFAULTS.discountPctOfCost : 12; }

  /* Past jobs to learn from: every job's estimate lines, plus the two builder orders priced in the old tool. */
  function pastSets(c) {
    var sets = [], seen = {};
    function add(name, lines) { if (lines && lines.length) sets.push({ name: name, lines: lines }); }
    var W = window.FM_WILLOW_ORDER; if (W && W.models) Object.keys(W.models).forEach(function (k) { add('Willow Creek ' + (W.models[k].name || k), W.models[k].lines); seen['Willow Creek'] = 1; });
    var B = window.FM_BRADDY_ORDER; if (B && B.model) { add('Braddy, Penrose', B.model.lines); seen.Braddy = 1; }
    c.store.jobs().forEach(function (j) { (j.models || []).forEach(function (m) { if ((m.lines || []).length) add((j.projectName || j.customer || j.jobCode) + (j.models.length > 1 ? ' ' + m.name : ''), m.lines); }); });
    return sets;
  }

  function page(c) {
    var esc = c.esc, u = U(c), can = c.me().access === 'full', dis = can ? '' : ' disabled', b = PB.book(saved(c)), pr = PB.progress(b), L = PB.learn(pastSets(c)), d = disc();
    var head = '<div class="p2-between"><div><h1 class="fmp1-h p2-h1">Price book</h1><p class="p2-sub">The markup for each kind of cabinet and part, and the margin we aim for. New estimate lines use these markups, and each estimate\'s Review checks against them.</p></div>' +
      '<span class="pb-progress' + (pr.complete ? ' is-done' : '') + '"><b>' + pr.done + ' of ' + pr.all + '</b> kinds set by the team</span></div>';
    var note = pr.complete ? '' : '<div class="fmp1-note fmp1-note--info p2-small"><span><b>To finish the price book:</b> for each kind, look at what past jobs sold it at, enter the markup you want going forward, or press Keep to confirm the suggestion. Lines already on a job keep their markup.</span></div>';

    var margins = '<div class="fmp1-card p2-pad pb-margins"><h2 class="fmp1-h pb-h">Margins</h2><div class="pb-mgrid">' +
      '<label class="p2-fld"><span>Target margin %</span><input class="fmp1-input" inputmode="decimal" data-pbt value="' + b.targetMarginPct + '"' + dis + '><span class="p2-small fmp1-faint">What we aim for. ' + PB.markupForMargin(b.targetMarginPct, d) + '% markup at the usual ' + d + '% manufacturer discount.</span></label>' +
      '<label class="p2-fld"><span>Minimum margin %</span><input class="fmp1-input" inputmode="decimal" data-pbm value="' + b.minMarginPct + '"' + dis + '><span class="p2-small fmp1-faint">A line under this is flagged on Review. ' + PB.markupForMargin(b.minMarginPct, d) + '% markup.</span></label></div>' +
      (can ? '<button class="fmp1-btn fmp1-btn--quiet" data-pballtarget>Set every cabinet kind to the ' + b.targetMarginPct + '% target (' + PB.markupForMargin(b.targetMarginPct, d) + '% markup)</button>' : '') + '</div>';

    var groups = ['Cabinets', 'Parts', 'Other'].map(function (g) {
      var rows = PB.CATEGORIES.filter(function (k) { return k.group === g; }).map(function (k) {
        var cat = b.categories[k.key], seen = L.kinds[k.key], m = PB.marginForMarkup(cat.markupPct, d);
        var past = seen ? '<b>' + seen.typical + '%</b> typical' + (seen.min !== seen.max ? ', ' + seen.min + '–' + seen.max + '%' : '') + '<br><span class="fmp1-faint">' + seen.lines + ' line' + (seen.lines > 1 ? 's' : '') + ' on ' + seen.jobs.length + ' job' + (seen.jobs.length > 1 ? 's' : '') + ': ' + seen.spread.slice(0, 4).map(function (s) { return s.pct + '% ×' + s.lines; }).join(', ') + '</span>' : '<span class="fmp1-faint">Not on past jobs yet</span>';
        return '<tr class="' + (cat.set ? 'is-set' : '') + '"><td><b>' + esc(k.label) + '</b><br><span class="p2-small fmp1-faint">' + esc(k.eg) + '</span></td>' +
          '<td class="r"><input class="fmp1-input pb-mk" inputmode="decimal" data-pbcat="' + k.key + '" value="' + cat.markupPct + '" aria-label="' + esc(k.label) + ' markup %"' + dis + '></td>' +
          '<td class="r">' + (m == null ? '—' : m + '%') + '</td><td class="p2-small">' + past + '</td>' +
          '<td>' + (cat.set ? '<span class="fmp1-pill fmp1-pill--good">Set</span>' : '<span class="fmp1-pill fmp1-pill--proposed">Suggested</span>' + (can ? ' <button class="p2-linkbtn" data-pbkeep="' + k.key + '">Keep ' + cat.markupPct + '%</button>' : '')) + '</td></tr>';
      }).join('');
      return '<h3 class="es-mh">' + g + '</h3><div class="fmp1-table-wrap"><table class="fmp1-table p2-table pb-table"><thead><tr><th>Kind</th><th class="r">Markup %</th><th class="r">Margin</th><th>Past jobs sold it at</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    }).join('');

    var skus = Object.keys(b.skus).sort(), atCost = L.atCost.filter(function (k) { return !b.skus[k]; });
    var special = '<div class="fmp1-card p2-pad"><h2 class="fmp1-h pb-h">Items with their own markup</h2><p class="p2-small fmp1-muted">An item code (SKU, the manufacturer\'s part number) listed here keeps its own markup, whatever its kind. Enter it without the color (PWB18K, not PWB18K-VDH).</p>' +
      (skus.length ? '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>Item code (SKU)</th><th class="r">Markup %</th><th>Note</th><th></th></tr></thead><tbody>' + skus.map(function (k) {
        return '<tr><td class="fmp1-code">' + esc(k) + '</td><td class="r">' + b.skus[k].markupPct + '%</td><td class="p2-small">' + esc(b.skus[k].note || '') + '</td><td>' + (can ? '<button class="p2-linkbtn" data-pbskurm="' + esc(k) + '">Remove</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="p2-small fmp1-faint">None yet.</p>') +
      (atCost.length && can ? '<p class="p2-small">Sold at cost on past jobs: ' + atCost.map(function (k) { return '<button class="p2-linkbtn" data-pbatcost="' + esc(k) + '">' + esc(k) + ' at 0%</button>'; }).join(' ') + '</p>' : '') +
      (can ? '<div class="p2-form"><label class="p2-fld"><span>Item code (SKU)</span><input class="fmp1-input" data-pbf="sku" value="' + esc(u.sku) + '" placeholder="PWB18K"></label><label class="p2-fld" style="max-width:120px"><span>Markup %</span><input class="fmp1-input" inputmode="decimal" data-pbf="mk" value="' + esc(u.mk) + '"></label>' +
        '<label class="p2-fld" style="flex:1"><span>Note (optional)</span><input class="fmp1-input" data-pbf="note" value="' + esc(u.note) + '" placeholder="Sold at cost"></label><button class="fmp1-btn" data-pbskuadd>Add item</button></div>' : '') + '</div>';

    var msg = (u.err ? '<p class="p2-small" role="alert" style="color:var(--fmp1-alert-ink)">' + esc(u.err) + '</p>' : '') + (u.msg ? '<p class="p2-small p2-ok" role="status">' + esc(u.msg) + '</p>' : '');
    var who = b.updatedBy ? '<p class="p2-small fmp1-faint">Last changed by ' + esc(b.updatedBy) + (b.updatedAt ? ' on ' + c.longDate(String(b.updatedAt).slice(0, 10)) : '') + '. Every change is in the activity log.</p>' : '';
    return head + note + msg + (can ? '' : '<p class="p2-small fmp1-muted">Only someone with Full access can change the price book.</p>') + margins +
      '<div class="fmp1-card p2-pad"><h2 class="fmp1-h pb-h">Markup by kind</h2><p class="p2-small fmp1-muted">The kind comes from the item code (SKU). Margin is at the usual ' + d + '% manufacturer discount, before overhead (G&amp;A, the shop\'s general costs).</p>' + groups + '</div>' + special + who;
  }

  function save(c, ch) {
    var u = U(c); ch.discountPct = disc();
    var r = PB.change(saved(c), ch, c.me(), new Date().toISOString());
    if (!r.ok) { u.err = r.error; u.msg = null; c.render(); return true; }
    var s = c.store.saveSetting('priceBook', { book: r.saved, text: r.text }, c.me(), new Date().toISOString());
    if (!s.ok) { u.err = s.error; u.msg = null; } else { u.err = null; u.msg = r.text; }
    c.render(); return true;
  }
  function here() { return /^#\/pricebook/.test(location.hash); }
  function click(c, t) {
    if (!here()) return false;
    var d = t.dataset, u = U(c), b;
    if (d.pbkeep) { b = PB.book(saved(c)); return save(c, { category: { key: d.pbkeep, markupPct: b.categories[d.pbkeep].markupPct } }); }
    if (t.hasAttribute('data-pballtarget')) return save(c, { allToTarget: true });
    if (d.pbskurm) return save(c, { sku: { sku: d.pbskurm, markupPct: '' } });
    if (d.pbatcost) return save(c, { sku: { sku: d.pbatcost, markupPct: 0, note: 'Sold at cost on past jobs' } });
    if (t.hasAttribute('data-pbskuadd')) { var r = save(c, { sku: { sku: u.sku, markupPct: u.mk, note: u.note } }); if (!u.err) { u.sku = ''; u.mk = ''; u.note = ''; c.render(); } return r; }
    return false;
  }
  function input(c, e) {
    if (!here()) return false;
    var el = e.target, u = U(c);
    if (el.dataset.pbf) { u[el.dataset.pbf] = el.value; return true; }
    return false;
  }
  function change(c, e) {
    if (!here()) return false;
    var el = e.target, d = el.dataset;
    if (d.pbcat) return save(c, { category: { key: d.pbcat, markupPct: el.value } });
    if (el.hasAttribute('data-pbt')) return save(c, { targetMarginPct: el.value });
    if (el.hasAttribute('data-pbm')) return save(c, { minMarginPct: el.value });
    return input(c, e);
  }
  function progress(c) { return PB.progress(PB.book(saved(c))); }

  window.P2PriceBook = { page: page, click: click, input: input, change: change, saved: saved, progress: progress, pastSets: pastSets };
  if (window.P2) window.P2.render();
})();
