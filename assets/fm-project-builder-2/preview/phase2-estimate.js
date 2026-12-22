/*
 * Phase 2 preview · the Estimate tab, step by step (window.P2Estimate). Uses FMEstimate (src/fm-phase2-estimate.js).
 *   1 Cabinets → 2 Assembly and delivery → 3 Extras and discounts → 4 Review and approve, with the running total on top.
 *   Editing is open while the job is a quote that isn't out for signature. HANDOFF §37.
 */
(function () {
  'use strict';
  var ES = window.FMEstimate, CO = window.FMChangeOrder, K = window.FMContract, EL = window.FMElev;
  var PRESETS = [['Hardware (pulls and knobs)', 'product'], ['Crown molding', 'product'], ['Freight', 'other'], ['Install', 'labor'], ['Sale or discount', 'discount']];

  function open(j) { return j.stage === 'quote' && !(j.esign && K.isQuoteFrozen(j.esign.state)) && !j.testVoid; }   // nothing has gone out for signature
  function locked(j) { return open(j) && ES.status(j).key === 'approved'; }                                       // approved: this version is locked in (2.19.0)
  function editable(j) { return open(j) && !locked(j); }
  function U(c, j) { var u = c.ui.est; if (!u || u.job !== j.jobCode) u = c.ui.est = { job: j.jobCode, step: 0, model: 0 }; return u; }
  function toCents(v) { var n = parseFloat(String(v).replace(/[$,\s]/g, '')); return isNaN(n) ? NaN : Math.round(n * 100); }
  function save(c, j, log, fn) {
    c.store.update(j.jobCode, function (x) { fn(x); window.P2Flows.reprice(x); return x; }, log, c.me().name);
  }
  /* elevations against the estimate, for Review (model by model) */
  function recFor(j) {
    var E = j.elevations; if (!E || !EL || !(E.rooms || []).length) return null;
    var rows = [], single = (j.models || []).length === 1;
    (j.models || []).forEach(function (m) {
      var rooms = E.rooms.filter(function (r) { return single || r.set === m.name; }); if (!rooms.length) return;
      var sizes = EL.sizesFromLines(m.lines || []); Object.keys(E.sizes || {}).forEach(function (k) { sizes[k] = E.sizes[k]; });
      EL.reconcile(m.lines || [], rooms, sizes).rows.forEach(function (r) { rows.push(r); });
    });
    return { rows: rows, drawn: rows.some(function (r) { return r.placed > 0; }) };
  }
  function known(j) {
    var out = {};
    function put(l) { var c = l.unitCostCents; if (l.sku && c > 0) out[String(l.sku).toUpperCase()] = { sku: l.sku, desc: l.desc, unitCostCents: c }; }
    (window.P2Flows.samplePdfs ? window.P2Flows.samplePdfs() : []).forEach(function (p) { p.lines.forEach(put); });
    (j.models || []).forEach(function (m) { (m.lines || []).forEach(put); });
    return out;
  }

  /* ---------- the tab ---------- */
  function render(c, j) {
    var esc = c.esc, $f = c.money, u = U(c, j), ed = editable(j), t = ES.totals(j), st = ES.status(j);
    if (/\/estimate\/review$/.test(location.hash)) { u.step = 3; history.replaceState(null, '', location.hash.replace(/\/review$/, '')); }   // links that mean "approve it" open Review
    var tone = st.key === 'approved' ? 'fmp1-pill--good' : st.key === 'changed' ? 'fmp1-pill--alert' : 'fmp1-pill--proposed';
    var bar = '<div class="fmp1-card p2-pad es-bar"><div class="es-total"><span class="fmp1-eyebrow">Estimate total</span><b>' + $f(t.totalCents) + '</b>' +
      '<span class="p2-small fmp1-faint">' + t.lineCount + ' cabinet line' + (t.lineCount === 1 ? '' : 's') + (t.models.length > 1 ? ' · ' + t.models.length + ' models' : '') + (t.extras.rows.length ? ' · ' + t.extras.rows.length + ' extra' + (t.extras.rows.length > 1 ? 's' : '') : '') + t.extras.rows.filter(function (x) { return x.pct != null; }).map(function (x) { return ' · ' + esc(x.docLabel) + ' −' + $f(-x.amountCents); }).join('') + ' · tax ' + $f(t.taxCents) + (t.bid ? ' · priced by bid' : '') + '</span></div>' +
      '<span class="p2-row">' + (st.key === 'approved' ? '' : '<span class="fmp1-pill ' + tone + '">' + esc(st.label) + '</span>') + '</span></div>' + lockBar(c, j, st, t, u) +
      (locked(j) ? '' : '<nav class="es-steps" aria-label="Estimate steps">' + ES.STEPS.map(function (s, i) { return '<a href="#" data-esstep="' + i + '"' + (u.step === i ? ' aria-current="step"' : '') + '><span>' + (i + 1) + '</span> ' + esc(s) + '</a>'; }).join('') + '</nav>');
    if (!ed && !locked(j) && j.stage !== 'quote') bar += '<div class="fmp1-note fmp1-note--info p2-small"><span>This is the estimate as contracted. Changes after signing go through a change order.</span></div>';
    else if (!ed) bar += '<div class="fmp1-note fmp1-note--info p2-small"><span>The contract is out for signature, so the estimate is locked. Cancel the request on the Contract tab to change it.</span></div>';
    var gate = '';
    if (ES.needsDesignApproval(j) && u.step < 3) {
      gate = '<div class="fmp1-note fmp1-note--alert es-gate" role="status"><span><b>Design approval comes first.</b> This project started from a design. Get the customer\'s OK on the Elevations tab (Customer approved), then price it.</span>' +
        '<span class="p2-row"><a class="fmp1-btn fmp1-btn--primary" href="#/job/' + encodeURIComponent(j.jobCode) + '/elevations">Go to Elevations</a>' + (ed ? '<button class="fmp1-btn fmp1-btn--quiet" data-esskip>Price it anyway…</button>' : '') + '</span>' +
        (u.skip ? '<div class="p2-form" style="flex-basis:100%"><label class="p2-fld" style="flex:1"><span>Why price before approval? (logged)</span><input class="fmp1-input" data-esf="skipWhy" value="' + esc(u.skipWhy || '') + '" data-autofocus></label><button class="fmp1-btn" data-esskipgo>Price it anyway</button></div>' : '') + '</div>';
      if (!j.models || !t.lineCount) return bar + gate;
    }
    if (locked(j)) u.step = 3;   // a locked estimate opens on its Review, read-only
    var body = [step1, step2, step3, step4][u.step](c, j, u, ed, t);
    var nav = '<div class="p2-between es-nav"><button class="fmp1-btn fmp1-btn--quiet" data-esstep="' + Math.max(0, u.step - 1) + '"' + (u.step ? '' : ' disabled') + '>Back</button>' +
      (u.step < 3 ? '<button class="fmp1-btn fmp1-btn--primary" data-esstep="' + (u.step + 1) + '">Next: ' + esc(ES.STEPS[u.step + 1]) + '</button>' : '<span></span>') + '</div>';
    if (locked(j)) nav = '';   // the project header's "Next up" carries on to the contract
    return bar + gate + '<div class="fmp1-card p2-pad es-body">' + body + nav + '</div>';
  }

  /* Once there are lines: the two documents, always the same two buttons. When approved: the lock, obvious. */
  function lockBar(c, j, st, t, u) {
    var esc = c.esc, $f = c.money, a = st.approval, out = '';
    if (st.key === 'approved' && j.stage === 'quote') {
      var can = open(j);
      out += '<div class="es-lock" role="status"><span class="es-lock-i" aria-hidden="true">\uD83D\uDD12</span><div><b>Estimate v' + (a.version || 1) + ' approved and locked · ' + $f(a.totalCents) + '</b>' +
        '<span class="p2-small">Approved by ' + esc(a.by) + (a.at ? ' on ' + c.longDate(String(a.at).slice(0, 10)) : '') + '. The contract is built from exactly this version.' + (can ? '' : ' It is out for signature, so it stays locked.') + '</span></div>' +
        (can && !u.unlock ? '<button class="fmp1-btn fmp1-btn--quiet" data-esunlock>Unlock to edit</button>' : '') + '</div>' +
        (can && u.unlock ? '<div class="fmp1-note fmp1-note--alert es-unlock" role="alert"><span><b>Unlock this estimate?</b> The approval is removed and the next one is v' + ((a.version || 1) + 1) + '. Nothing has been sent to the customer.</span><span class="p2-row"><button class="fmp1-btn" data-esunlockgo>Yes, unlock it</button><button class="fmp1-btn fmp1-btn--quiet" data-esunlockno>Keep it locked</button></span></div>' : '');
    }
    if (t.lineCount) out += '<div class="es-docs p2-row" role="group" aria-label="Estimate documents"><button class="fmp1-btn" data-esdoc="internal" title="Our numbers: cost, markup and margin. Team only.">Internal estimate</button><button class="fmp1-btn" data-esdoc="customer" title="What the customer sees: no markup, no margin.">Customer estimate</button></div>';
    return out;
  }
  /* Customer estimate: the same quote pages the contract packet carries (no cost, markup or margin). */
  function customerSheet(c, j) {
    var pages = window.P2Flows && window.P2Flows.quotesFor ? window.P2Flows.quotesFor(j) : [];
    return pages.length ? pages.join('') : '<p class="p2-empty">There\'s nothing priced to show yet.</p>';
  }

  function step1(c, j, u, ed, t) {
    var esc = c.esc, $f = c.money, models = j.models && j.models.length ? j.models : [{ name: j.projectName || 'Project', qty: 1, lines: [] }];
    var mi = Math.min(u.model, models.length - 1), m = models[mi], pm = t.models[mi];
    var tabs = models.length > 1 ? '<div class="p2-chips" role="group" aria-label="Model">' + models.map(function (x, i) { return '<button class="fmp1-btn" data-esmodel="' + i + '" aria-pressed="' + (i === mi) + '">' + esc(x.name) + (x.qty > 1 ? ' × ' + x.qty : '') + '</button>'; }).join('') + '</div>' : '';
    var rows = (m.lines || []).map(function (l, li) {
      var pl = pm && pm.priced ? pm.priced.lines[li] : null;
      return '<tr><td class="fmp1-code">' + esc(l.sku) + '</td><td>' + esc(l.desc || '') + '</td>' +
        '<td class="r">' + (ed ? '<span class="es-qty"><button class="fmp1-btn fmp1-btn--quiet" data-esq="' + mi + ':' + li + ':-1" aria-label="One fewer">−</button><b>' + l.qty + '</b><button class="fmp1-btn fmp1-btn--quiet" data-esq="' + mi + ':' + li + ':1" aria-label="One more">+</button></span>' : l.qty) + '</td>' +
        '<td class="r">' + $f(l.unitCostCents || 0) + '</td>' +
        '<td class="r">' + (ed && !l.noCharge ? '<input class="fmp1-input es-mk" inputmode="decimal" data-esmk="' + mi + ':' + li + '" value="' + l.markupPct + '" aria-label="Markup % for ' + esc(l.sku) + '">%' : (l.noCharge ? 'no charge' : l.markupPct + '%')) + '</td>' +
        '<td class="r"><b>' + (pl ? $f(pl.noCharge ? 0 : pl.totalCents) : '—') + '</b></td>' +
        '<td class="r">' + (ed ? '<button class="fmp1-btn fmp1-btn--quiet" data-esrm="' + mi + ':' + li + '" aria-label="Remove ' + esc(l.sku) + '">Remove</button>' : '') + '</td></tr>';
    }).join('');
    var add = ed ? '<div class="p2-row p2-wrap es-add"><button class="fmp1-btn" data-esaddopen>+ Add a cabinet</button>' +
      '<label class="fmp1-btn p2-filebtn">Upload SKUs<input type="file" data-esfile accept=".csv,.tsv,.txt,.pdf"></label><button class="fmp1-btn" data-espaste>Paste SKUs</button>' +
      '<label class="p2-fld" style="min-width:230px"><span>Or a supplier PDF on file</span><select class="fmp1-input" data-espdf><option value="">Choose a PDF…</option>' + (window.P2Flows.samplePdfs ? window.P2Flows.samplePdfs() : []).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>' : '';
    var A = u.addForm, form = A ? '<div class="p2-form"><b style="flex-basis:100%">Add a cabinet</b>' + fld('SKU', 'data-esa="sku" data-autofocus', A.sku) + fld('Description', 'data-esa="desc"', A.desc) + fld('Qty', 'data-esa="qty" inputmode="numeric"', A.qty) + fld('Unit cost ($)', 'data-esa="cost" inputmode="decimal"', A.cost) +
      '<button class="fmp1-btn fmp1-btn--primary" data-esaddsave>Add</button><button class="fmp1-btn fmp1-btn--quiet" data-esaddcancel>Cancel</button>' + (A.error ? '<span class="p2-small" role="alert" style="color:var(--fmp1-alert-ink);flex-basis:100%">' + esc(A.error) + '</span>' : '') + '</div>' : '';
    var paste = u.paste ? '<div class="p2-form"><label class="p2-fld" style="flex:1 1 100%"><span>One cabinet per line with its quantity: "W3042-SBW 2" or "2 x DC224". Rows copied from a spreadsheet work too.</span><textarea class="fmp1-input p2-co-paste" rows="5" data-esf="pasteText" data-autofocus>' + esc(u.pasteText || '') + '</textarea></label><button class="fmp1-btn fmp1-btn--primary" data-espasteadd>Add these</button><button class="fmp1-btn fmp1-btn--quiet" data-espaste>Cancel</button></div>' : '';
    var note = u.note ? '<div class="fmp1-note fmp1-note--' + (u.note.missing && u.note.missing.length ? 'alert' : 'good') + ' p2-small" role="status"><span>' + esc(u.note.text) + '</span>' +
      (u.note.missing && u.note.missing.length ? '<ul class="p2-small" style="flex-basis:100%;margin:4px 0 0">' + u.note.missing.map(function (x, i) { return '<li><span class="fmp1-code">' + esc(x.sku) + '</span> ×' + x.qty + ' needs a unit cost <button class="p2-linkbtn" data-esaddsku="' + i + '">Add with a cost</button></li>'; }).join('') + '</ul>' : '') +
      ' <button class="fmp1-btn fmp1-btn--quiet" data-esnoteok>OK</button></div>' : '';
    return '<h2 class="fmp1-h es-h">1. Cabinets</h2><p class="p2-small fmp1-muted">The SKUs from the supplier, with this job\'s markup. Change a quantity or a line\'s markup here; costs come from the supplier PDF.</p>' + tabs + add + paste + form + note +
      (rows ? '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table es-lines"><thead><tr><th>SKU</th><th>Description</th><th class="r">Qty</th><th class="r">Unit cost</th><th class="r">Markup</th><th class="r">Price</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' :
        '<p class="p2-empty">No cabinets yet. Upload the supplier\'s PDF or a spreadsheet of SKUs, paste them, or add one at a time.</p>') +
      (pm && pm.priced ? '<p class="p2-small" style="text-align:right">Cabinets ' + $f(pm.priced.summary.cabinetsCents) + (m.qty > 1 ? ' per home × ' + m.qty : '') + '</p>' : '');
  }
  function step2(c, j, u, ed) {
    var esc = c.esc, p = j.pricing || {}, dis = ed ? '' : ' disabled';
    function f(label, key, val, hint) { return '<label class="p2-fld"><span>' + label + '</span><input class="fmp1-input" inputmode="decimal" data-esp="' + key + '" value="' + esc(val == null ? '' : val) + '"' + dis + '>' + (hint ? '<span class="p2-small fmp1-faint">' + hint + '</span>' : '') + '</label>'; }
    return '<h2 class="fmp1-h es-h">2. Assembly and delivery</h2><p class="p2-small fmp1-muted">Set on this job, never per customer.</p>' +
      '<div class="es-grid">' + f('Assembly hours (per home)', 'assemblyHours', p.assemblyHours, 'Leave 0 when the buyer assembles') + f('Assembly rate ($/hour)', 'assemblyRate', p.assemblyRateCents != null ? (p.assemblyRateCents / 100).toFixed(2) : '') +
      '<label class="p2-fld"><span>Delivery / install date (estimate)</span><input class="fmp1-input" type="date" data-esdate value="' + esc(j.deliveryDate || '') + '"' + dis + '></label></div>' +
      '<details class="es-more"' + (u.more ? ' open' : '') + '><summary class="p2-small"><b>This job\'s pricing settings</b> (markup, manufacturer discount, G&amp;A, tax)</summary><div class="es-grid">' +
      f('Markup % (older lines)', 'markupPct', p.markupPct, 'New lines use the <a href="#/pricebook">price book</a>. This re-prices lines added before it that weren\'t set by hand.') + f('Mfr. discount % of cost', 'discountPctOfCost', p.discountPctOfCost) + f('G&amp;A %', 'gaPct', p.gaPct) + f('Sales tax %', 'taxPct', p.taxPct, 'On product only') + '</div></details>' + (window.P2Group3 ? window.P2Group3.taxPanel(c, j) : '');
  }
  /* The line under a discount: "10% off · −$124.05 of $1,240.50 …", or what to fix. typed: what's in the box right now (live, before it saves). */
  function pctLive(c, j, x, i, u, typed) {
    var $f = c.money, isPct = ES.isPct(x) || (u.pctMode && u.pctMode[i]);
    if (!isPct) return '<span class="fmp1-faint">Dollars off the job. It lowers the tax.</span>';
    var raw = typed != null ? String(typed).trim() : u.pctErr && u.pctErr[i] ? u.pctErr[i].v : ES.isPct(x) ? String(x.pct) : '';
    var p = parseFloat(raw.replace(/[%\s]/g, '')), base = ES.pctBase(j).baseCents;
    if (!raw) return '<span class="fmp1-faint">Type the percent, like 10. It comes off the ' + $f(base) + ' of cabinets and product extras.</span>';
    if (isNaN(p) || p < 0 || p > 100) return '<span role="alert" style="color:var(--fmp1-alert-ink)">Enter a percent from 0 to 100.' + (ES.isPct(x) ? ' The estimate still uses ' + x.pct + '%.' : '') + '</span>';
    return p + '% off · <b>−' + $f(Math.round(base * p / 100)) + '</b><br><span class="fmp1-faint">of ' + $f(base) + ' in cabinets and product extras</span>';
  }
  function step3(c, j, u, ed) {
    var esc = c.esc, list = j.extras || [], dis = ed ? '' : ' disabled';
    var rows = list.map(function (x, i) {
      var amt = '<input class="fmp1-input p2-amt" inputmode="decimal" data-esx="' + i + ':amount" value="' + (x.amountCents ? (Math.abs(x.amountCents) / 100).toFixed(2) : '') + '" placeholder="0.00" aria-label="Amount"' + dis + '>';
      if (x.kind === 'discount') {   // 2.20.2: dollars off or a percent of the cabinets and product extras
        var isPct = ES.isPct(x) || (u.pctMode && u.pctMode[i]), pv = isPct && ES.isPct(x) ? +x.pct : '';
        amt = '<div class="p2-row" style="justify-content:flex-end;gap:6px;flex-wrap:nowrap"><span class="p2-chips" role="group" aria-label="Discount in dollars or percent" style="flex-wrap:nowrap;gap:0">' +
          '<button class="fmp1-btn" data-esxmode="' + i + ':usd" aria-pressed="' + !isPct + '"' + dis + '>$ off</button><button class="fmp1-btn" data-esxmode="' + i + ':pct" aria-pressed="' + !!isPct + '"' + dis + '>% off</button></span>' +
          (isPct ? '<input class="fmp1-input p2-amt" inputmode="decimal" data-esx="' + i + ':pct" value="' + (u.pctErr && u.pctErr[i] ? esc(u.pctErr[i].v) : pv) + '" placeholder="10" aria-label="Percent off" style="width:4.2em;min-width:0"' + (u.pctErr && u.pctErr[i] ? ' aria-invalid="true"' : '') + dis + '><span aria-hidden="true">%</span>'
                 : amt.replace('aria-label="Amount"', 'aria-label="Dollars off"')) + '</div>' +
          '<div class="p2-small" data-eslive="' + i + '" aria-live="polite" style="margin-top:4px">' + pctLive(c, j, x, i, u) + '</div>';
      }
      return '<tr><td><input class="fmp1-input" data-esx="' + i + ':label" value="' + esc(x.label) + '" aria-label="What it is"' + dis + '></td>' +
        '<td><select class="fmp1-input" data-esx="' + i + ':kind"' + dis + '>' + Object.keys(ES.EXTRA_KINDS).map(function (k) { return '<option value="' + k + '"' + ((x.kind || 'product') === k ? ' selected' : '') + '>' + esc(ES.EXTRA_KINDS[k]) + '</option>'; }).join('') + '</select></td>' +
        '<td class="r">' + amt + '</td>' +
        '<td class="r">' + (ed ? '<button class="fmp1-btn fmp1-btn--quiet" data-esxrm="' + i + '">Remove</button>' : '') + '</td></tr>';
    }).join('');
    return '<h2 class="fmp1-h es-h">3. Extras and discounts</h2><p class="p2-small fmp1-muted">Anything not on the supplier\'s SKU list: hardware, crown, freight, install, or a sale. Product extras carry sales tax; labor and freight don\'t. A discount comes off the total and lowers the tax. Take it in dollars, or as a percent of the cabinets and product extras.</p>' +
      (rows ? '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>What</th><th>Kind</th><th class="r">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="p2-empty">No extras. Most jobs don\'t need any.</p>') +
      (ed ? '<div class="p2-row p2-wrap">' + PRESETS.map(function (p, i) { return '<button class="fmp1-btn fmp1-btn--quiet" data-esxadd="' + i + '">+ ' + esc(p[0]) + '</button>'; }).join('') + '<button class="fmp1-btn fmp1-btn--quiet" data-esxadd="-1">+ Something else</button></div>' : '');
  }
  /* The price book the review checks against (Company → Price book), or null before the page has loaded. HANDOFF §48. */
  function bookOf(c) { return window.P2PriceBook ? window.P2PriceBook.saved(c) : null; }
  function reviewOf(c, j) { var b = bookOf(c); return ES.review(j, recFor(j), b ? { book: b } : {}); }
  function pct(n) { return n == null ? '—' : n.toFixed(1) + '%'; }

  /* 4. Review and approve, laid out like TJ's pricing approval: the approval and the numbers first, then what to check, then every line. */
  function step4(c, j, u, ed, t) {
    var esc = c.esc, $f = c.money, r = reviewOf(c, j), st = ES.status(j), a = st.approval, disc = (j.pricing && j.pricing.discountPctOfCost) || 0;
    var target = r.targetMarginPct, min = r.minMarginPct, net = t.totalCents - t.taxCents, marginCents = net - t.costCents;
    var tone = r.marginPct == null ? '' : r.marginPct < min ? 'is-bad' : target != null && r.marginPct < target ? 'is-warn' : 'is-good';
    var warns = r.flags.filter(function (f) { return f.level === 'warn'; }).length;

    /* the approval, at the top */
    var appr = st.key === 'approved' ? '' : '<div class="es-approve es-approve--top ' + (st.key === 'approved' ? 'is-ok' : st.key === 'changed' ? 'is-bad' : '') + '">' +
      '<div><b>' + (st.key === 'approved' ? '✓ Approved by ' + esc(a.by) + (a.at ? ' on ' + c.longDate(String(a.at).slice(0, 10)) : '') + ' at ' + $f(a.totalCents) : st.key === 'changed' ? 'Changed since ' + esc(a.by) + ' approved it at ' + $f(a.totalCents) : 'Not approved yet') + '</b>' +
      '<span class="p2-small">' + (st.key === 'approved' ? 'The contract uses this estimate.' : !r.ok ? 'Fix the ' + r.errors + ' problem' + (r.errors > 1 ? 's' : '') + ' below, then approve.' : warns ? warns + ' warning' + (warns > 1 ? 's' : '') + ' below. Look them over, then approve.' : 'Everything checks out. Approve it to build the contract.') + '</span></div>' +
      '<div class="p2-row">' + (ed && st.key !== 'approved' ? '<button class="fmp1-btn fmp1-btn--primary" data-esapprove' + (r.ok ? '' : ' disabled') + '>' + (st.key === 'changed' ? 'Approve again' : 'Approve this estimate') + '</button>' : '') +
      '</div>' +
      (u.err ? '<span class="p2-small" role="alert" style="color:var(--fmp1-alert-ink);flex-basis:100%">' + esc(u.err) + '</span>' : '') + '</div>';

    /* the numbers */
    var strip = '<div class="es-roll">' +
      '<div><span>Estimate total</span><b>' + $f(t.totalCents) + '</b><small>' + (t.bid ? 'bid price · ' : '') + 'tax ' + $f(t.taxCents) + '</small></div>' +
      '<div><span>Our cost</span><b>' + $f(t.costCents) + '</b><small>after the ' + disc + '% mfr. discount</small></div>' +
      '<div><span>Estimate margin</span><b>' + $f(marginCents) + '</b><small>before tax</small></div>' +   // 2.20.0 (item 26): each margin says its basis
      '<div class="' + tone + '"><span>Estimate margin %</span><b>' + pct(r.marginPct) + '</b><small>' + (target != null ? 'target ' + target + '% · minimum ' + min + '%' : 'minimum ' + min + '%') + '</small></div></div>';
    var models = t.models.length > 1 ? '<div class="es-models">' + t.models.map(function (m, mi) {
      var ls = r.lines.filter(function (l) { return l.modelIndex === mi; }), nc = ls.reduce(function (s, l) { return s + l.netCostCents; }, 0), pr = ls.reduce(function (s, l) { return s + l.priceCents; }, 0);
      return '<a href="#es-m' + mi + '"><b>' + esc(m.name) + '</b><span>' + (m.homes > 1 ? m.homes + ' homes · ' : '') + $f(m.totalCents) + '</span><span>' + pct(pr > 0 ? (pr - nc) / pr * 100 : null) + ' on cabinets</span></a>'; }).join('') + '</div>' : '';

    /* what to check, grouped */
    var checks = ES.CHECK_GROUPS.map(function (g) {
      var fs = r.flags.filter(function (f) { return f.group === g[0]; });
      var okText = { elev: rec0(j) ? 'The elevations and the estimate match.' : 'Nothing drawn on the elevations to compare yet.', book: r.book ? 'Every line is at its price book markup.' : 'The price book is loading.',
                     margin: 'Every line is over the ' + min + '% minimum' + (target != null && r.marginPct != null ? ', and the job is at or over the ' + target + '% target.' : '.'), math: 'Every line has a cost and the lines add up to the total.' }[g[0]];
      var extra = '';
      if (g[0] === 'book' && r.offBook > 1 && ed) extra = '<button class="fmp1-btn fmp1-btn--quiet" data-esbookall>Use the price book on all ' + r.offBook + ' lines</button>';
      if (g[0] === 'margin' && ed && target != null && r.marginPct != null && r.marginPct < target - 1e-9 && window.FMPriceBook) extra = '<button class="fmp1-btn fmp1-btn--quiet" data-estarget>Price every cabinet to the ' + target + '% target (' + window.FMPriceBook.markupForMargin(target, disc) + '% markup)</button>';
      return '<div class="es-check"><h3>' + esc(g[1]) + '</h3>' + (fs.length ? '<ul>' + fs.map(function (f) {
        var fix = '';
        if (f.kind === 'elev' && f.fix && ed) fix = '<button class="p2-linkbtn" data-esfixelev="' + esc(f.sku) + ':' + f.fix.add + '">Add ' + f.fix.add + ' to the estimate</button>';
        if (f.kind === 'book' && ed) fix = '<button class="p2-linkbtn" data-esbookfix="' + f.model + ':' + f.line + ':' + f.fix.markupPct + '">Use ' + f.fix.markupPct + '%</button>';
        return '<li class="is-' + f.level + '"><i aria-hidden="true">' + (f.level === 'tip' ? 'i' : '!') + '</i><span>' + esc(f.text) + '</span>' + fix + '</li>'; }).join('') + '</ul>' : '<p class="es-okline"><i aria-hidden="true">✓</i>' + esc(okText) + '</p>') + extra + '</div>';
    }).join('');

    /* every line, by model */
    var tables = t.models.map(function (m, mi) {
      var ls = r.lines.filter(function (l) { return l.modelIndex === mi; }); if (!ls.length) return '';
      var sum = { cost: 0, net: 0, price: 0 };
      var rows = ls.map(function (l, i) {
        var low = l.marginPct != null && l.marginPct < min - 1e-9 && !(l.bookPct != null && l.bookPct === +l.markupPct), ext = l.priceCents + (l.costCents - l.netCostCents);
        sum.cost += l.costCents; sum.net += l.netCostCents; sum.price += l.priceCents;
        var kind = l.category && window.FMPriceBook ? (window.FMPriceBook.book(bookOf(c)).categories[l.category] || {}).label : '';
        return '<tr class="' + (low || !l.costCents ? 'es-low' : '') + '"><td class="r fmp1-faint">' + (i + 1) + '</td><td><span class="fmp1-code">' + esc(l.sku) + '</span>' + (l.desc ? '<br><span class="p2-small fmp1-faint">' + esc(l.desc) + '</span>' : '') + '</td><td class="p2-small">' + esc(kind || '') + '</td>' +
          '<td class="r">' + l.qty + '</td><td class="r">' + $f(l.unitCostCents || 0) + '</td><td class="r">' + $f(l.costCents) + '</td>' +
          '<td class="r">' + (l.noCharge ? 'no charge' : (ed ? '<input class="fmp1-input es-mk" inputmode="decimal" aria-label="' + esc(l.sku) + ' markup %" data-esmk="' + mi + ':' + l.index + '" value="' + l.markupPct + '">' : l.markupPct + '%')) + '</td>' +
          '<td class="r' + (l.offBook ? ' es-off' : '') + '">' + (l.bookPct == null ? '—' : l.bookPct + '%') + '</td>' +
          '<td class="r">' + $f(l.unitPriceCents || 0) + '</td><td class="r">' + $f(ext) + '</td><td class="r">' + $f(l.marginCents) + '</td><td class="r"><b>' + pct(l.marginPct) + '</b></td></tr>';
      }).join('');
      var mm = sum.price > 0 ? (sum.price - sum.net) / sum.price * 100 : null;
      return '<h3 class="es-mh" id="es-m' + mi + '">' + esc(m.name) + (m.homes > 1 ? ' <span class="p2-small fmp1-faint">× ' + m.homes + ' homes (one home shown)</span>' : '') + '</h3>' +
        '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table es-lines"><thead><tr><th class="r">#</th><th>Item</th><th>Kind</th><th class="r">Qty</th><th class="r">Unit cost</th><th class="r">Ext. cost</th><th class="r">Markup</th><th class="r">Price book</th><th class="r">Unit price</th><th class="r">Ext. price</th><th class="r">Margin $</th><th class="r">Margin %</th></tr></thead><tbody>' + rows +
        '<tr class="is-total"><td></td><td colspan="4">Cabinets' + (disc ? ' (margin after the ' + disc + '% mfr. discount)' : '') + '</td><td class="r">' + $f(sum.cost) + '</td><td colspan="3"></td><td class="r">' + $f(sum.price + sum.cost - sum.net) + '</td><td class="r">' + $f(sum.price - sum.net) + '</td><td class="r">' + pct(mm) + '</td></tr></tbody></table></div>';
    }).join('');

    /* totals */
    var sums = t.models.map(function (m) { return m.priced ? '<tr><td>' + esc(m.name) + (m.homes > 1 ? ' × ' + m.homes + ' homes' : '') + '</td><td class="r">' + $f(m.priced.summary.cabinetsCents * m.homes) + '</td><td class="r">' + (m.priced.summary.discountCents ? '−' + $f(m.priced.summary.discountCents * m.homes) : '—') + '</td><td class="r">' + $f(m.priced.summary.laborCents * m.homes) + '</td><td class="r">' + $f(m.priced.summary.gaCents * m.homes) + '</td><td class="r">' + $f(m.taxCents) + '</td><td class="r"><b>' + $f(m.totalCents) + '</b></td></tr>' : ''; }).join('') +
      t.extras.rows.map(function (x) { return '<tr><td>' + esc(x.docLabel || x.label) + ' <span class="p2-small fmp1-faint">' + esc(ES.EXTRA_KINDS[x.kind]) + '</span></td><td class="r" colspan="4">' + $f(x.amountCents) + '</td><td class="r">' + $f(x.taxCents) + '</td><td class="r"><b>' + $f(x.amountCents + x.taxCents) + '</b></td></tr>'; }).join('');
    var totals = '<h3 class="es-mh">Totals</h3><div class="fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th></th><th class="r">Cabinets</th><th class="r">Mfr. discount</th><th class="r">Assembly</th><th class="r">G&amp;A</th><th class="r">Tax</th><th class="r">Total</th></tr></thead><tbody>' + sums +
      '<tr class="is-total"><td>Estimate total' + (t.bid ? ' (bid price)' : '') + '</td><td colspan="5"></td><td class="r">' + $f(t.totalCents) + '</td></tr>' +
      '<tr><td>Our cost (after discount)</td><td colspan="5"></td><td class="r">' + $f(t.costCents) + '</td></tr><tr><td>Margin, before tax</td><td colspan="5"></td><td class="r">' + $f(marginCents) + ' · <b>' + pct(r.marginPct) + '</b></td></tr></tbody></table></div>';

    return '<div class="p2-between"><h2 class="fmp1-h es-h">4. Review and approve</h2><span class="p2-small fmp1-faint">Team only. The customer never sees this page.</span></div>' +
      appr + strip + models +
      '<h3 class="es-mh">What to check before approving</h3><div class="es-checks">' + checks + '</div>' +
      tables + totals +
      '<p class="p2-small fmp1-faint">Markups and minimums come from the <a href="#/pricebook">price book</a>. Margin counts the manufacturer discount, which comes off both our cost and the price.</p>';
  }
  function rec0(j) { var r = recFor(j); return r && r.drawn; }
  function fld(label, attrs, val) { return '<label class="p2-fld"><span>' + label + '</span><input class="fmp1-input" ' + attrs + ' value="' + String(val == null ? '' : val).replace(/"/g, '&quot;') + '"></label>'; }

  /* the internal approval sheet, printable */
  function sheet(c, j) {
    var esc = c.esc, $f = c.money, r = reviewOf(c, j), t = r.totals, st = ES.status(j);
    var rows = r.lines.map(function (l) { return '<tr><td>' + esc(l.model) + '</td><td>' + esc(l.sku) + '</td><td class="r">' + l.qty + '</td><td class="r">' + $f(l.netCostCents) + '</td><td class="r">' + (l.noCharge ? '—' : l.markupPct + '%') + '</td><td class="r">' + $f(l.priceCents) + '</td><td class="r">' + (l.marginPct == null ? '—' : l.marginPct.toFixed(1) + '%') + '</td></tr>'; }).join('');
    return '<article class="fm-p1-doc doc-sheet" aria-label="Internal estimate"><header class="doc-head">' + (window.FMQuote ? window.FMQuote.logoHTML({}) : '') + '<div class="doc-title"><div class="doc-kicker">Internal · shows markup and margin · not for the customer</div><h1>Internal estimate' + (st.approval ? ' · v' + (st.approval.version || 1) : '') + '</h1></div></header>' +
      '<section class="doc-fields"><div><span class="k">Job</span><span class="v">' + esc(j.jobCode) + '</span></div><div><span class="k">Customer</span><span class="v">' + esc(j.customer) + '</span></div><div><span class="k">Total</span><span class="v">' + $f(t.totalCents) + '</span></div><div><span class="k">Margin</span><span class="v">' + (r.marginPct == null ? '—' : r.marginPct.toFixed(1) + '%') + '</span></div></section>' +
      '<section class="doc-sec"><table class="cert-table"><thead><tr><th>Model</th><th>SKU</th><th>Qty</th><th>Net cost</th><th>Markup</th><th>Price</th><th>Margin</th></tr></thead><tbody>' + rows + '</tbody></table></section>' +
      (r.flags.length ? '<section class="doc-sec"><h2>Checks</h2>' + r.flags.map(function (f) { return '<p>' + esc(f.text) + '</p>'; }).join('') + '</section>' : '') +
      '<section class="doc-sign"><div><span>Approved by' + (st.approval ? ' · ' + esc(st.approval.by) : '') + '</span><span>Date' + (st.approval && st.approval.at ? ' · ' + esc(String(st.approval.at).slice(0, 10)) : '') + '</span></div><div><span>Reviewed by</span><span>Date</span></div></section>' +
      '<footer class="doc-foot doc-foot--end"><span>Fremont Makers LLC · internal</span><span class="pg">Estimate approval</span></footer></article>';
  }

  /* ---------- events ---------- */
  function addLines(c, j, mi, list, source) {
    var k = known(j), ready = [], missing = [], mk = j.pricing && j.pricing.markupPct != null ? j.pricing.markupPct : window.P2Flows.DEFAULTS.markupPct, PB = window.FMPriceBook, bk = PB ? PB.book(bookOf(c)) : null;   // new lines take the price book markup for their kind (HANDOFF §48)
    list.forEach(function (l) { var hit = k[String(l.sku).toUpperCase()], cost = l.unitCostCents || (hit && hit.unitCostCents);
      if (cost) { var sk = hit ? hit.sku : l.sku; ready.push(bk ? { sku: sk, desc: l.desc || (hit && hit.desc) || '', qty: l.qty, unitCostCents: cost, markupPct: PB.markupFor(sk, bk).markupPct, book: true } : { sku: sk, desc: l.desc || (hit && hit.desc) || '', qty: l.qty, unitCostCents: cost, markupPct: mk }); } else missing.push({ sku: l.sku, qty: l.qty, desc: l.desc || '' }); });
    if (ready.length) save(c, j, ready.length + ' cabinet line' + (ready.length > 1 ? 's' : '') + ' added to the estimate from ' + source + ' by ' + c.me().name + '.', function (x) {
      x.models = x.models && x.models.length ? x.models : [{ name: x.projectName || 'Project', qty: 1, lines: [] }];
      var m = x.models[Math.min(mi, x.models.length - 1)]; m.lines = CO.mergeLines(m.lines || [], ready, 'add').lines;
    });
    return { text: (ready.length ? 'Added ' + ready.reduce(function (t, l) { return t + l.qty; }, 0) + ' cabinets from ' + source + '.' : 'Nothing was added from ' + source + '.') + (missing.length ? ' ' + missing.length + ' SKU' + (missing.length > 1 ? 's need' : ' needs') + ' a cost.' : ''), missing: missing };
  }
  function click(c, t) {
    var h = location.hash.replace(/^#\/?/, '').split('/'); if (h[0] !== 'job' || (h[2] !== 'estimate' && !(t.dataset && t.dataset.esdoc))) return false;   // the two estimate documents also open from the Overview
    var j = c.store.job(decodeURIComponent(h[1] || '')); if (!j) return false;
    var u = U(c, j), d = t.dataset, ed = editable(j), mi = u.model;
    if (d.esstep != null) { u.step = +d.esstep; u.err = null; c.render(); window.scrollTo(0, 0); return true; }
    if (d.esmodel != null) { u.model = +d.esmodel; c.render(); return true; }
    if (d.esdoc === 'internal') { c.ui.viewer = { title: 'Internal estimate · ' + j.jobCode, html: sheet(c, j), from: '[data-esdoc="internal"]' }; c.render(); return true; }
    if (d.esdoc === 'customer') { c.ui.viewer = { title: 'Customer estimate · ' + j.jobCode + ' · ' + j.customer, html: customerSheet(c, j), from: '[data-esdoc="customer"]' }; c.render(); return true; }
    if (t.hasAttribute('data-esunlock') && open(j)) { u.unlock = true; c.render(); return true; }
    if (t.hasAttribute('data-esunlockno')) { u.unlock = false; c.render(); return true; }
    if (t.hasAttribute('data-esunlockgo') && open(j)) {
      var av = (ES.status(j).approval || {}).version;
      c.store.update(j.jobCode, function (x) { x.estimateVersion = av || x.estimateVersion || 1; delete x.estimateApproval; return x; }, 'Estimate v' + (av || 1) + ' unlocked to edit by ' + c.me().name + '. It needs approving again.', c.me().name);
      u.unlock = false; u.step = 0; c.render(); return true;
    }
    if (t.hasAttribute('data-esskip')) { u.skip = !u.skip; c.render(); return true; }
    if (t.hasAttribute('data-esskipgo')) {
      if (!String(u.skipWhy || '').trim()) return true;
      c.store.update(j.jobCode, function (x) { x.designApprovalSkipped = { by: c.me().name, on: c.TODAY, reason: String(u.skipWhy).trim() }; return x; }, 'Priced before the customer approved the design (' + String(u.skipWhy).trim() + '). By ' + c.me().name + '.', c.me().name);
      u.skip = false; c.render(); return true;
    }
    if (!ed) return false;
    var p;
    if (d.esq) { p = d.esq.split(':').map(Number); save(c, j, null, function (x) { var l = x.models[p[0]].lines[p[1]]; l.qty = Math.max(1, l.qty + p[2]); }); c.render(); return true; }
    if (d.esrm) { p = d.esrm.split(':').map(Number); var rl = j.models[p[0]].lines[p[1]]; save(c, j, rl.sku + ' removed from the estimate by ' + c.me().name + '.', function (x) { x.models[p[0]].lines.splice(p[1], 1); }); c.render(); return true; }
    if (t.hasAttribute('data-esaddopen')) { u.addForm = { sku: '', desc: '', qty: '1', cost: '' }; c.render(); return true; }
    if (t.hasAttribute('data-esaddcancel')) { u.addForm = null; c.render(); return true; }
    if (t.hasAttribute('data-esaddsave')) {
      var A = u.addForm, q = parseInt(A.qty, 10), cost = toCents(A.cost), sku = String(A.sku || '').trim().toUpperCase();
      if (!sku) { A.error = 'Enter the SKU.'; c.render(); return true; }
      if (!(q > 0)) { A.error = 'Enter a quantity of 1 or more.'; c.render(); return true; }
      if (!(cost > 0)) { A.error = 'Enter the supplier\'s unit cost.'; c.render(); return true; }
      u.note = addLines(c, j, mi, [{ sku: sku, desc: A.desc, qty: q, unitCostCents: cost }], 'a cabinet added by hand'); u.addForm = null; c.render(); return true;
    }
    if (t.hasAttribute('data-espaste')) { u.paste = !u.paste; c.render(); return true; }
    if (t.hasAttribute('data-espasteadd')) { var pr = CO.parseSkus(u.pasteText || ''); u.note = addLines(c, j, mi, pr.lines, 'the pasted list'); if (pr.skipped.length) u.note.text += ' Couldn\'t read: ' + pr.skipped.slice(0, 3).join(', ') + '.'; u.paste = false; u.pasteText = ''; c.render(); return true; }
    if (t.hasAttribute('data-esnoteok')) { u.note = null; c.render(); return true; }
    if (d.esaddsku != null && u.note) { var ms = u.note.missing.splice(+d.esaddsku, 1)[0]; u.addForm = { sku: ms.sku, desc: ms.desc, qty: String(ms.qty), cost: '' }; c.render(); return true; }
    if (d.esxadd != null) { var ps = PRESETS[+d.esxadd] || ['', 'product']; save(c, j, null, function (x) { x.extras = (x.extras || []).concat([{ label: ps[0], kind: ps[1], amountCents: 0 }]); }); c.render(); return true; }
    if (d.esxmode != null && ed) { var mq = d.esxmode.split(':'), mi2 = +mq[0], toPct = mq[1] === 'pct', cur = j.extras[mi2];   // 2.20.2: $ off / % off
      u.pctMode = u.pctMode || {}; u.pctErr = u.pctErr || {}; delete u.pctErr[mi2];
      if (cur && (ES.isPct(cur) || !!u.pctMode[mi2]) !== toPct) { u.pctMode[mi2] = toPct; save(c, j, null, function (x) { var xr = x.extras[mi2]; delete xr.pct; xr.amountCents = 0; }); }
      c.render(); var fi = document.querySelector('[data-esx="' + mi2 + ':' + (toPct ? 'pct' : 'amount') + '"]'); if (fi) fi.focus(); return true; }
    if (d.esxrm != null) { u.pctMode = {}; u.pctErr = {}; save(c, j, 'Extra removed from the estimate by ' + c.me().name + '.', function (x) { x.extras.splice(+d.esxrm, 1); }); c.render(); return true; }
    if (d.esfixelev && !(j.models || []).some(function (m) { return (m.lines || []).some(function (l) { return String(l.sku).toUpperCase() === d.esfixelev.split(':')[0].toUpperCase(); }); })) {
      var fz = d.esfixelev.split(':'), kn = known(j)[fz[0].toUpperCase()]; u.step = 0; u.addForm = { sku: fz[0], desc: kn ? kn.desc : '', qty: fz[1], cost: kn ? (kn.unitCostCents / 100).toFixed(2) : '' }; c.render(); return true;
    }
    if (d.esfixelev) { var fx = d.esfixelev.split(':'); save(c, j, fx[0] + ' raised by ' + fx[1] + ' to match the elevations, by ' + c.me().name + '.', function (x) { x.models.forEach(function (m) { (m.lines || []).forEach(function (l) { if (String(l.sku).toUpperCase() === fx[0].toUpperCase() && fx[1] > 0) { l.qty += +fx[1]; fx[1] = 0; } }); }); }); c.render(); return true; }
    if (d.esbookfix) { p = d.esbookfix.split(':').map(Number); var bl = j.models[p[0]].lines[p[1]]; save(c, j, bl.sku + ' set to its price book markup (' + p[2] + '%) by ' + c.me().name + '.', function (x) { var l = x.models[p[0]].lines[p[1]]; l.markupPct = p[2]; l.book = true; delete l.edited; }); c.render(); return true; }
    if (t.hasAttribute('data-esbookall')) { var rv = reviewOf(c, j), off = rv.lines.filter(function (l) { return l.offBook; });
      save(c, j, off.length + ' line' + (off.length > 1 ? 's' : '') + ' set to the price book markup by ' + c.me().name + '.', function (x) { off.forEach(function (o) { var l = x.models[o.modelIndex].lines[o.index]; l.markupPct = o.bookPct; l.book = true; delete l.edited; }); }); c.render(); return true; }
    if (t.hasAttribute('data-estarget') && window.FMPriceBook) { var rt = reviewOf(c, j), tmk = window.FMPriceBook.markupForMargin(rt.targetMarginPct, (j.pricing && j.pricing.discountPctOfCost) || 0);
      var cab = rt.lines.filter(function (l) { return !l.noCharge && window.FMPriceBook.CATEGORIES.some(function (k) { return k.key === l.category && k.group === 'Cabinets'; }) && +l.markupPct < tmk; });
      save(c, j, cab.length + ' cabinet line' + (cab.length === 1 ? '' : 's') + ' priced to the ' + rt.targetMarginPct + '% target margin (' + tmk + '% markup) by ' + c.me().name + '.', function (x) { cab.forEach(function (o) { var l = x.models[o.modelIndex].lines[o.index]; l.markupPct = tmk; l.edited = true; delete l.book; }); }); c.render(); return true; }
    if (t.hasAttribute('data-esapprove')) {
      var bk0 = bookOf(c), ap = ES.approve(j, c.me(), new Date().toISOString(), recFor(j), bk0 ? { book: bk0 } : null);
      if (!ap.ok) { u.err = ap.error; c.render(); return true; }
      c.store.update(j.jobCode, function (x) { x.estimateApproval = ap.approval; x.estimateVersion = ap.approval.version; return x; }, ap.log, c.me().name); u.err = null; u.step = 3; c.render(); return true;
    }
    return false;
  }
  function input(c, e) {
    var el = e.target, d = el.dataset, h = location.hash.replace(/^#\/?/, '').split('/'); if (h[0] !== 'job' || h[2] !== 'estimate') return false;
    var j = c.store.job(decodeURIComponent(h[1] || '')); if (!j) return false; var u = U(c, j);
    if (d.esf) { u[d.esf] = el.value; return true; }
    if (d.esx && /:pct$/.test(d.esx)) { var li = +d.esx.split(':')[0], lv = document.querySelector('[data-eslive="' + li + '"]'); if (lv && j.extras && j.extras[li]) lv.innerHTML = pctLive(c, j, j.extras[li], li, u, el.value); return true; }   // the dollars, as they type
    if (d.esa && u.addForm) { u.addForm[d.esa] = el.value; if (d.esa === 'sku') { var k = known(j)[String(el.value).trim().toUpperCase()]; if (k) { if (!u.addForm.desc) u.addForm.desc = k.desc || ''; if (!u.addForm.cost) u.addForm.cost = (k.unitCostCents / 100).toFixed(2); var r = document.querySelector('[data-esa="cost"]'); if (r && !r.value) r.value = u.addForm.cost; var dd = document.querySelector('[data-esa="desc"]'); if (dd && !dd.value) dd.value = u.addForm.desc; } } return true; }
    return false;
  }
  function change(c, e) {
    var el = e.target, d = el.dataset, h = location.hash.replace(/^#\/?/, '').split('/'); if (h[0] !== 'job' || h[2] !== 'estimate') return false;
    var j = c.store.job(decodeURIComponent(h[1] || '')); if (!j || !editable(j)) return input(c, e);
    var u = U(c, j), v;
    if (d.esmk) { var p = d.esmk.split(':').map(Number); v = parseFloat(el.value); if (isNaN(v) || v < 0) { c.render(); return true; }
      save(c, j, j.models[p[0]].lines[p[1]].sku + ' markup set to ' + v + '% by ' + c.me().name + '.', function (x) { var l = x.models[p[0]].lines[p[1]]; l.markupPct = v; l.edited = true; delete l.book; }); c.render(); return true; }
    if (d.esp) { v = parseFloat(String(el.value).replace(/[$,]/g, '')); if (isNaN(v) || v < 0) { c.render(); return true; }
      save(c, j, 'Estimate: ' + d.esp.replace(/([A-Z])/g, ' $1').toLowerCase() + ' set to ' + v + ' by ' + c.me().name + '.', function (x) {
        if (d.esp === 'assemblyRate') x.pricing.assemblyRateCents = Math.round(v * 100); else x.pricing[d.esp] = v;
        if (d.esp === 'assemblyHours' || d.esp === 'assemblyRate') x.pricing.assemblyCents = Math.round((x.pricing.assemblyHours || 0) * (x.pricing.assemblyRateCents || 0));
        if (d.esp === 'markupPct') x.models.forEach(function (m) { (m.lines || []).forEach(function (l) { if (!l.edited && !l.noCharge && !l.book) l.markupPct = v; }); });
      }); c.render(); return true; }
    if (el.hasAttribute('data-esdate')) { c.store.update(j.jobCode, function (x) { x.deliveryDate = el.value || null; return x; }, 'Delivery / install estimate set to ' + (el.value || 'none') + '.', c.me().name); c.render(); return true; }
    if (d.esx && /:pct$/.test(d.esx)) { var qi = +d.esx.split(':')[0], raw = String(el.value).trim(), pv = parseFloat(raw.replace(/[%\s]/g, ''));   // 2.20.2: a percent discount
      u.pctErr = u.pctErr || {}; u.pctMode = u.pctMode || {};
      if (raw && (isNaN(pv) || pv < 0 || pv > 100)) { u.pctErr[qi] = { v: raw }; c.render(); var bx = document.querySelector('[data-esx="' + qi + ':pct"]'); if (bx) bx.focus(); return true; }
      delete u.pctErr[qi]; u.pctMode[qi] = true;
      save(c, j, raw ? 'Discount set to ' + pv + '% by ' + c.me().name + '.' : null, function (x) { var xr = x.extras[qi]; if (raw) xr.pct = pv; else { delete xr.pct; xr.amountCents = 0; } });
      c.render(); return true; }
    if (d.esx) { var q = d.esx.split(':'), i = +q[0];
      if (q[1] === 'kind' && el.value !== 'discount' && u.pctMode) { delete u.pctMode[i]; if (u.pctErr) delete u.pctErr[i]; }
      save(c, j, null, function (x) { var xr = x.extras[i]; if (q[1] === 'amount') { var cc = Math.round(parseFloat(String(el.value).replace(/[$,\s−-]/g, '')) * 100); xr.amountCents = isNaN(cc) ? 0 : (xr.kind === 'discount' ? -cc : cc); } else { xr[q[1]] = el.value; if (q[1] === 'kind') { if (el.value !== 'discount') delete xr.pct; xr.amountCents = el.value === 'discount' ? -Math.abs(xr.amountCents || 0) : Math.abs(xr.amountCents || 0); } } });
      c.render(); return true; }
    if (el.hasAttribute('data-espdf') && el.value) {
      var hasLines = (j.models || []).some(function (m) { return (m.lines || []).length; }), pdf = window.P2Flows.samplePdfs().filter(function (x) { return x.id === el.value; })[0];
      if (!hasLines) { var msg = window.P2Flows.addSkus(c, j, el.value); u.note = { text: msg || 'Added.', missing: [] }; }
      else if (pdf) u.note = addLines(c, j, u.model, pdf.lines, pdf.name);
      c.render(); return true; }
    if (el.hasAttribute('data-esfile')) {
      var file = el.files && el.files[0]; if (!file) return true;
      if (/\.pdf$/i.test(file.name)) {   // read the supplier PDF (text, or OCR for a scanned page) and add its items; fees become extras (HANDOFF §40)
        el.value = ''; u.note = { text: 'Reading ' + file.name + '… a scanned PDF takes a few seconds.', missing: [] }; c.render();
        window.P2Pdf.read(file, function (msg) { u.note = { text: msg, missing: [] }; c.render(); }).then(function (res) {
          var n = addLines(c, j, u.model, window.FMSupplierPdf.toLines(res), file.name + (res.orderNumber ? ' (order ' + res.orderNumber + ')' : ''));
          if (res.fees.length) save(c, j, res.fees.length + ' fee(s) from ' + file.name + ' added as extras.', function (x) { x.extras = (x.extras || []).concat(res.fees.map(function (fe) { return { label: fe.label, kind: 'other', amountCents: fe.amountCents }; })); });
          if (res.problems.length) n.text += ' Check: ' + res.problems.join(' ');
          if (res.fees.length) n.text += ' ' + res.fees.length + ' fee(s) went under Extras.';
          u.note = n; c.render();
        }, function (e) { u.note = { text: file.name + ': ' + e.message + ' Paste the SKUs or upload a spreadsheet instead.', missing: [] }; c.render(); });
        return true;
      }
      file.text().then(function (txt) { var pr = CO.parseSkus(txt); u.note = addLines(c, j, u.model, pr.lines, file.name); c.render(); }); el.value = ''; return true; }
    return input(c, e);
  }

  window.P2Estimate = { render: render, click: click, input: input, change: change, recFor: recFor, sheet: sheet, editable: editable, locked: locked };
  if (window.P2) window.P2.render();
})();
