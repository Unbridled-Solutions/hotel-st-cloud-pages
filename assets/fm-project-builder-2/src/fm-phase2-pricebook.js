/*
 * Fremont Makers · Project Builder · Phase 2 · Price book (FMPriceBook)
 * Version 1.0.0. Pure functions and data: no DOM, storage, network or clock. UMD: window.FMPriceBook in a browser.
 *
 * Owner, Nov 21: "markup changes based on SKU but it'd be great if we could start streamlining that a bit and input our
 * desired margin." The price book is one company setting (settings.priceBook) the team completes:
 *   - a markup for each kind of cabinet or part, found from the SKU (W… wall, SB… sink base, TUK toe kick under, …),
 *   - special SKUs with their own markup (a part always sold at cost, say),
 *   - a target margin (what we aim for) and a minimum margin (a line under it is flagged in Review).
 * The starting markups come from how past jobs were priced (Willow Creek's five models and Braddy, Penrose); learn() shows
 * the team what each kind actually sold at, so they can set the real number. New estimate lines take the price book markup;
 * lines already on a job keep theirs. The price math itself is unchanged: unit price = unit cost × (1 + markup). HANDOFF §48.
 *
 * Margin and markup (matches FMEstimate.review): the manufacturer discount is a share of our cost that comes off both our cost
 * and the price, so with markup m and discount d (as fractions) margin = m / (1 + m − d), and the markup for a margin M is
 * m = M(1 − d) / (1 − M). At the usual 12% discount, 35% markup is a 28.5% margin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FMPriceBook = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var VERSION = '1.0.0';

  /* Kinds, checked in order on the SKU without its color (W3018-SBW → W3018). seed: the starting markup, from past jobs. */
  var CATEGORIES = [
    { key: 'vanity',  label: 'Vanities',               group: 'Cabinets', match: /^(\d?V(DB|SB|S|DC|D|B))/, eg: 'VS30, VSB30, 3VDB12, VDC15', seed: 35 },
    { key: 'sink',    label: 'Sink bases',             group: 'Cabinets', match: /^SB/,                   eg: 'SB36',                  seed: 35 },
    { key: 'drawer',  label: 'Drawer bases',           group: 'Cabinets', match: /^\dDB/,                 eg: '2DB36, 3DB18',          seed: 35 },
    { key: 'tall',    label: 'Pantry and tall',        group: 'Cabinets', match: /^(P|U|OV|TP)\d/,        eg: 'P188424, U188424, OV3384', seed: 35 },
    { key: 'panel',   label: 'Panels and skins',       group: 'Parts',    match: /^(FP|DWP|PWB|BSV|WSV|SV|S\d|REP|BP|WP)/, eg: 'FP9624, DWP3, PWB18K, S2496, WSV42', seed: 30 },
    { key: 'filler',  label: 'Fillers',                group: 'Parts',    match: /^(WF|BF|TF|F\d)/,        eg: 'F342, WF342, F642',     seed: 10 },
    { key: 'kickund', label: 'Toe kick under', group: 'Parts', match: /^TUK?(\d|$)/,            eg: 'TU, TUK',               seed: 0 },
    { key: 'toekick', label: 'Toe kick',               group: 'Parts',    match: /^TK/,                   eg: 'TK8, TKC',              seed: 35 },
    { key: 'trim',    label: 'Molding and trim',       group: 'Parts',    match: /^(SM|ACM|LACM|CM|LR|SCR|OCM|BM|QR|DM|IM|CRN)/, eg: 'SM8, ACM8, LACM8, SCR', seed: 35 },
    { key: 'wall',    label: 'Wall cabinets',          group: 'Cabinets', match: /^W(C|DC|BC|BLS|\d)/,     eg: 'W3018, WC3024, W362424', seed: 35 },
    { key: 'base',    label: 'Base cabinets',          group: 'Cabinets', match: /^(B|BC|BLS|BBC|LS)\d|^BC|^BLS/, eg: 'B18, BC33, BLS36',   seed: 35 },
    { key: 'other',   label: 'Everything else',        group: 'Other',    match: /./,                     eg: 'hardware, accessories, anything not above', seed: 35 }
  ];
  var BY = {}; CATEGORIES.forEach(function (c) { BY[c.key] = c; });
  var DEFAULTS = { targetMarginPct: 28, minMarginPct: 20 };   // 28% ≈ the company's 35% markup at the usual 12% discount; the team sets the real target

  function round1(n) { return Math.round(n * 10) / 10; }
  function num(v) { return v === '' || v == null || isNaN(+v) ? null : +v; }
  function blank(s) { return s == null || String(s).trim() === ''; }

  /* The SKU without its color suffix: W3018-SBW → W3018, FP9624-1.5-VDH → FP9624-1.5. */
  function base(sku) { return String(sku || '').trim().toUpperCase().replace(/-[A-Z]{2,4}$/, ''); }
  function categoryOf(sku) { var b = base(sku); for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].match.test(b)) return CATEGORIES[i].key; return 'other'; }

  function marginForMarkup(markupPct, discountPct) { var m = markupPct / 100, d = (discountPct || 0) / 100; return 1 + m - d > 0 ? round1(m / (1 + m - d) * 100) : null; }
  function markupForMargin(marginPct, discountPct) { var M = marginPct / 100, d = (discountPct || 0) / 100; return M < 1 ? round1(M * (1 - d) / (1 - M) * 100) : null; }

  /* The working book: the saved setting with every blank filled from the starting values. The saved object never changes. */
  function book(saved) {
    saved = saved || {};
    var cats = {}, sc = saved.categories || {};
    CATEGORIES.forEach(function (c) {
      var s = sc[c.key] || {};
      cats[c.key] = { key: c.key, label: c.label, group: c.group, eg: c.eg, markupPct: num(s.markupPct) != null ? +s.markupPct : c.seed, set: !!s.set, seed: c.seed };
    });
    var skus = {}; Object.keys(saved.skus || {}).forEach(function (k) { var v = num((saved.skus[k] || {}).markupPct); if (v != null) skus[base(k)] = { markupPct: v, note: (saved.skus[k] || {}).note || '' }; });
    return { targetMarginPct: num(saved.targetMarginPct) != null ? +saved.targetMarginPct : DEFAULTS.targetMarginPct,
             minMarginPct: num(saved.minMarginPct) != null ? +saved.minMarginPct : DEFAULTS.minMarginPct,
             categories: cats, skus: skus, updatedBy: saved.updatedBy || null, updatedAt: saved.updatedAt || null };
  }
  function progress(b) { var all = CATEGORIES.length, done = CATEGORIES.filter(function (c) { return b.categories[c.key].set; }).length; return { done: done, all: all, complete: done === all }; }

  /* The markup a new line gets: its special SKU first, then its kind. */
  function markupFor(sku, b) {
    b = b && b.categories ? b : book(b);
    var k = base(sku);
    if (b.skus[k]) return { markupPct: b.skus[k].markupPct, source: 'sku', category: categoryOf(sku), label: 'Special SKU ' + k };
    var cat = categoryOf(sku), c = b.categories[cat];
    return { markupPct: c.markupPct, source: 'category', category: cat, label: c.label };
  }

  /*
   * What past jobs sold each kind at. sets: [{ name, lines: [{ sku, markupPct, noCharge }] }].
   * Returns { <kind>: { lines, jobs, min, max, typical, spread: [{ pct, lines }] }, skus: { <base>: [pct…] } }.
   */
  function learn(sets) {
    var out = {}, skus = {};
    (sets || []).forEach(function (s) {
      (s.lines || []).forEach(function (l) {
        if (l.noCharge || num(l.markupPct) == null) return;
        var cat = categoryOf(l.sku), o = out[cat] || (out[cat] = { lines: 0, jobs: [], values: [] }), b = base(l.sku);
        o.lines++; o.values.push(+l.markupPct); if (o.jobs.indexOf(s.name) < 0) o.jobs.push(s.name);
        (skus[b] = skus[b] || []).push(+l.markupPct);
      });
    });
    Object.keys(out).forEach(function (k) {
      var v = out[k].values.slice().sort(function (a, b) { return a - b; }), counts = {};
      v.forEach(function (p) { counts[p] = (counts[p] || 0) + 1; });
      out[k].min = v[0]; out[k].max = v[v.length - 1]; out[k].typical = v[Math.floor((v.length - 1) / 2)];   // the middle value
      out[k].spread = Object.keys(counts).map(function (p) { return { pct: +p, lines: counts[p] }; }).sort(function (a, b) { return b.lines - a.lines || a.pct - b.pct; });
      delete out[k].values;
    });
    var atCost = Object.keys(skus).filter(function (k) { return skus[k].every(function (p) { return p === 0; }) && categoryOf(k) !== 'kickund'; }).sort();
    return { kinds: out, atCost: atCost };
  }

  /*
   * Save a change (what the store keeps as settings.priceBook). change: { targetMarginPct?, minMarginPct?, category?: { key, markupPct },
   * sku?: { sku, markupPct, note } (markupPct '' removes it), allToTarget?: true (every cabinet kind to the target margin's markup,
 * at discountPct, the usual manufacturer discount) }.
   * Returns { ok, saved, text } or { ok:false, error }. `prev` (the saved setting) never changes.
   */
  function change(prev, ch, user, at) {
    prev = prev || {}; ch = ch || {};
    var s = JSON.parse(JSON.stringify(prev)), b = book(prev), text;
    s.categories = s.categories || {}; s.skus = s.skus || {};
    function pct(v, lo, hi, what) { var n = num(v); if (n == null || n < lo || n > hi) return what + ' must be a number from ' + lo + ' to ' + hi + '.'; return null; }
    if (ch.targetMarginPct != null) {
      var e1 = pct(ch.targetMarginPct, 1, 90, 'The target margin'); if (e1) return { ok: false, error: e1 };
      if (+ch.targetMarginPct < b.minMarginPct) return { ok: false, error: 'The target margin can\'t be under the ' + b.minMarginPct + '% minimum.' };
      s.targetMarginPct = +ch.targetMarginPct; text = 'Target margin set to ' + s.targetMarginPct + '%';
    } else if (ch.minMarginPct != null) {
      var e2 = pct(ch.minMarginPct, 0, 90, 'The minimum margin'); if (e2) return { ok: false, error: e2 };
      if (+ch.minMarginPct > b.targetMarginPct) return { ok: false, error: 'The minimum margin can\'t be over the ' + b.targetMarginPct + '% target.' };
      s.minMarginPct = +ch.minMarginPct; text = 'Minimum margin set to ' + s.minMarginPct + '%';
    } else if (ch.category) {
      if (!BY[ch.category.key]) return { ok: false, error: 'That kind isn\'t in the price book.' };
      var e3 = pct(ch.category.markupPct, 0, 500, 'The markup'); if (e3) return { ok: false, error: e3 };
      s.categories[ch.category.key] = { markupPct: +ch.category.markupPct, set: true };
      text = BY[ch.category.key].label + ' markup set to ' + (+ch.category.markupPct) + '%';
    } else if (ch.sku) {
      var k = base(ch.sku.sku); if (!k) return { ok: false, error: 'Enter the SKU.' };
      if (blank(ch.sku.markupPct)) { if (!s.skus[k]) return { ok: false, error: k + ' isn\'t a special SKU.' }; delete s.skus[k]; text = k + ' no longer has its own markup'; }
      else { var e4 = pct(ch.sku.markupPct, 0, 500, 'The markup'); if (e4) return { ok: false, error: e4 }; s.skus[k] = { markupPct: +ch.sku.markupPct, note: blank(ch.sku.note) ? '' : String(ch.sku.note).trim() }; text = k + ' markup set to ' + (+ch.sku.markupPct) + '%'; }
    } else if (ch.allToTarget) {
      var mk = markupForMargin(b.targetMarginPct, ch.discountPct);
      CATEGORIES.forEach(function (c) { if (c.group === 'Cabinets') s.categories[c.key] = { markupPct: mk, set: true }; });
      text = 'Every cabinet kind set to ' + mk + '% markup (the ' + b.targetMarginPct + '% target margin)';
    } else return { ok: false, error: 'Nothing to change.' };
    s.updatedBy = user && user.name || null; s.updatedAt = at || null;
    return { ok: true, saved: s, text: text + (user && user.name ? ' by ' + user.name : '') + '.' };
  }

  /* Store-side check of a whole saved book (anything the store is handed). */
  function valid(saved) {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return false;
    var okPct = function (v, hi) { return v == null || (typeof v === 'number' && v >= 0 && v <= hi); };
    if (!okPct(saved.targetMarginPct, 90) || !okPct(saved.minMarginPct, 90)) return false;
    var c = saved.categories || {}, s = saved.skus || {};
    return Object.keys(c).every(function (k) { return BY[k] && okPct(c[k] && c[k].markupPct, 500); }) && Object.keys(s).every(function (k) { return k && okPct(s[k] && s[k].markupPct, 500); });
  }

  return { VERSION: VERSION, CATEGORIES: CATEGORIES, DEFAULTS: DEFAULTS, base: base, categoryOf: categoryOf, book: book, progress: progress,
           markupFor: markupFor, marginForMarkup: marginForMarkup, markupForMargin: markupForMargin, learn: learn, change: change, valid: valid };
}));
