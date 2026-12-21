/*
 * Fremont Makers · Project Builder · Phase 2 · data store
 * Version 0.1.0-phase2. One place the Phase 2 screens read and save jobs. UMD: window.FMStore.
 *
 * The store never touches the existing tool's data. It starts from legacy records (read-only, through the
 * Phase 1 adapter), attaches change orders that were filed as separate projects, and adds what Phase 2
 * knows (pricing per job, tax and cost for the books, courtesy change orders, documents, e-sign state).
 *
 * Persistence is pluggable: `create({ storage })` where storage = { load(): state|null, save(state) }.
 * The preview uses browser storage; in production Hermes passes the shared server database (§10, §22).
 * Every change goes through `update()` / `addJob()` / `recordPayment()` and is logged with who did it.
 */
(function (root, factory) {
  var isNode = typeof module === 'object' && module.exports;
  var api = isNode ? factory(require('./fm-phase1-ledger.js')) : factory(root.FMPhase1);
  if (isNode) module.exports = api; else root.FMStore = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (FM) {
  'use strict';
  var VERSION = '0.3.0-phase2';   // 0.3.0: project drafts (state.projectDrafts, 2.20.0)
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /*
   * Build the starting jobs from the sample legacy records plus the full order data.
   * src: { sample (FM_SAMPLE), willow (FM_WILLOW_ORDER), braddy (FM_BRADDY_ORDER) }
   */
  function seed(src) {
    var S = src.sample, W = src.willow, B = src.braddy;
    var jobs = FM.jobsFromLegacy(S.legacyProjects);
    FM.detectLegacyChangeOrders(S.legacyProjects).forEach(function (p) {
      if (p.parentJobCode && p.confidence === 'high') { var r = FM.attachChangeOrder(jobs, p, {}); if (r.ok) jobs = r.jobs; }
    });
    jobs = jobs.map(function (j) {
      var x = clone(j);
      x.taxCents = 0; x.costCents = null; x.absorbedCents = 0; x.pricing = null; x.documents = []; x.fmSigner = null; x.esign = { state: 'none' };
      x.contractedOn = x.stage === 'quote' || x.stage === 'lost' ? null : x.quoteDate;
      if (W && x.jobCode === W.jobCode) {
        var tax = 0, cost = 0;
        W.houses.forEach(function (h) { var m = W.models[h.model].contract; tax += FM.toCents(m.tax); cost += FM.toCents(m.costTotal); });
        x.taxCents = tax; x.costCents = cost;
        x.costNote = null;
        x.charges = { parts: Object.keys(W.models).map(function (name) {   // each model's signed quote, times its houses
          var c = W.models[name].contract, n = W.houses.filter(function (h) { return h.model === name; }).length, cts = FM.toCents;
          return part(name + ' × ' + n, { cabinetsCents: cts(c.cabinets), discountCents: cts(c.discount), laborCents: cts(c.assembly), gaCents: cts(c.ga), taxCents: cts(c.tax), totalCents: cts(c.total) }, n, cts(c.costTotal));
        }) };
        (W.changeOrders || []).forEach(function (wc) {   // the executed change order, with its lines and its own pricing
          var co = x.changeOrders.filter(function (c) { return c.number === wc.number; })[0]; if (!co) return;
          var pt = wc.printed, cents = FM.toCents;
          co.kind = 'charge'; co.reason = wc.reason; co.due = wc.due;
          co.added = wc.lines.map(function (l) { return { sku: l.sku, desc: l.desc, qty: l.qty }; }); co.removed = [];
          co.pricing = { discountPctOfCost: wc.pricing.discountPctOfCost, gaPct: wc.pricing.gaPct, taxPct: wc.pricing.taxPct, labor: [{ role: 'Assembly', rateCents: cents(wc.pricing.assembly.rate), hours: wc.pricing.assembly.hours }] };
          co.priced = { printed: true, lines: wc.lines.map(function (l) { return { sku: l.sku, desc: l.desc, qty: l.qty, unitCents: cents(l.unit), totalCents: cents(l.total) }; }),
            summary: { cabinetsCents: cents(pt.cabinets), discountCents: -cents(pt.discount), laborCents: cents(pt.assembly), gaCents: cents(pt.ga), taxCents: cents(pt.tax), totalCents: cents(pt.total) } };
          co.taxCents = cents(pt.tax); co.costCents = cents(wc.costTotal); co.costIsEstimate = !!wc.costIsEstimate;
          x.taxCents += co.taxCents; x.costCents += co.costCents;
          x.costNote = wc.costIsEstimate ? 'Change order ' + wc.number + ' cost is worked back from its ' + wc.pricing.discountPctOfCost + '% discount (the PDF has no unit costs).' : null;
          (wc.documents || []).forEach(function (d) { x.documents.push(Object.assign({ jobCode: x.jobCode, changeOrder: wc.number }, d)); });
        });
        x.pricing = { markupPct: null, discountPctOfCost: W.pricing.mfrDiscountPct, gaPct: W.pricing.gaPct, taxPct: W.pricing.taxPct, note: 'Markup set per model (18–72%).' };
        x.contacts.signer = W.signer;
      }
      if (B && x.jobCode === B.jobCode) {
        var k = B.model.contract;
        x.taxCents = FM.toCents(k.tax);
        x.costCents = B.model.screenTotals ? FM.toCents(B.model.screenTotals.costCharged) : null;
        x.pricing = { markupPct: B.pricing.defaultMarkupPct, discountPctOfCost: B.pricing.mfrDiscountPct, gaPct: B.pricing.gaPct, taxPct: B.pricing.taxPct,
                      assemblyCents: Math.round(B.model.assembly.rate * 100 * B.model.assembly.hours) };
        x.color = B.color;
        var so = (B.supplierOrders || [])[0];
        (B.changeOrders || []).forEach(function (c) {
          x.changeOrders.push({ id: x.jobCode + '-co' + c.number, number: c.number, date: c.date, kind: c.kind, status: 'approved', amountCents: 0,
            reason: 'Backordered item substituted', removed: c.removed, added: c.added.map(function (a) { return { sku: a.sku, desc: a.desc, qty: a.qty, unitCostCents: FM.toCents(a.unitCost) }; }),
            supplierOrder: so ? { number: so.orderNumber, paidCents: FM.toCents(so.total) } : null,
            supplierCreditCents: c.supplierCredit == null ? null : FM.toCents(c.supplierCredit),
            absorbedCents: so ? FM.toCents(so.total) - (c.supplierCredit ? FM.toCents(c.supplierCredit) : 0) : 0, absorbedIsEstimate: c.supplierCredit == null,
            inLines: true });   // the job's cabinet lines already show this change
        });
        x.absorbedCents = x.changeOrders.reduce(function (t, c) { return t + (c.absorbedCents || 0); }, 0);
        x.documents = (B.documents || []).filter(function (d) { return d.jobCode === x.jobCode; });
        x.grandfathered = { signedCents: FM.toCents(k.total) };
        var cts = FM.toCents, item = cts(k.cabinets) - cts(k.discount) + cts(k.assembly) + cts(k.ga) + cts(k.tax);
        x.charges = { parts: [part(B.project || 'Penrose', { cabinetsCents: cts(k.cabinets), discountCents: cts(k.discount), laborCents: cts(k.assembly), gaCents: cts(k.ga), taxCents: cts(k.tax), totalCents: item }, 1, x.costCents),
          part('Agreed bid price above the itemized quote (grandfathered)', { otherCents: cts(k.total) - item, totalCents: cts(k.total) - item }, 1, 0, 'agreed')] };
      }
      if (B && W && x.jobCode === W.jobCode) x.documents = (B.documents || []).filter(function (d) { return d.jobCode === x.jobCode; }).concat(x.documents);
      return x;
    });
    return { version: VERSION, today: S.today, jobs: jobs, log: [], seq: 0, company: src.company ? clone(src.company) : null };
  }

  /* Data saved before a job had its charge breakdown (or before Willow Creek change order 1 had its lines) picks those up
     from the seed, so the books never show a job as one unexplained number. Only fills what's missing; never overwrites. */
  function upgrade(state, seed) {
    if (!state.company && seed.company) state.company = clone(seed.company);   // saved before the company books came over (2.10.0)
    (state.jobs || []).forEach(function (j) {
      var s = (seed.jobs || []).filter(function (x) { return x.jobCode === j.jobCode; })[0];
      // a supplier credit learned later (Penrose CO 1 refund, Nov 4) replaces what the saved courtesy change order assumed
      if (s) (j.changeOrders || []).forEach(function (co) {
        var sc = (s.changeOrders || []).filter(function (x) { return x.id === co.id && x.kind === 'courtesy'; })[0];
        if (!sc || co.supplierCreditCents === sc.supplierCreditCents) return;
        co.supplierCreditCents = sc.supplierCreditCents; co.absorbedCents = sc.absorbedCents; co.absorbedIsEstimate = sc.absorbedIsEstimate;
        j.absorbedCents = (j.changeOrders || []).filter(function (x) { return x.kind === 'courtesy'; }).reduce(function (t, x) { return t + (x.absorbedCents || 0); }, 0);
      });
      if (s) (j.changeOrders || []).forEach(function (co) {
        // a cost that was worked back (an estimate) is replaced once the real one is known (Willow Creek CO 1, Nov 5)
        var sc = (s.changeOrders || []).filter(function (x) { return x.id === co.id; })[0];
        if (!sc || !co.costIsEstimate || sc.costIsEstimate || sc.costCents == null || co.costCents === sc.costCents) return;
        if (j.costCents != null) j.costCents += sc.costCents - (co.costCents || 0);
        co.costCents = sc.costCents; co.costIsEstimate = false; j.costNote = s.costNote === undefined ? null : s.costNote;
      });
      // payments recorded in the existing tool after this data was saved (Penrose invoice 3, Willow Creek CO 1 invoice)
      if (s) (j.invoices || []).forEach(function (inv) {
        var si = (s.invoices || []).filter(function (x) { return x.id === inv.id; })[0];
        if (!si || (inv.payments || []).length || !(si.payments || []).length || si.amountCents !== inv.amountCents) return;
        inv.payments = clone(si.payments); if (si.status) inv.status = si.status;
      });
      // documents added to the seed later (Braddy change order 1 PDF, Nov 6) join saved jobs; uploads already there stay
      if (s) { var had = {}; (j.documents || []).forEach(function (d) { had[d.file] = true; }); j.documents = (j.documents || []).concat((s.documents || []).filter(function (d) { return !had[d.file]; }).map(clone)); }
      // a check note the owner has since answered (Braddy CO 1 VSB30, Nov 6) is replaced by the seed's wording
      if (s) (j.documents || []).forEach(function (d) {
        var sd = (s.documents || []).filter(function (x) { return x.file === d.file && !x.uploadedBy; })[0]; if (!sd || !d.flag || sd.flag) return;
        delete d.flag; d.note = sd.note; d.contains = sd.contains;
      });
      // a removed line learned later (Braddy CO 1: VSB30 3 → 2, owner Nov 6) joins the saved courtesy change order
      if (s) (j.changeOrders || []).forEach(function (co) {
        var sc = (s.changeOrders || []).filter(function (x) { return x.id === co.id && x.kind === 'courtesy'; })[0]; if (!sc) return;
        var have = {}; (co.removed || []).forEach(function (r) { have[r.sku] = true; });
        var more = (sc.removed || []).filter(function (r) { return !have[r.sku]; });
        if (more.length) co.removed = (co.removed || []).concat(more.map(clone));
      });
      if (!s || j.charges || !s.charges) return;
      j.charges = clone(s.charges);
      (j.changeOrders || []).forEach(function (co) {
        var sc = (s.changeOrders || []).filter(function (x) { return x.id === co.id; })[0]; if (!sc || co.priced || !sc.priced) return;
        ['kind', 'priced', 'pricing', 'added', 'removed', 'due', 'costIsEstimate'].forEach(function (k) { if (sc[k] !== undefined) co[k] = clone(sc[k]); });
        j.taxCents = (j.taxCents || 0) + (sc.taxCents || 0) - (co.taxCents || 0); if (j.costCents != null) j.costCents += (sc.costCents || 0) - (co.costCents || 0);
        co.taxCents = sc.taxCents; co.costCents = sc.costCents;
      });
      if (s.costNote !== undefined) j.costNote = s.costNote;
      var have = {}; (j.documents || []).forEach(function (d) { have[d.file] = true; });
      j.documents = (j.documents || []).concat((s.documents || []).filter(function (d) { return !have[d.file]; }).map(clone));
    });
  }

  function counts(j) { return !j.testVoid && !j.designTemplate; }   // designs in the library (FMDesigns) are never jobs

  /*
   * Charges on a job, broken out (HANDOFF §30). One part per model / house group, per change order, and for any agreed
   * (bid or grandfathered) difference. Every part: cabinets (at sell), discount (negative), labor (assembly), G&A, other,
   * sales tax, total and cabinet cost. The parts always add up to the contract total; a gap is shown as its own row.
   * Gross profit = revenue (contract − sales tax) − cabinet cost − courtesy absorbed. Assembly labor and G&A count as
   * profit: the tool records no wage cost against them (owner, Nov 4 2026).
   */
  function part(label, s, n, costCents, kind) {
    n = n || 1;
    var known = (s.cabinetsCents || 0) - Math.abs(s.discountCents || 0) + (s.laborCents || 0) + (s.gaCents || 0) + (s.otherCents || 0) + (s.taxCents || 0);
    if (s.totalCents != null && known !== s.totalCents) s = Object.assign({}, s, { otherCents: (s.otherCents || 0) + s.totalCents - known });   // pennies the printed parts don't add to
    return { label: label, kind: kind || 'model', qty: n, cabinetsCents: (s.cabinetsCents || 0) * n, discountCents: -Math.abs(s.discountCents || 0) * n, laborCents: (s.laborCents || 0) * n,
      gaCents: (s.gaCents || 0) * n, otherCents: (s.otherCents || 0) * n, taxCents: (s.taxCents || 0) * n, totalCents: (s.totalCents || 0) * n, costCents: costCents == null ? null : costCents * n };
  }
  var KEYS = ['cabinetsCents', 'discountCents', 'laborCents', 'gaCents', 'otherCents', 'taxCents', 'totalCents'];
  function charges(job) {
    var parts = ((job.charges && job.charges.parts) || []).map(clone);
    (job.changeOrders || []).filter(function (c) { return FM.coCountsTowardContract(c) && c.kind !== 'courtesy' && c.amountCents; }).forEach(function (c) {
      var label = 'Change order ' + c.number;
      if (c.priced && c.priced.summary && c.kind !== 'custom') parts.push(part(label, c.priced.summary, 1, c.costCents == null ? null : c.costCents, 'change_order'));
      else parts.push(part(label + ' (agreed amount)', { otherCents: c.amountCents - (c.taxCents || 0), taxCents: c.taxCents || 0, totalCents: c.amountCents }, 1, c.costCents == null ? null : c.costCents, 'change_order'));
    });
    var contract = FM.contractSummary(job).currentCents, sumOf = function (k) { return parts.reduce(function (t, p) { return t + p[k]; }, 0); };
    var gap = contract - sumOf('totalCents');
    if (gap) {
      var taxGap = (job.taxCents || 0) - sumOf('taxCents'), small = Math.abs(gap) <= 100 && !taxGap;
      parts.push(part(small ? 'Rounding (as printed by the old tool)' : parts.length ? 'Not broken out' : 'Not broken out (no line detail on file)',
        { otherCents: gap - (small ? 0 : taxGap), taxCents: small ? 0 : taxGap, totalCents: gap }, 1, null, 'gap'));
    }
    var totals = {}; KEYS.forEach(function (k) { totals[k] = sumOf(k); });
    var known = parts.filter(function (p) { return p.costCents != null; });
    totals.costCents = known.length ? known.reduce(function (t, p) { return t + p.costCents; }, 0) : null;
    totals.revenueCents = totals.totalCents - totals.taxCents;
    return { parts: parts, totals: totals };
  }

  /* What we actually paid suppliers (job costs, HANDOFF §42), or null when nothing is logged. */
  function actualCost(job) { var l = (job.jobCosts || []).filter(function (e) { return !e.removed; }); return l.length ? l.reduce(function (t, e) { return t + (e.totalCents || 0); }, 0) : null; }

  /* The shape Company Books (FMBooks) reads. */
  function toBooks(job) {
    var s = FM.contractSummary(job);
    return { jobCode: job.jobCode, customer: job.customer, project: job.projectName, stage: job.stage,
      contractedOn: job.contractedOn || null, quoteDate: job.quoteDate || null, deliveryDate: job.deliveryDate || null,
      contractCents: s.currentCents, taxCents: job.taxCents || 0, costCents: job.costCents == null ? null : job.costCents,
      absorbedCents: job.absorbedCents || 0, actualCostCents: actualCost(job), invoices: job.invoices, testVoid: !!job.testVoid, charges: charges(job),
      legacy: !!(job.source && job.source.system === 'legacy') };   /* 2.19.1: imported jobs were invoiced in the old tool (FMBooks.isIssued) */
  }

  var METHODS = { check: 'Check', ach: 'ACH / bank transfer', card: 'Card', cash: 'Cash' };

  /* ===== Project drafts (2.20.0, FIX-PLAN item 31, HANDOFF §56) =====
     A New project form that someone leaves partway is kept in state.projectDrafts (added when the first one is saved), shared with
     everyone and labeled with who started it. A draft is not a job: it never counts in the Dashboard, Pipeline or any total. It stays
     until someone continues it into a project or deletes it. */
  var DRAFT_STEPS = ['Customer', 'Homes', 'Cabinets', 'Price', 'Review'];
  function draftCustomer(d) { return d ? String(d.customer === '__new' ? d.newCustomer || '' : d.customer || '').trim() : ''; }
  function draftLines(d) { return ((d && d.models) || []).reduce(function (n, m) { return n + ((m && m.lines) || []).length; }, 0); }
  function hasDraftWork(d) { return !!(d && (draftCustomer(d) || String(d.project || '').trim() || draftLines(d))); }
  function draftName(d) {
    var cu = draftCustomer(d), pr = String((d && d.project) || '').trim();
    return cu && pr ? cu + ' · ' + pr : cu || pr || 'Untitled draft';
  }
  function draftSummary(d) {
    var step = Math.max(0, Math.min(DRAFT_STEPS.length - 1, +(d && d.step) || 0)), lines = draftLines(d);
    var homes = ((d && d.models) || []).reduce(function (n, m) { return n + (+(m && m.qty) || 0); }, 0);
    var bits = ['Step ' + (step + 1) + ' of ' + DRAFT_STEPS.length + ' · ' + DRAFT_STEPS[step]];
    if (lines) bits.push(lines + ' cabinet line' + (lines === 1 ? '' : 's'));
    if (homes > 1) bits.push(homes + ' homes');
    return { id: d && d.draftId, customer: draftCustomer(d), project: String((d && d.project) || '').trim(), startedBy: (d && d.startedBy) || 'unknown', startedAt: (d && d.startedAt) || null,
      updatedBy: (d && (d.updatedBy || d.startedBy)) || 'unknown', updatedAt: (d && (d.updatedAt || d.startedAt)) || null, step: step, stepName: DRAFT_STEPS[step], progress: bits.join(' · ') };
  }

  function create(opts) {
    opts = opts || {};
    var storage = opts.storage || null;
    var state = (storage && storage.load && storage.load()) || clone(opts.seed);
    /* Live data is never overwritten by an update (owner, Nov 9). The seed corrections in upgrade() are for the preview only;
       a live store (opts.live) skips them and can't be reset. Changes to live records go through the tool, logged with who did it. */
    if (opts.seed && state !== opts.seed && !opts.live) upgrade(state, opts.seed);
    /* Nothing entered gets lost (HANDOFF §41). A live storage adapter's save may return a promise: until it resolves, the change
       is also kept in opts.journal (the browser) and status() reports it pending; a failure is reported and the journal kept, so
       the next load puts it back. The preview's storage saves at once. */
    var st = { pending: 0, failed: null, since: 0, savedAt: null, restored: 0 }, listeners = [];
    if (opts.journal && opts.journal.read) { var jr0 = null; try { jr0 = opts.journal.read(); } catch (e) { jr0 = null; } if (jr0 && jr0.state && jr0.changes) { state = jr0.state; st.restored = jr0.changes; } }
    function notify() { listeners.forEach(function (f) { try { f(st); } catch (e) { /* ignore */ } }); }
    function save() {
      if (!storage || !storage.save) return;
      var r; try { r = storage.save(state); } catch (e) { st.failed = e.message || 'save failed'; notify(); return; }
      if (r && typeof r.then === 'function') {
        if (!st.pending) st.since = Date.now(); st.pending++;
        if (opts.journal && opts.journal.write) { try { opts.journal.write({ state: state, changes: st.pending, at: new Date().toISOString() }); } catch (e) { /* storage full: still saving */ } }
        r.then(function () { st.pending--; st.failed = null; st.savedAt = new Date().toISOString(); if (!st.pending && opts.journal && opts.journal.clear) opts.journal.clear(); notify(); },
               function (e) { st.pending--; st.failed = (e && e.message) || 'save failed'; notify(); });
        notify();
      } else st.savedAt = new Date().toISOString();
    }
    function job(code) { return state.jobs.filter(function (j) { return j.jobCode === code; })[0] || null; }
    function log(jobCode, text, by, at) {
      state.seq += 1;
      state.log.unshift({ id: state.seq, jobCode: jobCode, text: text, by: by || 'unknown', at: at || new Date().toISOString() });
    }
    return {
      VERSION: VERSION, METHODS: METHODS,
      status: function () { return { pending: st.pending, failed: st.failed, since: st.since, savedAt: st.savedAt, restored: st.restored }; },
      onStatus: function (fn) { listeners.push(fn); },
      get state() { return state; },
      /* Jobs that count. Jobs marked Test / Void are left out of every list, total and report; pass { all: true } to include them. */
      jobs: function (o) { return o && o.all ? state.jobs : state.jobs.filter(counts); },
      job: job,
      books: function () { return state.jobs.filter(counts).map(toBooks); },
      /* Test / Void (HANDOFF §29): Full access only, a reason, logged; the stage is kept so Restore puts it back exactly. */
      markTestVoid: function (code, reason, user, at) {
        var j = job(code); if (!j) return { ok: false, error: 'No job ' + code + '.' };
        if (!user || user.access !== 'full') return { ok: false, error: 'Only someone with Full access can mark a project Test / Void.' };
        if (j.testVoid) return { ok: false, error: 'This project is already marked Test / Void.' };
        if (!String(reason || '').trim()) return { ok: false, error: 'Say why, for example "test project" or "entered twice".' };
        var paid = j.invoices.reduce(function (t, i) { return t + FM.invoicePaidCents(i); }, 0);
        return this.update(code, function (x) { x.testVoid = { reason: String(reason).trim(), by: user.name, on: (at || new Date().toISOString()).slice(0, 10), paidCents: paid }; return x; },
          'Marked Test / Void by ' + user.name + ': ' + String(reason).trim() + '. Left out of every total, report and list.' + (paid ? ' Its ' + FM.fmt(paid) + ' of recorded payments no longer count.' : ''), user.name, at);
      },
      restore: function (code, user, at) {
        var j = job(code); if (!j) return { ok: false, error: 'No job ' + code + '.' };
        if (!user || user.access !== 'full') return { ok: false, error: 'Only someone with Full access can restore a project.' };
        if (!j.testVoid) return { ok: false, error: 'This project isn\'t marked Test / Void.' };
        return this.update(code, function (x) { delete x.testVoid; return x; }, 'Restored by ' + user.name + ' (was Test / Void). It counts again, at the stage it had.', user.name, at);
      },
      /* Company P&L and Balance Sheet (FMCompany). Changes are made with FMCompany.setMonth / setStandard / setBalance,
         which check Full access, then saved here and logged under 'COMPANY'. */
      company: function () { return state.company; },
      saveCompany: function (r, by, at) {
        if (!r || !r.ok) return r || { ok: false, error: 'Nothing to save.' };
        state.company = clone(r.company); log('COMPANY', r.text, by, at); save();
        return { ok: true, company: state.company };
      },
      log: function (jobCode) { return state.log.filter(function (e) { return !jobCode || e.jobCode === jobCode; }); },
      /* Company settings (HANDOFF §39): the finance email. Full access only; logged. */
      settings: function () { return state.settings || {}; },
      saveSetting: function (key, value, user, at) {
        if (!user || user.access !== 'full') return { ok: false, error: 'Only someone with Full access can change company settings.' };
        if (key === 'financeEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ''))) return { ok: false, error: 'Enter a full email address.' };
        if (key === 'reviewLink' && value && !/^https:\/\/\S+$/.test(String(value))) return { ok: false, error: 'Enter the full review link, starting with https://' };
        if (key === 'cabinetColors') {   // Designs → colors (HANDOFF §44): catalog keys or { key, name, hex }
          if (!Array.isArray(value) || value.some(function (x) { return !(typeof x === 'string' && x) && !(x && typeof x === 'object' && x.key && x.name && /^#[0-9a-f]{6}$/i.test(x.hex || '')); })) return { ok: false, error: 'That color list isn\'t valid.' };
          state.settings = state.settings || {}; var was0 = (state.settings.cabinetColors || []).length; state.settings.cabinetColors = JSON.parse(JSON.stringify(value));
          log('COMPANY', 'Cabinet colors changed by ' + user.name + ' (' + was0 + ' → ' + value.length + ' on the list).', user.name, at); save();
          return { ok: true };
        }
        if (key === 'priceBook') {   // Company → Price book (HANDOFF §48): { targetMarginPct, minMarginPct, categories, skus }, logged with what changed
          var PB = typeof FMPriceBook !== 'undefined' ? FMPriceBook : (function () { try { return require('./fm-phase2-pricebook.js'); } catch (e) { return null; } }()), pb = value && value.book, why = value && value.text;
          if (!pb || (PB && !PB.valid(pb))) return { ok: false, error: 'That price book isn\'t valid.' };
          state.settings = state.settings || {}; state.settings.priceBook = JSON.parse(JSON.stringify(pb));
          log('COMPANY', 'Price book: ' + (why || 'changed by ' + user.name + '.'), user.name, at); save();
          return { ok: true };
        }
        if (key === 'emailTemplates') {   // Company → Email templates (HANDOFF §43): { <kind>: { subject, body } }, a blank one goes back to the original wording
          if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, error: 'Nothing to save.' };
          state.settings = state.settings || {}; var kinds = Object.keys(value).filter(function (k) { var t = value[k] || {}; return String(t.subject || '').trim() || String(t.body || '').trim(); }), keep = {};
          kinds.forEach(function (k) { keep[k] = { subject: String(value[k].subject || ''), body: String(value[k].body || '') }; });
          state.settings.emailTemplates = keep; log('COMPANY', 'Email templates changed by ' + user.name + (kinds.length ? ' (reworded: ' + kinds.join(', ') + ').' : ' (all back to the original wording).'), user.name, at); save();
          return { ok: true };
        }
        state.settings = state.settings || {}; var was = state.settings[key]; state.settings[key] = value;
        log('COMPANY', 'Setting ' + key + ' changed' + (was ? ' from ' + was : '') + ' to ' + value + ' by ' + user.name + '.', user.name, at); save();
        return { ok: true };
      },
      /* "Need an update?" requests (FMRequests, HANDOFF §36). Kept in their own list, never inside a job; logged under 'REQUESTS'. */
      requests: function () { return state.requests || []; },
      nextRequestNumber: function () { return (state.requests || []).reduce(function (m, r) { return Math.max(m, r.number || 0); }, 0) + 1; },
      addRequest: function (req, by, at) {
        if (!req || !req.id) return { ok: false, error: 'Nothing to save.' };
        state.requests = state.requests || [];
        if (state.requests.some(function (r) { return r.id === req.id; })) return { ok: false, error: req.id + ' is already saved.' };
        state.requests.unshift(clone(req)); log('REQUESTS', req.id + ' sent by ' + req.by + ': ' + req.where + '.', by, at); save();
        return { ok: true, request: state.requests[0] };
      },
      updateRequest: function (req, text, by, at) {
        var i = (state.requests || []).map(function (r) { return r.id; }).indexOf(req && req.id);
        if (i < 0) return { ok: false, error: 'No request ' + (req && req.id) + '.' };
        state.requests[i] = clone(req); if (text) log('REQUESTS', text, by, at); save();
        return { ok: true, request: state.requests[i] };
      },
      /* Project drafts (2.20.0): see draftSummary above. Never part of jobs(), so never in any total. */
      projectDrafts: function () {
        return (state.projectDrafts || []).slice().sort(function (a, b) { return String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')); });
      },
      projectDraft: function (id) { return (state.projectDrafts || []).filter(function (x) { return x.draftId === id; })[0] || null; },
      saveProjectDraft: function (draft, by, at) {
        if (!hasDraftWork(draft)) return { ok: false, error: 'Add the customer or a project name first.' };
        var when = at || new Date().toISOString(), d = clone(draft); delete d.errors;
        state.projectDrafts = state.projectDrafts || [];
        var i = d.draftId ? state.projectDrafts.map(function (x) { return x.draftId; }).indexOf(d.draftId) : -1, created = i < 0;
        if (created) {
          if (!d.draftId) d.draftId = 'PD-' + when.replace(/\D/g, '').slice(0, 14) + '-' + Math.random().toString(36).slice(2, 6);
          d.startedBy = d.startedBy || by || 'unknown'; d.startedAt = d.startedAt || when;
        } else { d.startedBy = state.projectDrafts[i].startedBy; d.startedAt = state.projectDrafts[i].startedAt; }
        d.updatedBy = by || 'unknown'; d.updatedAt = when;
        if (created) { state.projectDrafts.unshift(d); log('DRAFTS', 'Project draft started by ' + d.startedBy + ': ' + draftName(d) + '.', by, when); }
        else state.projectDrafts[i] = d;
        save();
        return { ok: true, draft: d, created: created };
      },
      /* why: 'created' (it became a project) or 'deleted' */
      removeProjectDraft: function (id, why, by, at, jobCode) {
        var i = (state.projectDrafts || []).map(function (x) { return x.draftId; }).indexOf(id);
        if (i < 0) return { ok: false, error: 'That draft is gone; someone may have just continued or deleted it.' };
        var d = state.projectDrafts.splice(i, 1)[0];
        log(jobCode || 'DRAFTS', why === 'created' ? 'Project draft ' + draftName(d) + ' (started by ' + d.startedBy + ') became ' + jobCode + '.' : 'Project draft deleted by ' + (by || 'unknown') + ': ' + draftName(d) + ' (started by ' + d.startedBy + ').', by, at);
        save();
        return { ok: true, draft: d };
      },
      /* Wholesale Cabinets mail-in (FMMailIn, HANDOFF §46): emails read from the forwarding inbox. Kept in their own list (state.mailIn,
         added when the first one arrives), never deleted; logged under 'MAIL'. An item never holds the raw email. */
      mailIn: function () { return state.mailIn || []; },
      addMailIn: function (item, at) {
        if (!item || !item.id) return { ok: false, error: 'Nothing to save.' };
        state.mailIn = state.mailIn || [];
        if (state.mailIn.some(function (m) { return m.id === item.id; })) return { ok: false, duplicate: true, error: 'That email is already in the inbox.' };
        var keep = clone(item); delete keep.raw;
        state.mailIn.unshift(keep); log('MAIL', 'Email from ' + (keep.from || 'unknown') + ': ' + keep.subject + (keep.status === 'ignored' ? ' (not for a job: ' + keep.reason + ')' : '') + '.', 'Mail-in', at); save();
        return { ok: true, item: state.mailIn[0] };
      },
      /* Only the inbox fields change: filed on a job, set aside, or back to waiting. What was read from the email stays as it was. */
      updateMailIn: function (id, patch, text, by, at) {
        var m = (state.mailIn || []).filter(function (x) { return x.id === id; })[0];
        if (!m) return { ok: false, error: 'No email ' + id + '.' };
        if (patch.status && ['waiting', 'filed', 'ignored'].indexOf(patch.status) < 0) return { ok: false, error: 'Unknown status.' };
        ['status', 'jobCode', 'filedBy', 'filedOn', 'auto', 'reason', 'error'].forEach(function (k) { if (patch[k] !== undefined) m[k] = patch[k]; });
        if (text) log(m.jobCode || 'MAIL', text, by, at); save();
        return { ok: true, item: m };
      },
      reset: function () { if (opts.live) return { ok: false, error: 'Live data is never reset. Reset sample data is for the preview only.' }; state = clone(opts.seed); save(); return { ok: true }; },
      /* Add a new job (from the New Project flow). Job codes must be unique. */
      addJob: function (j, by, at) {
        if (job(j.jobCode)) return { ok: false, error: 'Job ' + j.jobCode + ' already exists.' };
        state.jobs.unshift(clone(j)); log(j.jobCode, 'Project created by ' + by + '.', by, at); save();
        return { ok: true, job: job(j.jobCode) };
      },
      /* Change a job with fn(copy) → copy; logs `text`. Returns the new job. */
      update: function (code, fn, text, by, at) {
        var i = state.jobs.findIndex(function (j) { return j.jobCode === code; });
        if (i < 0) return { ok: false, error: 'No job ' + code + '.' };
        var next = fn(clone(state.jobs[i]));
        if (!next || next.jobCode !== code) return { ok: false, error: 'The change didn\'t return the job.' };
        state.jobs[i] = next; if (text) log(code, text, by, at); save();
        return { ok: true, job: next };
      },
      /* Today's date (YYYY-MM-DD) as the store knows it. Saved data keeps the date it was first made (the import date), so the app
         calls setToday() with the real date on every load; otherwise a payment dated after the import is wrongly called "in the
         future" (staging, Dec 4 2026: saved today was 2026-11-05). Only moves forward; a clock field, not a record, so no data changes. */
      today: function () { return state.today; },
      setToday: function (iso) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return { ok: false, error: 'Today must be YYYY-MM-DD.' };
        if (!state.today || iso > state.today) state.today = iso;
        return { ok: true, today: state.today };
      },
      /* Record a payment on an invoice. */
      recordPayment: function (code, invId, p, by, at) {
        var j = job(code); if (!j) return { ok: false, errors: ['No job ' + code + '.'] };
        var inv = j.invoices.filter(function (x) { return x.id === invId; })[0]; if (!inv) return { ok: false, errors: ['No invoice ' + invId + '.'] };
        var owed = inv.amountCents - FM.invoicePaidCents(inv), errs = [], refund = inv.amountCents < 0;
        if (!(p.amountCents > 0)) errs.push(refund ? 'Enter the amount refunded.' : 'Enter the amount received.');
        else if (refund ? p.amountCents > -owed : p.amountCents > owed) errs.push(refund ? 'That\'s more than the ' + FM.fmt(-owed) + ' credit still owed.' : 'That\'s more than the ' + FM.fmt(owed) + ' still owed on this invoice.');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) errs.push('Enter the date it was received.');
        else if (p.date > state.today) errs.push('The date can\'t be in the future (today is ' + state.today + ').');
        if (!METHODS[p.method]) errs.push('Choose how it was paid.');
        if (p.method === 'check' && !String(p.reference || '').trim()) errs.push('Enter the check number.');
        if (errs.length) return { ok: false, errors: errs };
        var r = this.update(code, function (x) {
          x.invoices = x.invoices.map(function (v) { if (v.id !== invId) return v; v.payments = (v.payments || []).concat([{ amountCents: refund ? -p.amountCents : p.amountCents, date: p.date, method: p.method, reference: String(p.reference || '').trim(), by: by || null, at: at || null }]); return v; });
          return x;
        }, (refund ? 'Refund of ' : 'Payment of ') + FM.fmt(p.amountCents) + ' recorded on ' + inv.label + ' (' + METHODS[p.method] + (p.reference ? ' ' + p.reference : '') + ').', by, at);
        return { ok: true, job: r.job };
      },
      /* Add a check number (or other reference) to a payment that was recorded without one. Only fills a blank reference;
         an existing one is never overwritten (HANDOFF §0 rule 9). Logged with who added it. */
      setPaymentReference: function (code, invId, index, reference, by, at) {
        var j = job(code); if (!j) return { ok: false, error: 'No job ' + code + '.' };
        var inv = j.invoices.filter(function (x) { return x.id === invId; })[0]; if (!inv) return { ok: false, error: 'No invoice ' + invId + '.' };
        var pay = (inv.payments || [])[index]; if (!pay) return { ok: false, error: 'No such payment.' };
        var ref = String(reference || '').trim();
        if (!ref) return { ok: false, error: pay.method && pay.method !== 'check' ? 'Enter the last 4 digits or a reference.' : 'Enter the check number.' };
        if (String(pay.reference || '').trim()) return { ok: false, error: 'This payment already has ' + pay.reference + '.' };
        var r = this.update(code, function (x) {
          x.invoices.forEach(function (v) { if (v.id === invId) { v.payments[index].reference = ref; if (!v.payments[index].method) v.payments[index].method = 'check'; } });
          return x;
        }, 'Check number ' + ref + ' added to the ' + FM.fmt(pay.amountCents) + ' payment of ' + pay.date + ' on ' + inv.label + '.', by, at);
        return { ok: true, job: r.job };
      }
    };
  }

  /* Browser storage for the preview only (one viewer, one device). Never used for production data. */
  function browserStorage(key) {
    return {
      load: function () { try { var s = window.localStorage.getItem(key); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
      save: function (st) { try { window.localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* storage unavailable: keep in memory */ } }
    };
  }

  return { VERSION: VERSION, hasDraftWork: hasDraftWork, draftSummary: draftSummary, draftName: draftName, seed: seed, upgrade: upgrade, toBooks: toBooks, counts: counts, charges: charges, part: part, create: create, browserStorage: browserStorage, METHODS: METHODS };
}));
