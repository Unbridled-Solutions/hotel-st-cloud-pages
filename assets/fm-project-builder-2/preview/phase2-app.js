/*
 * Project Builder · Phase 2 app (preview). Screens only: every rule lives in src/ (FMPhase1, FMQuote, FMDocs,
 * FMBooks, FMStore, FMContract, FMChangeOrder, FMBid). Data is the sample jobs, saved in this browser only.
 * Routes (hash): #/books/<dashboard|pipeline|deposits|reconcile|pnl|company|jobbalances|balance|exports>, #/projects, #/new,
 *                #/job/<code>/<overview|cabinets|elevations|changes|contract|invoices|documents|activity>, #/users, #/measure[/<visit>]
 */
(function () {
  'use strict';
  var FM = window.FMPhase1, Q = window.FMQuote, D = window.FMDocs, BK = window.FMBooks, ST = window.FMStore;
  var W = window.FM_WILLOW_ORDER, B = window.FM_BRADDY_ORDER, SAMPLE = window.FM_SAMPLE, TODAY = SAMPLE.today;
  var root = document.getElementById('p2');
  var SEED = ST.seed({ sample: SAMPLE, willow: W, braddy: B, company: window.FMCompany && window.FM_COMPANY_LEGACY ? window.FMCompany.fromLegacy(window.FM_COMPANY_LEGACY) : null });
  var DEMO = demoQuote(); SEED.jobs.push(DEMO);
  var LIVE = !!(window.FM_CONFIG && window.FM_CONFIG.live);
  var store = ST.create({ live: LIVE, seed: SEED, storage: (window.FM_CONFIG && window.FM_CONFIG.storage) || ST.browserStorage('fm_phase2_preview') });
  // The real date, every load: saved data keeps its import date, which wrongly blocked payments received after it (2.17.2).
  // Hermes: keep this line right after your own ST.create(...) line (live storage).
  if (store.setToday) store.setToday(TODAY);
  // Live: the server's storage saves asynchronously; show "Not saved yet" and ask before leaving while a save is pending (HANDOFF §41)
  if (store.onStatus) store.onStatus(function () { if (typeof render === 'function') setTimeout(render, 0); });
  window.addEventListener('beforeunload', function (e) { var s0 = store.status && store.status(); if (s0 && s0.pending) { e.preventDefault(); e.returnValue = ''; } });
  if (!LIVE && !store.job(DEMO.jobCode)) store.addJob(DEMO, 'Sample data');

  /* ---------- users (HANDOFF §23): everyone has full access for now; a Coordinator level can be added later ---------- */
  var ACCESS = { full: 'Full access', coordinator: 'Coordinator' };
  var DEFAULT_USERS = [
    { id: 'kristy', name: 'Kristy Slaughenhaupt', email: 'kslaugh@unbridled.com', access: 'full', canSign: true },
    { id: 'tayler', name: 'Tayler Slaughenhaupt', email: '', access: 'full', canSign: true },
    { id: 'lindsay', name: 'Lindsay Wyss', email: 'lwyss@unbridled.com', access: 'full', canSign: true },
    { id: 'tim', name: 'Tim Slaughenhaupt', email: 'tslaugh@unbridled.com', access: 'full', canSign: true }
  ];
  var USERS_KEY = 'fm_phase2_users', users;
  try { users = JSON.parse(window.localStorage.getItem(USERS_KEY) || 'null'); } catch (e) { users = null; }
  if (!Array.isArray(users) || !users.length) users = JSON.parse(JSON.stringify(DEFAULT_USERS));
  // emails the owner has since given fill in blanks on a list saved earlier in this browser
  users.forEach(function (u) { var d = DEFAULT_USERS.filter(function (x) { return x.id === u.id; })[0]; if (d && !u.email && d.email) u.email = d.email; });
  function saveUsers() { try { window.localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (e) { /* preview only */ } }
  var ui = { actor: 'lindsay', filter: 'all', q: '', open: {}, viewer: null, pay: null, act: null, period: 'ytd' };
  try { ui.actor = window.localStorage.getItem('fm_phase2_actor') || 'lindsay'; } catch (e) { /* default */ }
  function me() {
    var x = users.filter(function (u) { return u.id === ui.actor; })[0] || users[0];
    return { id: x.id, name: x.name, role: ACCESS[x.access] || x.access, access: x.access };
  }
  window.P2Users = {
    list: function () { return users; },
    signers: function () { return users.filter(function (u) { return u.canSign; }).map(function (u) { return { name: u.name, email: u.email }; }); },
    approvers: function () { return users.filter(function (u) { return u.access === 'full'; }).map(function (u) { return u.name; }); }
  };

  /* A sample quote so the Elevations tab has something to work on (preview only; never migrated).
     Cabinets are the San Luis model from the Willow Creek order, priced on the company defaults. */
  function demoQuote() {
    var K = window.FMContract, m = W.models['San Luis'], code = 'FM-2610-101';
    var lines = m.lines.map(function (l) { return { sku: l.sku, desc: l.desc, qty: l.qty, unitCostCents: FM.toCents(l.unitCost), markupPct: 35 }; });
    var pr = Q.priceHouse({ lines: lines.map(function (l) { return { description: l.desc, sku: l.sku, qty: l.qty, unitCostCents: l.unitCostCents, markupPct: l.markupPct }; }),
      discountPctOfCost: 12, labor: [{ role: 'Assembly', rateCents: 64000, hours: 1 }], gaPct: 2, taxPct: 7.9 });
    var total = pr.summary.totalCents, plan = [50, 50], amts = K.invoiceAmounts(total, plan), dues = K.defaultDueDates(TODAY, '2026-12-14', plan);
    function I(x) { x.id = code + '-' + Math.random().toString(36).slice(2, 8); return x; }
    var kitchen = { id: 'room-k', name: 'Kitchen', set: 'Sample kitchen and baths', walls: [
      { id: 'wall-sink', name: 'Sink wall', position: 'back', lengthIn: 126, specs: {}, cornerLeft: false, cornerRight: false,
        base: [I({ sku: 'B33-SBW' }), I({ appliance: 'dishwasher' }), I({ sku: 'SB36-SBW' }), I({ sku: 'B33-SBW' })],
        upper: [I({ sku: 'W3342-SBW' }), I({ sku: 'W3342-SBW', gapBefore: 60 })],
        openings: [{ kind: 'window', fromLeft: 60, width: 30, height: 36, fromFloor: 44 }] },
      { id: 'wall-range', name: 'Range wall', position: 'left', lengthIn: 132, specs: {}, cornerLeft: false, cornerRight: true,
        base: [I({ appliance: 'fridge' }), I({ sku: 'B18-SBW' }), I({ appliance: 'range' }), I({ sku: 'B18-SBW' })],
        upper: [I({ sku: 'W362424-SBW' }), I({ sku: 'W3018-SBW', gapBefore: 18 })], openings: [] }] };
    var baths = { id: 'room-b', name: 'Bathrooms', set: 'Sample kitchen and baths', walls: [
      { id: 'wall-hall', name: 'Hall bath', position: 'back', lengthIn: 60, specs: {}, base: [], upper: [], openings: [] }] };
    return { id: code, jobCode: code, customer: 'Sample quote (preview)', projectName: 'Kitchen and baths', kind: 'single', quoteDate: TODAY, deliveryDate: '2026-12-14',
      originalContractCents: total, houses: [], history: [], changeOrders: [], contacts: { signer: 'Sample customer', buyerEmail: '' }, source: { system: 'phase2', sample: true },
      stage: 'quote', installAddress: '', taxCents: pr.summary.taxCents, costCents: pr.internal.costCents, absorbedCents: 0, documents: [], fmSigner: null, esign: { state: 'none' }, contractedOn: null,
      invoices: plan.map(function (pc, i) { return { id: code + '-inv' + (i + 1), label: 'Invoice ' + (i + 1) + ' · ' + pc + '%', role: i === 0 ? 'deposit' : 'progress', changeOrderId: null, dueDate: dues[i], amountCents: amts[i], status: 'open', payments: [] }; }),
      pricing: { markupPct: 35, discountPctOfCost: 12, gaPct: 2, taxPct: 7.9, assemblyCents: 64000, plan: plan },
      models: [{ name: 'Sample kitchen and baths', qty: 1, lines: lines }],
      charges: { parts: [ST.part('Sample kitchen and baths', pr.summary, 1, pr.internal.costCents)] },
      elevations: { rooms: [kitchen, baths], sizes: {}, versions: [] } };
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var $f = FM.fmt;
  function longDate(iso) { if (!iso) return '—'; var d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  function shortDate(iso) { if (!iso) return '—'; var d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function stagePill(s) {
    var cls = s === 'quote' ? 'fmp1-pill--proposed' : s === 'lost' ? 'fmp1-pill--alert' : s === 'complete' ? 'fmp1-pill--good' : 'fmp1-pill--contracted';
    return '<span class="fmp1-pill ' + cls + '">' + esc(BK.STAGE_LABEL[s] || s) + '</span>';
  }
  function route() {
    var h = (location.hash || '#/books/dashboard').replace(/^#\/?/, '').split('/');
    return { area: h[0] || 'books', a: decodeURIComponent(h[1] || ''), b: h[2] || '' };
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

  /* ---------- helpers on jobs ---------- */
  function balance(j) { var s = FM.contractSummary(j); return s.currentCents - s.paidCents; }
  function nextDue(j) {
    var open = j.invoices.filter(function (i) { return i.status !== 'void' && FM.invoicePaidCents(i) < i.amountCents; })
      .sort(function (a, b) { return (a.dueDate || '9') < (b.dueDate || '9') ? -1 : 1; });
    return open[0] || null;
  }
  function nextStep(j) {
    var dep = j.invoices.filter(function (i) { return i.role === 'deposit'; })[0];
    if (j.stage === 'lost') return '—';
    if (j.stage === 'quote') return 'Send the contract';
    var mn = window.FMSteps && window.FMSteps.moneyNext ? window.FMSteps.moneyNext(j) : null;   /* 2.19.1 (FIX-PLAN item 5): never "Collect…" at $0 */
    if (mn) return mn.text;
    if (j.stage === 'contract_signed') return dep && FM.invoicePaidCents(dep) < dep.amountCents ? 'Collect the deposit' : 'Confirm the deposit';
    if (j.stage === 'deposit_paid') return 'Place the factory order';
    if (j.stage === 'factory_ordered') return 'Record delivery or pickup';
    if (j.stage === 'delivered') return balance(j) > 0 ? 'Collect the final payment' : 'Confirm final payment';
    if (j.stage === 'final_paid') return 'Close the job';
    return 'Done';
  }

  /* ---------- shell ---------- */
  function nav(r) {
    var due = BK.depositsDue(store.books(), TODAY), overdue = due.groups[0].items.length, issues = BK.reconcile(store.books()).issueCount;
    /* item 27: every count badge says what it counts (hover and screen readers), not just "12" */
    function link(hash, label, on, count, what) {
      var tip = count ? count + ' ' + (what ? what[count === 1 ? 0 : 1] : 'need attention') : '';
      return '<a href="' + hash + '"' + (on ? ' aria-current="page"' : '') + '><span>' + label + '</span>' + (count ? '<span class="count" title="' + tip + '" aria-label="' + tip + '">' + count + '</span>' : '') + '</a>';
    }
    return '<aside class="p2-side" aria-label="Project Builder">' +
      '<div class="p2-brand"><span class="fmp1-logo fmp1-logo--tagline" role="img" aria-label="Fremont Makers, making freedom"></span><span class="fmp1-faint p2-small">Project Builder</span></div>' +
      '<div class="p2-start" role="group" aria-label="Start"><span class="p2-start-k">Start</span><div class="p2-start-btns">' +
        '<a class="p2-newbtn" href="#/new"' + (r.area === 'new' ? ' aria-current="page"' : '') + ' aria-label="New project"><span aria-hidden="true">+</span> Project</a>' +
        '<a class="p2-newbtn" href="#/designs/new" aria-label="New design"><span aria-hidden="true">+</span> Design</a></div></div>' +
      (window.P2Search ? window.P2Search.box(ctx()) : '') +
      '<nav class="p2-nav" aria-label="Projects"><h2>Projects</h2>' +
        link('#/projects', 'All projects', r.area === 'projects' || (r.area === 'job' && r.b !== 'elevations' && !/^DES-/.test(r.a))) + link('#/board', 'Order board', r.area === 'board') + link('#/shipping', 'Shipping', r.area === 'shipping', window.P2Ship ? window.P2Ship.counts(ctx()) : 0, ['shipping problem to sort out', 'shipping problems to sort out']) + link('#/designs', 'Designs', r.area === 'designs' || (r.area === 'job' && /^DES-/.test(r.a))) + link('#/elevations', 'Elevations', r.area === 'elevations' || (r.area === 'job' && r.b === 'elevations' && !/^DES-/.test(r.a))) + link('#/customers', 'Customers', r.area === 'customers') + link('#/measure', 'Field measure', r.area === 'measure') + '</nav>' +
      '<nav class="p2-nav" aria-label="Company books"><h2>Company books</h2>' +
        link('#/books/dashboard', 'Dashboard', r.area === 'books' && r.a === 'dashboard') +
        link('#/books/pipeline', 'Pipeline', r.a === 'pipeline') +
        link('#/invoices', 'Invoices &amp; payments', r.area === 'invoices', window.P2Invoicing && window.P2Invoicing.counts ? window.P2Invoicing.counts(ctx()) : 0, ['invoice or payment waiting on someone', 'invoices or payments waiting on someone']) +
        link('#/books/deposits', 'Deposits due', r.a === 'deposits', overdue, ['deposit overdue', 'deposits overdue']) +
        link('#/books/reconcile', 'Reconcile', r.a === 'reconcile', issues, ['payment or record to check', 'payments or records to check']) +
        link('#/books/pnl', 'Job P&amp;L', r.a === 'pnl') +
        link('#/books/company', 'Company P&amp;L', r.a === 'company') +
        link('#/books/jobbalances', 'Job balances', r.a === 'jobbalances') +
        link('#/books/balance', 'Balance sheet', r.a === 'balance') + link('#/books/exports', 'Reports &amp; exports', r.a === 'exports') + '</nav>' +
      '<nav class="p2-nav" aria-label="Company"><h2>Company</h2>' + link('#/users', 'Users', r.area === 'users') + link('#/emails', 'Email templates', r.area === 'emails') + link('#/pricebook', 'Price book', r.area === 'pricebook', window.P2PriceBook && !window.P2PriceBook.progress(ctx()).complete ? window.P2PriceBook.progress(ctx()).all - window.P2PriceBook.progress(ctx()).done : 0, ['kind of cabinet or part still needs its markup set', 'kinds of cabinet or part still need their markup set']) +
        link('#/updates', 'Update requests', r.area === 'updates', window.FMRequests ? window.FMRequests.counts(store.requests()).open : 0, ['update request open', 'update requests open']) + '</nav>' +

      '<div class="p2-side-foot">' + FMTheme.toggleHTML(FMTheme.get(root)) +
        '<label class="p2-fld"><span>Signed in as</span><select class="fmp1-input" data-actor>' +
        users.map(function (u) { return '<option value="' + esc(u.id) + '"' + (u.id === me().id ? ' selected' : '') + '>' + esc(u.name) + ' · ' + esc(ACCESS[u.access] || u.access) + '</option>'; }).join('') +
        '</select></label>' + (LIVE ? '' : '<button class="fmp1-btn fmp1-btn--quiet" data-reset>Reset sample data</button>') +
        '<span class="fmp1-faint">' + (LIVE ? 'Live · jobs saved in the cloud' : 'Preview · sample data · nothing here touches the live tool') + '</span></div></aside>';
  }

  function render() {
    var r = route(), body;
    if (window.FMColors && store.settings) window.FMColors.use(store.settings().cabinetColors);   // the team's cabinet colors (HANDOFF §44)
    if (r.area === 'receive' && window.P2Ship) { var rp = (location.hash || '').replace(/^#\/?/, '').split('/').slice(1).map(decodeURIComponent); return window.P2Ship.openReceive(ctx(), rp); }
    if (r.area === 'sign' && window.P2Sign) { root.innerHTML = '<div class="sg-wrap">' + window.P2Sign.page(ctx(), r.a) + viewerHTML() + '</div>'; root.classList.remove('is-measure'); root.classList.add('is-sign'); var sv = root.querySelector('[data-close-viewer]'); if (sv) { sv.focus(); fitViewer(); } window.P2Sign.after(ctx(), r.a); return; }
    if (r.area === 'projects') body = viewProjects();
    else if (r.area === 'job') body = viewJob(store.job(r.a), r.b || 'overview');
    else if (r.area === 'users') body = viewUsers();
    else if (r.area === 'elevations') body = window.P2Elev ? window.P2Elev.index(ctx()) : '<p>Elevations are loading…</p>';
    else if (r.area === 'customers') body = window.P2Customers ? (r.a ? window.P2Customers.profile(ctx(), r.a) : window.P2Customers.list(ctx())) : '<p>Customers are loading…</p>';
    else if (r.area === 'measure') body = window.P2Measure ? (r.a ? window.P2Measure.page(ctx(), r.a) : window.P2Measure.list(ctx())) : '<p>Field measure is loading…</p>';
    else if (r.area === 'board') body = window.P2Group3 ? window.P2Group3.boardPage(ctx()) : '<p>The order board is loading…</p>';
    else if (r.area === 'designs' && r.a === 'new') { ui.ds = { form: 'new' }; history.replaceState(null, '', '#/designs'); return render(); }
    else if (r.area === 'designs') body = window.P2Designs ? window.P2Designs.page(ctx()) : '<p>Designs are loading…</p>';
    else if (r.area === 'invoices') body = window.P2Invoicing && window.P2Invoicing.page ? window.P2Invoicing.page(ctx()) : '<p>Invoices are loading…</p>';
    else if (r.area === 'shipping') body = window.P2Ship ? window.P2Ship.page(ctx()) : '<p>Shipping is loading…</p>';
    else if (r.area === 'pricebook') body = window.P2PriceBook ? window.P2PriceBook.page(ctx()) : '<p>The price book is loading…</p>';
    else if (r.area === 'emails') body = window.P2Emails ? window.P2Emails.page(ctx()) : '<p>Email templates are loading…</p>';
    else if (r.area === 'updates') body = window.P2Requests ? window.P2Requests.page(ctx()) : '<p>Update requests are loading…</p>';
    else if (r.area === 'new') body = window.P2NewProject ? window.P2NewProject.render(ctx()) : '<p>New project is loading…</p>';
    else body = viewBooks(r.a || 'dashboard');
    var notLive = window.FM_CONFIG && window.FM_CONFIG.live ? '' : '<div class="p2-previewbar" role="note"><b>Preview, not the live tool.</b> Sample data, saved only in this browser: nothing here is shared with anyone, backed up, or sent. Don\'t enter real jobs until the server is connected.</div>';
    var ss = store.status ? store.status() : null, saving = ss && (ss.failed || ss.pending > 0 && Date.now() - ss.since > 2500) ? '<div class="p2-unsaved" role="alert"><b>Not saved yet.</b> ' + (ss.failed ? 'The last change didn\'t reach the server (' + esc(ss.failed) + '). It\'s kept in this browser and will be sent again; keep this tab open and tell Lindsay if this stays.' : 'Still saving ' + ss.pending + ' change' + (ss.pending > 1 ? 's' : '') + '… keep this tab open.') + '</div>' : '';
    var flash = ui.flash ? '<div class="fmp1-note fmp1-note--' + (ui.flash.kind || 'good') + '" role="status">' + esc(ui.flash.text) + '</div>' : '';   // 2.20.0: a note that follows you to the next page ("Saved as a draft…")
    root.innerHTML = nav(r) + '<main class="p2-main" id="p2-main">' + notLive + saving + flash + body + viewerHTML() + '</main>' + (window.P2Requests ? (ui.req ? '' : '<button class="p2-needbtn" data-rqstart title="Report a problem or an idea"><span class="p2-needq" aria-hidden="true">?</span><span><b>Need an update?</b><span>Report a problem or idea</span></span></button>') + window.P2Requests.dialog(ctx()) : '');
    root.classList.toggle('is-measure', r.area === 'measure'); root.classList.remove('is-sign');   // on a phone, field measure keeps the menu short
    var vc = root.querySelector('[data-close-viewer]'); if (vc) { vc.focus(); fitViewer(); }
    var f = root.querySelector('[data-autofocus]'); if (f && !vc) f.focus({ preventScroll: true });
    var pf = !vc && (root.querySelector('[data-payform]') || root.querySelector('[data-paidnote]'));
    if (pf && pf.scrollIntoView) pf.scrollIntoView({ block: 'center' });
  }

  /* ---------- All projects ---------- */
  var FILTERS = { all: 'All', quote: 'Open quotes', active: 'In progress', complete: 'Complete', lost: 'Lost', void: 'Test / void' };
  /* the stage pill, or "Test / void" for a project that's left out of everything */
  function jobPill(j) { return j.testVoid ? '<span class="fmp1-pill p2-pill-void">Test / void</span>' : stagePill(j.stage); }
  function viewProjects() {
    var q = ui.q.toLowerCase(), nVoid = store.jobs({ all: true }).filter(function (j) { return j.testVoid; }).length;
    var rows = store.jobs(ui.filter === 'void' ? { all: true } : null).filter(function (j) {
      if (ui.filter === 'void') return j.testVoid && (!q || (j.jobCode + ' ' + j.customer + ' ' + j.projectName).toLowerCase().indexOf(q) >= 0);
      var f = ui.filter, ok = f === 'all' || (f === 'quote' && j.stage === 'quote') || (f === 'lost' && j.stage === 'lost') ||
        (f === 'complete' && j.stage === 'complete') || (f === 'active' && ['quote', 'lost', 'complete'].indexOf(j.stage) < 0);
      return ok && (!q || (j.jobCode + ' ' + j.customer + ' ' + j.projectName).toLowerCase().indexOf(q) >= 0);
    }).map(function (j) {
      var s = FM.contractSummary(j), houses = j.houses && j.houses.length > 1, open = ui.open[j.jobCode];
      var row = '<tr><td><span class="fmp1-code">' + esc(j.jobCode) + '</span></td><td><a class="p2-rowlink" href="#/job/' + encodeURIComponent(j.jobCode) + '/overview"><b>' + esc(j.customer) + '</b></a><br><span class="fmp1-faint p2-small">' + esc(houses ? j.houses.length + ' houses · builder order' : (j.projectName || '—')) + '</span>' +
        (houses ? '<br><button class="p2-tog" data-houses="' + esc(j.jobCode) + '" aria-expanded="' + !!open + '">' + (open ? '▾ Hide houses' : '▸ Show houses') + '</button>' : '') + '</td>' +
        '<td>' + jobPill(j) + '</td><td class="r">' + $f(s.currentCents) + '</td><td class="r">' + (j.stage === 'quote' || j.stage === 'lost' || j.testVoid ? '—' : $f(balance(j))) + '</td>' +
        '<td class="p2-small">' + esc(j.testVoid ? 'Not counted: ' + j.testVoid.reason : nextStep(j)) + '</td></tr>';
      if (houses && open) row += j.houses.map(function (h) { return '<tr class="p2-houses"><td class="fmp1-code">' + esc(h.jobCode) + '</td><td colspan="2">' + esc(h.name) + ' · ' + esc(h.color) + '</td><td class="r">' + $f(h.totalCents) + '</td><td colspan="2"></td></tr>'; }).join('');
      return row;
    }).join('');
    return '<div class="p2-between"><div><h1 class="fmp1-h p2-h1">All projects</h1><p class="p2-sub">Every job, its stage, what\'s owed and the next step. Builder orders keep their houses folded inside the job.</p></div>' +
      '<a class="fmp1-btn fmp1-btn--primary" href="#/new">New project</a></div>' +
      '<div class="p2-row"><input class="fmp1-input p2-search" type="search" placeholder="Search customer, project or job code" aria-label="Search projects" data-q value="' + esc(ui.q) + '">' +
      '<div class="p2-chips" role="group" aria-label="Filter">' + Object.keys(FILTERS).filter(function (k) { return k !== 'void' || nVoid || ui.filter === 'void'; }).map(function (k) { return '<button class="fmp1-btn" data-filter="' + k + '" aria-pressed="' + (ui.filter === k) + '">' + FILTERS[k] + (k === 'void' ? ' · ' + nVoid : '') + '</button>'; }).join('') + '</div></div>' +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>Job</th><th>Customer</th><th>Stage</th><th class="r">Contract</th><th class="r">Balance</th><th>Next step</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="p2-empty">No projects match.</td></tr>') + '</tbody></table></div>';
  }

  /* styles for the 2.19.0 Overview dashboard, estimate lock and More menu, added here so phase2.html stays untouched */
  (function () { if (document.getElementById('p2-dash-css')) return; var st = document.createElement('style'); st.id = 'p2-dash-css'; st.textContent = "/* 2.19.0: Overview dashboard, estimate lock, estimate documents, the More menu */\n.fm-p1 .p2-dash { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 14px; align-items: start; margin-bottom: 14px; }\n.fm-p1 .p2-tile-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; font-size: 18px; }\n.fm-p1 .p2-tile-head b { font-family: var(--fmp1-display, inherit); font-size: 22px; }\n.fm-p1 .p2-tight li { padding: 6px 0; align-items: center; }\n.fm-p1 .p2-tight li > :nth-child(2) { margin-left: auto; }\n.fm-p1 .p2-lbl { text-transform: uppercase; letter-spacing: .06em; font-size: 11px; color: var(--fmp1-ink-2); margin-top: 4px; }\n.fm-p1 .p2-build { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\n.fm-p1 .p2-build li { display: flex; align-items: center; gap: 8px; font-size: 13.5px; color: var(--fmp1-ink-2); }\n.fm-p1 .p2-build li i { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--fmp1-surface-2); font-style: normal; font-size: 11px; font-weight: 700; }\n.fm-p1 .p2-build li.is-done { color: var(--fmp1-ink); }\n.fm-p1 .p2-build li.is-done i { background: var(--fmp1-good-soft); color: var(--fmp1-good-ink, #2f5a3a); }\n.fm-p1 .p2-build li.is-now { color: var(--fmp1-ink); font-weight: 700; }\n.fm-p1 .p2-build li.is-now i { box-shadow: inset 0 0 0 1.5px var(--fmp1-primary); background: var(--fmp1-surface); }\n.fm-p1 .p2-more { position: relative; margin-left: auto; }\n.fm-p1 .p2-more > summary { cursor: pointer; list-style: none; padding: 7px 12px; border-radius: 8px; color: var(--fmp1-ink-2); font-size: 13.5px; user-select: none; }\n.fm-p1 .p2-more > summary::-webkit-details-marker { display: none; }\n.fm-p1 .p2-more > summary::after { content: ' \u25be'; }\n.fm-p1 .p2-more[open] > summary { background: var(--fmp1-surface-2); }\n.fm-p1 .p2-more-menu { position: absolute; right: 0; z-index: 5; margin-top: 4px; min-width: 200px; display: flex; flex-direction: column; align-items: stretch; gap: 2px; padding: 6px; background: var(--fmp1-surface); border: 1px solid var(--fmp1-line); border-radius: 10px; box-shadow: 0 6px 18px rgba(0,0,0,.12); }\n.fm-p1 .p2-more-menu .fmp1-btn { justify-content: flex-start; text-align: left; }\n.fm-p1 .es-lock { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--fmp1-good); border-left-width: 6px; border-radius: 10px; background: var(--fmp1-good-soft); }\n.fm-p1 .es-lock > div { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }\n.fm-p1 .es-lock b { font-size: 16px; }\n.fm-p1 .es-lock-i { font-size: 22px; }\n.fm-p1 .es-unlock { flex-wrap: wrap; gap: 8px; align-items: center; }\n.fm-p1 .es-docs { gap: 8px; margin: 8px 0; }\n"; document.head.appendChild(st); }());

  /* 2.19.0 (owner, Dec 11): one colour per project step, shared by the step bar and the tab ribbon */
  (function () { if (document.getElementById('p2-stage-css')) return; var st = document.createElement('style'); st.id = 'p2-stage-css'; st.textContent = [
    ".fm-p1 [data-step='start'] { --st: #7b8794; } .fm-p1 [data-step='design'] { --st: #b0702a; } .fm-p1 [data-step='estimate'] { --st: #3b7a5e; } .fm-p1 [data-step='order'] { --st: #2f6f9a; } .fm-p1 [data-step='close'] { --st: #7c5a86; }",
    ".fm-p1 .js-steps li[data-step] { background: color-mix(in srgb, var(--st) 11%, var(--fmp1-surface-2)); }",
    ".fm-p1 .js-steps li[data-step] span { background: var(--fmp1-surface); box-shadow: inset 0 0 0 2px var(--st); }",
    ".fm-p1 .js-steps li.is-done[data-step] span { background: var(--st); color: #fff; box-shadow: none; }",
    ".fm-p1 .js-steps li.is-now[data-step] { box-shadow: inset 0 0 0 1.5px var(--st); }",
    ".fm-p1 .js-steps li.is-now[data-step] span { background: var(--st); color: #fff; box-shadow: none; }",
    ".fm-p1 .js-steps li.is-here { box-shadow: 0 4px 0 var(--st); } .fm-p1 .js-steps li.is-here.is-now { box-shadow: inset 0 0 0 1.5px var(--st), 0 4px 0 var(--st); }",
    ".fm-p1 .p2-tabs a.grp { margin-left: 14px; } .fm-p1 .p2-tabs a.grp:first-of-type, .fm-p1 .p2-tabs a:first-child { margin-left: 0; }",
    ".fm-p1 .p2-tabs a[data-step] { border-bottom-color: color-mix(in srgb, var(--st) 45%, transparent); border-radius: 6px 6px 0 0; }",
    ".fm-p1 .p2-tabs a[data-step]::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--st); margin-right: 6px; vertical-align: 1px; }",
    ".fm-p1 .p2-tabs a.is-stage { background: color-mix(in srgb, var(--st) 12%, transparent); }",
    ".fm-p1 .p2-scs { list-style: none; margin: 10px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 8px; }",
    ".fm-p1 .p2-sc { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 9px 12px; border: 1px solid var(--fmp1-line); border-left: 4px solid var(--st, var(--fmp1-line)); border-radius: 8px; background: var(--fmp1-surface); color: var(--fmp1-ink); font: inherit; cursor: pointer; }",
    ".fm-p1 .p2-sc:hover { background: color-mix(in srgb, var(--st, var(--fmp1-ink)) 10%, var(--fmp1-surface)); } .fm-p1 .p2-sc .p2-doctext { display: flex; flex-direction: column; min-width: 0; }",
    ".fm-p1 .p2-tabs a[data-step][aria-current='page'] { border-bottom: 3px solid var(--st); padding-bottom: 8px; background: color-mix(in srgb, var(--st) 16%, transparent); }"
  ].join('\n'); document.head.appendChild(st); })();

  /* ---------- job page ---------- */
  var TABS = { overview: 'Overview', cabinets: 'Cabinets', elevations: 'Elevations', estimate: 'Estimate', contract: 'Contract', changes: 'Change orders', invoices: 'Invoices', shipping: 'Shipping', documents: 'Documents', activity: 'Activity' };
  /* 2.19.0 (owner, Dec 11): each tab belongs to one of the five project steps, so the step bar and the tab ribbon share a colour. Overview, Documents and Activity belong to no step. */
  var TABSTEP = { cabinets: 'design', elevations: 'design', estimate: 'estimate', contract: 'estimate', changes: 'order', invoices: 'order', shipping: 'order' };
  var STEPNAME = { design: 'Design', estimate: 'Estimate & contract', order: 'Order & deliver' };
  function viewJob(j, tab) {
    if (!j) return '<h1 class="fmp1-h p2-h1">Project not found</h1><a class="fmp1-btn" href="#/projects">Back to all projects</a>';
    if (j.designTemplate && window.P2Designs) return window.P2Designs.jobView(ctx(), j, tab);
    var s = FM.contractSummary(j), nd = nextDue(j), idx = FM.STAGES.map(function (x) { return x.key; }).indexOf(j.stage);
    var stages = '<div class="fmp1-stages" role="list" aria-label="Stage">' + FM.STAGES.map(function (x, i) {
      return '<div role="listitem" class="fmp1-stage' + (j.stage === 'lost' ? '' : i < idx || (i === idx && j.stage === 'complete') ? ' is-done' : i === idx ? ' is-now' : '') + '"><i></i><span>' + esc(x.label) + '</span></div>';
    }).join('') + '</div>';
    /* 2.19.0 (owner, Dec 11): only the buttons that are needed, each action in one place. "Next up" carries the one step to take (including a stage
       action such as Record factory order); a stage action that's ready but isn't the next step shows here; the rest wait under More. */
    var nxa = nextOf(j), nxAct = nxa && nxa.next && nxa.next.action ? (nxa.next.action === 'factory' ? 'order' : nxa.next.action) : null;
    var avail = FM.availableActions(j).filter(function (a) { return a.id !== 'sign'; });
    var acts = avail.filter(function (a) { return a.tone === 'primary' && !a.blockedReason && a.id !== nxAct; }).map(function (a) {
      return '<button class="fmp1-btn fmp1-btn--primary" data-act="' + a.id + '">' + esc(a.label) + '</button>'; }).join('');
    var more = avail.filter(function (a) { return a.tone !== 'primary'; }).map(function (a) { return '<button class="fmp1-btn fmp1-btn--quiet" data-act="' + a.id + '">' + esc(a.label) + '</button>'; }).join('') +
      /* 2.19.1 (FIX-PLAN item 4): the deposit waits for a verified payment; an owner (full access) can confirm it anyway with a logged reason */
      avail.filter(function (a) { return a.canOverride && me().access === 'full'; }).map(function (a) { return '<button class="fmp1-btn fmp1-btn--quiet" data-act="' + a.id + '" data-actoverride title="Owners only. The reason is logged on the job.">' + esc(a.label) + ' before it\'s verified…</button>'; }).join('') +
      '<button class="fmp1-btn fmp1-btn--quiet" data-cutpljob title="Save the homes, cabinets and drawings of this project as a template on its customer">Save as template</button><button class="fmp1-btn fmp1-btn--quiet" data-dup title="Start a new project from this one: customer, cabinets, pricing and drawings">Duplicate project</button>' +
      (me().access === 'full' && !j.testVoid ? '<button class="fmp1-btn fmp1-btn--quiet" data-tv title="For test projects and mistakes: left out of every total and list. Can be restored.">Mark Test / Void</button>' : '');
    var form = '';
    if (ui.act && ui.act.job === j.jobCode) {
      var def = FM.availableActions(j).filter(function (a) { return a.id === ui.act.id; })[0];
      var ovr = def && ui.act.override && def.canOverride, flds = def ? def.fields.concat(ovr && def.fields.indexOf('reason') < 0 ? ['reason'] : []) : [];
      if (def) form = '<div class="p2-form"><b>' + esc(def.label) + (ovr ? ' before it\'s verified' : '') + '</b>' +
        (ovr ? '<div class="fmp1-note fmp1-note--alert p2-small" role="alert" style="flex-basis:100%"><span>' + esc(def.blockedReason) + ' Confirming now unlocks the factory order before anyone has checked the payment; if it bounces, the cabinets are already ordered. Say why it can\'t wait. Your name and the reason are logged on the job.</span></div>' : '') +
        flds.map(function (f) {
        return '<label class="p2-fld"><span>' + (f === 'date' ? 'Date' : ovr ? 'Why it can\'t wait' : 'Reason') + '</span><input class="fmp1-input" data-actfield="' + f + '" ' + (f === 'date' ? 'type="date" value="' + TODAY + '" max="' + TODAY + '"' : 'type="text"') + (f !== 'date' ? ' data-autofocus' : '') + '></label>';
      }).join('') + (def.id === 'order' && window.FMShipping ? '<label class="p2-fld"><span>Wholesale Cabinets order # (optional)</span><input class="fmp1-input" inputmode="numeric" data-actwc placeholder="1000174448"></label><span class="p2-small fmp1-faint" style="flex-basis:100%">Or drop the confirmation email on the <a href="#/job/' + encodeURIComponent(j.jobCode) + '/shipping">Shipping tab</a>; it fills in the lines and the ship date. Tip: in the order notes, ask the carrier to call the shop before delivery (business deliveries come unannounced).</span>' : '') +
        '<button class="fmp1-btn fmp1-btn--primary" data-actsave>' + (ovr ? 'Confirm it anyway' : 'Save') + '</button><button class="fmp1-btn fmp1-btn--quiet" data-actcancel>Cancel</button>' +
        (ui.act.error ? '<span class="p2-small" role="alert" style="color:var(--fmp1-alert-ink)">' + esc(ui.act.error) + '</span>' : '') + '</div>';
    }
    var head = '<div class="fmp1-card p2-jobhead"><div class="p2-between"><div><span class="fmp1-code">' + esc(j.jobCode) + '</span><h1 class="fmp1-h p2-h1">' + esc(j.customer) + '</h1>' +
      '<span class="fmp1-muted">' + esc(j.projectName || '') + (j.quoteDate ? ' · quoted ' + longDate(j.quoteDate) : '') + (j.deliveryDate ? ' · delivery ' + longDate(j.deliveryDate) + ' (estimate)' : '') + '</span></div>' + jobPill(j) + '</div>' + voidBanner(j) +
      (j.stage !== 'lost' ? stepsBar(j, tab) : '') +
      (j.stage === 'quote' || j.stage === 'lost' ? '<div class="fmp1-money"><div><span class="k">' + (j.stage === 'lost' ? 'Quoted (lost)' : 'Quote total') + '</span><span class="v">' + $f(s.currentCents) + '</span></div></div>' :
      '<div class="fmp1-money"><div><span class="k">Contract</span><span class="v">' + $f(s.currentCents) + '</span>' + (s.changeOrderCount ? '<span class="p2-small fmp1-faint">incl. ' + s.changeOrderCount + ' change order' + (s.changeOrderCount > 1 ? 's' : '') + '</span>' : '') + '</div>' +
        '<div><span class="k">Paid</span><span class="v">' + $f(s.paidCents) + '</span></div><div><span class="k">Balance</span><span class="v">' + $f(s.balanceCents) + '</span></div>' +
        '<div><span class="k">Next due</span><span class="v">' + (nd ? $f(nd.amountCents - FM.invoicePaidCents(nd)) : '—') + '</span>' + (nd ? '<span class="p2-small fmp1-faint">' + esc(nd.label) + ' · ' + longDate(nd.dueDate) + '</span>' : '') + '</div></div>') +
      '<div class="p2-row">' + acts + '<details class="p2-more"><summary>More</summary><div class="p2-more-menu">' + more + '</div></details></div>' +
      (window.P2Flows && window.P2Flows.dupConfirm ? window.P2Flows.dupConfirm(ctx(), j) : '') + form + voidForm(j) + '</div>';
    var curStep = j.stage !== 'lost' && window.FMSteps ? nextOf(j).current : null, prevStep = null;
    var tabs = '<nav class="p2-tabs" aria-label="Project sections">' + Object.keys(TABS).map(function (k) {
      var sk = TABSTEP[k] || '', cls = (sk && sk !== prevStep ? ' grp' : '') + (sk && sk === curStep ? ' is-stage' : ''); prevStep = sk || prevStep;
      return '<a href="#/job/' + encodeURIComponent(j.jobCode) + '/' + k + '"' + (sk ? ' data-step="' + sk + '" title="Part of: ' + STEPNAME[sk] + '"' : '') + (cls ? ' class="' + cls.trim() + '"' : '') + (k === tab ? ' aria-current="page"' : '') + '>' + TABS[k] + '</a>';
    }).join('') + '</nav>';
    var bodyFn = { estimate: function (jj) { return window.P2Estimate ? window.P2Estimate.render(ctx(), jj) : '<p>Estimate is loading…</p>'; }, shipping: function (jj) { return window.P2Ship ? window.P2Ship.tab(ctx(), jj) : '<p>Shipping is loading…</p>'; }, overview: tabOverview, cabinets: tabCabinets, elevations: tabElevations, changes: tabChanges, contract: tabContract, invoices: tabInvoices, documents: tabDocuments, activity: tabActivity }[tab] || tabOverview;
    return head + tabs + bodyFn(j);
  }

  /* ---------- One clear next step (HANDOFF §41): five numbered steps and "Next up" ---------- */
  function nextOf(j) {
    var S = window.FMSteps; if (!S) return null;
    return S.of(j, { estimateStatus: window.FMEstimate ? window.FMEstimate.status(j) : null, shipping: window.FMShipping ? window.FMShipping.status(j, TODAY) : null });
  }
  function stepsBar(j, tab) {
    var S = window.FMSteps; if (!S) return '';
    var shp = window.FMShipping ? window.FMShipping.status(j, TODAY) : null;
    var st = nextOf(j), nx = st.next;
    var bar = '<ol class="js-steps" aria-label="Where this project is">' + st.steps.map(function (s, i) {
      return '<li class="is-' + s.state + (TABSTEP[tab] === s.key ? ' is-here' : '') + '" data-step="' + s.key + '"' + (s.state === 'now' ? ' aria-current="step"' : '') + (TABSTEP[tab] === s.key ? ' title="You are working in this step"' : '') + '><span>' + (s.state === 'done' ? '✓' : i + 1) + '</span>' + esc(s.label) + '</li>'; }).join('') + '</ol>';
    var users = window.P2Users ? window.P2Users.list() : [];
    var sales = '<label class="js-sales"><span>Salesperson</span><select class="fmp1-input" data-jobsales><option value="">Choose…</option>' + users.map(function (u) { return '<option' + (u.name === j.salesperson ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') + '</select></label>';
    var nact = nx && nx.action ? FM.availableActions(j).filter(function (a) { return a.id === (nx.action === 'factory' ? 'order' : nx.action) && !a.blockedReason; })[0] : null;
    var next = nx ? '<div class="js-next"><span class="fmp1-eyebrow">Next up</span><b>' + esc(nx.text) + '</b>' + (nact ? '<button class="fmp1-btn fmp1-btn--primary" data-act="' + nact.id + '">' + esc(nact.label) + '</button>' : nx.tab !== tab ? '<a class="fmp1-btn fmp1-btn--primary" href="#/job/' + encodeURIComponent(j.jobCode) + '/' + nx.tab + '">' + esc(nx.cta || 'Go') + '</a>' : '<span class="p2-small fmp1-faint">on this page</span>') + '</div>' : '';
    return bar + '<div class="js-row">' + next + sales + '</div>' + (shp && window.P2Ship ? '<div class="js-ship"><span class="fmp1-eyebrow">Shipping</span>' + window.P2Ship.badge(ctx(), j) + (tab !== 'shipping' ? '<a class="p2-small" href="#/job/' + encodeURIComponent(j.jobCode) + '/shipping">Open</a>' : '') + '</div>' : '');
  }

  /* ---------- Test / Void (HANDOFF §29): Full access only; the project leaves every total, list and report ---------- */
  function voidBanner(j) {
    if (!j.testVoid) return '';
    var v = j.testVoid;
    return '<div class="fmp1-note fmp1-note--info p2-small p2-between" role="status" style="align-items:center;margin-top:10px"><span><b>Test / void.</b> Marked by ' + esc(v.by) + ' on ' + longDate(v.on) + ': ' + esc(v.reason) +
      '. Not counted in any total, list, report or export. It\'s kept here so nothing is lost.</span>' + (me().access === 'full' ? '<button class="fmp1-btn" data-tvrestore>Restore</button>' : '') + '</div>';
  }
  function voidForm(j) {
    if (!ui.tv || ui.tv.job !== j.jobCode || j.testVoid) return '';
    var paid = j.invoices.reduce(function (t, i) { return t + FM.invoicePaidCents(i); }, 0);
    return '<div class="p2-form"><b>Mark as Test / Void</b><label class="p2-fld" style="min-width:260px"><span>Why</span><input class="fmp1-input" data-tvreason placeholder="" data-autofocus></label>' +
      '<button class="fmp1-btn fmp1-btn--primary" data-tvsave>Mark Test / Void</button><button class="fmp1-btn fmp1-btn--quiet" data-tvcancel>Cancel</button>' +
      '<span class="p2-small fmp1-faint" style="flex-basis:100%">It leaves every total, list, report and export. You can restore it any time.' + (paid ? ' Its ' + $f(paid) + ' of recorded payments will stop counting too.' : '') +
      (j.stage !== 'quote' && j.stage !== 'lost' ? ' To cancel a signed contract, void the contract instead; that\'s separate.' : '') + '</span>' +
      (ui.tv.error ? '<span class="p2-small" role="alert" style="color:var(--fmp1-alert-ink)">' + esc(ui.tv.error) + '</span>' : '') + '</div>';
  }
  /* ---------- Overview: a quick dashboard (2.19.0, owner Dec 11) ----------
     Signed contract · estimate · invoices (open and paid, each a link) · change orders · the build. The cost summary stays in the header. */
  function dashTile(title, headline, sub, body, link) {
    return '<div class="fmp1-card p2-pad p2-tile"><div class="p2-between"><span class="fmp1-eyebrow">' + esc(title) + '</span>' + (link ? '<a class="p2-small" href="' + link[0] + '">' + esc(link[1]) + '</a>' : '') + '</div>' +
      '<div class="p2-tile-head">' + headline + '</div>' + (sub ? '<span class="p2-small fmp1-faint">' + sub + '</span>' : '') + (body || '') + '</div>';
  }
  function tabOverview(j) {
    var code = encodeURIComponent(j.jobCode), href = function (t) { return '#/job/' + code + '/' + t; };
    var quote = j.stage === 'quote' || j.stage === 'lost', later = quote && window.FMSteps && window.FMSteps.missing ? window.FMSteps.missing(j) : [];
    var warn = FM.jobWarnings(j).filter(function (w) { return !(quote && (w.key === 'billing' || (w.key === 'email' && later.length))); }).map(function (w) { return '<li><span>' + esc(w.text) + '</span></li>'; }).join('');
    if (later.length && j.stage === 'quote') warn = '<li><span>Before the contract: add ' + esc(later.map(function (x) { return x.label; }).join(', ')) + '. Not needed for the estimate or design.</span><a class="p2-small" href="' + href('contract') + '">Add them</a></li>' + warn;   // owner, Nov 21: estimate first, details when they're known
    if (window.FMShipping) warn += window.FMShipping.attention(j, TODAY).map(function (w) { return '<li><span>' + esc(w.text) + '</span><a class="p2-small" href="' + href('shipping') + '">Shipping</a></li>'; }).join('');
    var s = FM.contractSummary(j), tiles = [];

    /* estimate */
    var es = window.FMEstimate ? window.FMEstimate.status(j) : { key: 'none' }, et = window.FMEstimate && j.models && j.models.length ? window.FMEstimate.totals(j) : null, ea = es.approval;
    if (et && et.lineCount) tiles.push(dashTile('Estimate',
      es.key === 'approved' ? '<span class="fmp1-pill fmp1-pill--good">v' + (ea.version || 1) + ' approved · locked</span> <b>' + $f(ea.totalCents) + '</b>' : es.key === 'changed' ? '<span class="fmp1-pill fmp1-pill--alert">Changed since approved</span> <b>' + $f(et.totalCents) + '</b>' : '<span class="fmp1-pill fmp1-pill--proposed">Draft</span> <b>' + $f(et.totalCents) + '</b>',
      es.key === 'approved' ? 'Approved by ' + esc(ea.by) + (ea.at ? ' on ' + longDate(String(ea.at).slice(0, 10)) : '') : et.lineCount + ' cabinet line' + (et.lineCount === 1 ? '' : 's') + ', not approved yet', '', [href('estimate'), 'Open estimate']));
    else if (quote) tiles.push(dashTile('Estimate', '<span class="fmp1-pill fmp1-pill--proposed">Not started</span>', 'Add the cabinets and price it', '', [href('estimate'), 'Start estimate']));

    /* signed contract */
    var esg = j.esign && j.esign.state, signedHow = window.P2Sign && j.stage !== 'quote' ? window.P2Sign.signedHow(j.esign || { state: 'none' }) : 'Signed';
    if (j.stage === 'lost') tiles.push(dashTile('Contract', '<span class="fmp1-pill fmp1-pill--alert">Quote lost</span>', '', '', null));
    else if (j.stage === 'quote') tiles.push(dashTile('Contract',
      esg === 'out_for_signature' || esg === 'buyer_signed' || esg === 'sending' ? '<span class="fmp1-pill fmp1-pill--proposed">' + (esg === 'buyer_signed' ? 'Waiting on our countersignature' : 'Out for signature') + '</span>' : '<span class="fmp1-pill fmp1-pill--proposed">Not signed yet</span>',
      es.key === 'approved' ? 'Ready to build from estimate v' + (ea.version || 1) : 'Starts once the estimate is approved', '', [href('contract'), 'Open contract']));
    else tiles.push(dashTile('Signed contract', '<span class="fmp1-pill fmp1-pill--good">Signed</span> <b>' + $f(s.originalCents) + '</b>',
      (j.contractedOn ? longDate(j.contractedOn) + ' · ' : '') + esc(signedHow) + (s.changeOrderCount ? ' · now ' + $f(s.currentCents) + ' with change orders' : ''), '', [href('contract'), 'Open contract']));

    /* invoices: open and paid, each a link */
    var live = (j.invoices || []).filter(function (i) { return i.status !== 'void'; });
    if (live.length && !quote) {
      var row = function (i) { var st = FM.invoiceState(i, TODAY), left = i.amountCents - FM.invoicePaidCents(i), paid = st.key === 'paid';
        return '<li><button class="p2-linkbtn" data-open-inv="' + esc(i.id) + '">' + esc(i.label) + '</button><span class="p2-small ' + (st.key === 'overdue' ? '' : 'fmp1-faint') + '"' + (st.key === 'overdue' ? ' style="color:var(--fmp1-alert-ink)"' : '') + '>' + (paid ? esc(st.label) : esc(st.label) + ' · due ' + longDate(i.dueDate)) + '</span><b>' + $f(paid ? i.amountCents : left) + '</b></li>'; };
      var openI = live.filter(function (i) { return FM.invoiceState(i, TODAY).key !== 'paid'; }), paidI = live.filter(function (i) { return FM.invoiceState(i, TODAY).key === 'paid'; });
      tiles.push(dashTile('Invoices', '<b>' + $f(s.paidCents) + '</b> <span class="p2-small fmp1-faint">paid of ' + $f(s.invoicedCents) + ' invoiced</span>', s.balanceCents > 0 ? $f(s.balanceCents) + ' still to come' : 'Everything is paid',
        (openI.length ? '<span class="p2-small p2-lbl">Open</span><ul class="p2-list p2-tight">' + openI.map(row).join('') + '</ul>' : '') + (paidI.length ? '<span class="p2-small p2-lbl">Paid</span><ul class="p2-list p2-tight">' + paidI.map(row).join('') + '</ul>' : ''), [href('invoices'), 'All invoices']));
    } else if (!quote) tiles.push(dashTile('Invoices', '<span class="fmp1-pill fmp1-pill--proposed">None yet</span>', '', '', [href('invoices'), 'Open invoices']));
    else tiles.push(dashTile('Invoices', '<span class="fmp1-faint">None yet</span>', 'Invoices are made when the contract is signed.', '', null));

    /* change orders */
    var cos = (j.changeOrders || []);
    if (cos.length || !quote) tiles.push(dashTile('Change orders', cos.length ? '<b>' + cos.length + '</b> <span class="p2-small fmp1-faint">' + (s.changeOrderCents ? (s.changeOrderCents > 0 ? '+' : '') + $f(s.changeOrderCents) + ' on the contract' : 'no change to the total') + '</span>' : '<span class="fmp1-faint">None</span>', '',
      cos.length ? '<ul class="p2-list p2-tight">' + cos.map(function (co) { return '<li><a href="' + href('changes') + '">Change order ' + esc(co.number) + '</a><span class="p2-small fmp1-faint">' + esc(window.P2Flows ? window.P2Flows.coStatusLabel(co) : co.status) + '</span><b>' + $f(co.amountCents || 0) + '</b></li>'; }).join('') + '</ul>' : '', [href('changes'), cos.length ? 'Open' : 'Start one']));

    /* the build */
    if (!quote) {
      var order = ['contract_signed', 'deposit_paid', 'factory_ordered', 'delivered', 'final_paid', 'complete'], at = order.indexOf(j.stage);
      var marks = [['Deposit', 1], ['Factory order', 2], ['Delivered', 3], ['Final payment', 4], ['Closed', 5]].map(function (m) { return '<li class="' + (at >= m[1] ? 'is-done' : at === m[1] - 1 ? 'is-now' : '') + '"><i>' + (at >= m[1] ? '✓' : '') + '</i>' + esc(m[0]) + '</li>'; }).join('');
      var shipB = window.P2Ship && window.FMShipping && window.FMShipping.status(j, TODAY) ? window.P2Ship.badge(ctx(), j) : '';
      tiles.push(dashTile('The build', '<b>' + esc(FM.stageLabel(j.stage)) + '</b>', j.deliveryDate ? 'Delivery ' + longDate(j.deliveryDate) : '', '<ol class="p2-build">' + marks + '</ol>' + (shipB ? '<div>' + shipB + '</div>' : ''), window.P2Ship ? [href('shipping'), 'Shipping'] : null));
    }

    /* shortcuts: every document the tool made for this project, one click each (owner, Dec 11). Each opens the same viewer as on its own tab. */
    var sc = [], chip = function (step, attr, title, sub) { return '<li><button class="p2-sc" data-step="' + step + '" ' + attr + '><span class="p2-docicon" aria-hidden="true"></span><span class="p2-doctext"><b>' + esc(title) + '</b><span class="p2-small fmp1-faint">' + sub + '</span></span></button></li>'; };
    if (et && et.lineCount) {
      var elk = es.key === 'approved' ? 'Approved and locked · v' + (ea.version || 1) : es.key === 'changed' ? 'Changed since approval' : 'Draft';
      sc.push(chip('estimate', 'data-esdoc="internal"', 'Internal estimate', esc(elk) + ' · shows markup'));
      sc.push(chip('estimate', 'data-esdoc="customer"', 'Customer estimate', esc(elk) + ' · no markup'));
    }
    if (j.stage !== 'lost' && (!quote || es.key === 'approved' || j.esign)) sc.push(chip('estimate', 'data-open-packet', quote ? 'Contract packet' : 'Contract packet', quote ? 'Not signed yet' : 'As signed: summary, schedule, quote'));
    (j.documents || []).filter(function (d) { return !d.removed && !d.uploadedBy && d.kind === 'contract'; }).forEach(function (d) { sc.push(chip('estimate', 'data-open-file="' + esc(window.FMFiles.key(d)) + '"', d.title || 'Signed contract', 'Signed original' + (d.pages ? ' · ' + d.pages + ' pages' : ''))); });
    if (j.elevations && j.elevations.rooms && j.elevations.rooms.length) sc.push(chip('design', 'data-elprint', 'Elevations', j.elevations.rooms.length + ' room' + (j.elevations.rooms.length === 1 ? '' : 's') + ' · print or save PDF'));
    if (!quote) {
      var ordI = live.filter(function (i) { return FM.invoiceState(i, TODAY).key !== 'paid'; }).concat(live.filter(function (i) { return FM.invoiceState(i, TODAY).key === 'paid'; }));
      ordI.forEach(function (i) { var st = FM.invoiceState(i, TODAY); sc.push(chip('order', 'data-open-inv="' + esc(i.id) + '"', i.label, st.key === 'paid' ? esc(st.label) + ' · ' + $f(i.amountCents) : esc(st.label) + ' · ' + $f(i.amountCents - FM.invoicePaidCents(i)))); });
    }
    (j.changeOrders || []).filter(function (co) { return co.status !== 'withdrawn' && co.kind !== 'outside'; }).forEach(function (co) { sc.push(chip('order', 'data-codoc="' + esc(co.id) + '"', 'Change order ' + co.number, esc(window.P2Flows ? window.P2Flows.coStatusLabel(co) : co.status) + ' · ' + $f(co.amountCents || 0))); });
    var shortcuts = sc.length ? '<div class="fmp1-card p2-pad"><div class="p2-between"><span class="fmp1-eyebrow">Documents and PDFs</span><a class="p2-small" href="' + href('documents') + '">All files</a></div><ul class="p2-scs">' + sc.join('') + '</ul></div>' : '';
    var attention = warn ? '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Needs attention</span><ul class="p2-list">' + warn + '</ul></div>' : '';
    var design = window.P2Elev && window.P2Elev.hero ? window.P2Elev.hero(ctx(), j) : '';
    return attention + '<div class="p2-dash">' + tiles.join('') + '</div>' + shortcuts + design +
      '<div class="p2-grid">' + (window.P2Emails ? window.P2Emails.card(ctx(), j) : '') + (window.P2Group3 ? window.P2Group3.closeCard(ctx(), j) : '') + '</div>';
  }

  function tabCabinets(j) {
    if (W && j.jobCode === W.jobCode) {
      return '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>House</th><th>Model · color</th><th class="r">Lines</th><th class="r">Signed total</th><th></th></tr></thead><tbody>' +
        j.houses.map(function (h) {
          var open = ui.open['h:' + h.jobCode], m = W.models[h.model];
          var row = '<tr><td><span class="fmp1-code">' + esc(h.jobCode) + '</span><br>' + esc(h.name) + '</td><td>' + esc(h.model) + '<br><span class="fmp1-faint p2-small">' + esc(h.color) + '</span></td><td class="r">' + m.lines.length + '</td><td class="r">' + $f(h.totalCents) + '</td>' +
            '<td class="r p2-act"><button class="p2-tog" data-houses="h:' + esc(h.jobCode) + '" aria-expanded="' + !!open + '">' + (open ? '▾ Hide SKUs' : '▸ Show SKUs') + '</button></td></tr>';
          if (open) row += '<tr class="p2-houses"><td colspan="5">' + skuTable(m.lines, null) + '</td></tr>';
          return row;
        }).join('') + '</tbody></table></div><p class="p2-note">The change order from Oct 23 adds cabinets across several houses; its SKUs come in through the change order flow.</p>';
    }
    if (B && j.jobCode === B.jobCode) {
      var a = B.model.assembly;
      return '<div class="fmp1-card p2-pad"><div class="p2-between"><span class="fmp1-eyebrow">' + B.model.lines.length + ' lines · ' + esc(B.color) + '</span><span class="p2-small fmp1-faint">Assembly $' + a.rate.toFixed(2) + ' × ' + a.hours + ' h = ' + $f(Math.round(a.rate * 100 * a.hours)) + '</span></div>' +
        skuTable(B.model.lines, j.changeOrders) + '</div>';
    }
    if (j.models && j.models.length) return j.models.map(function (m) { return '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">' + esc(m.name) + (m.qty > 1 ? ' × ' + m.qty + ' houses' : '') + ' · ' + m.lines.length + ' lines</span>' + skuTable(m.lines, j.changeOrders) + '</div>'; }).join('');
    return '<div class="fmp1-card p2-pad"><p class="p2-empty">No cabinets on this job yet.</p></div>';
  }
  function skuTable(lines, cos) {
    var cost = 0, sell = 0;
    var rows = lines.map(function (l) {
      var uc = l.unitCostCents != null ? l.unitCostCents : FM.toCents(l.unitCost), lc = uc * l.qty, s = l.sellTotal != null ? FM.toCents(l.sellTotal) : Math.round(uc * (100 + l.markupPct) / 100) * l.qty;
      if (!l.noCharge) cost += lc; sell += l.noCharge ? 0 : s;
      return '<tr' + (l.markupPct === 0 && !l.noCharge ? ' class="pv-atcost"' : '') + '><td class="fmp1-code">' + esc(l.sku) + '</td><td>' + esc(l.desc) + '</td><td class="r">' + l.qty + '</td><td class="r">' + $f(uc) + '</td><td class="r">' + $f(lc) + '</td>' +
        '<td class="r">' + (l.noCharge ? '<span class="fmp1-pill fmp1-pill--good">No charge</span>' : l.markupPct + '%' + (l.markupPct === 0 ? ' <span class="fmp1-pill fmp1-pill--alert">at cost</span>' : '')) + '</td><td class="r"><b>' + (l.noCharge ? '—' : $f(s)) + '</b></td></tr>';
    }).join('');
    var removed = (cos || []).map(function (c) { return (c.removed || []).map(function (r) {
      return '<tr class="pv-removed"><td class="fmp1-code">' + esc(r.sku) + '</td><td>' + esc(r.desc) + '</td><td class="r">' + (r.from != null && r.to != null ? r.from + ' → ' + r.to : r.qty + ' → 0') + '</td><td colspan="4" class="fmp1-faint">' + (r.to ? 'Reduced' : 'Removed') + ' by change order ' + c.number + ' (' + longDate(c.date) + ')</td></tr>'; }).join(''); }).join('');
    return '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>SKU</th><th>Description</th><th class="r">Qty</th><th class="r">Unit cost</th><th class="r">Cost</th><th class="r">Markup</th><th class="r">Sell</th></tr></thead><tbody>' + rows +
      '<tr class="is-total"><td colspan="4">Charged lines</td><td class="r">' + $f(cost) + '</td><td></td><td class="r">' + $f(sell) + '</td></tr>' + removed + '</tbody></table></div>';
  }

  function tabChanges(j) {
    if (window.P2Flows && window.P2Flows.changes) return window.P2Flows.changes(ctx(), j);
    return '<div class="fmp1-card p2-pad"><p class="p2-empty">Change orders are loading…</p></div>';
  }
  function tabElevations(j) { return window.P2Elev ? (window.P2Designs ? window.P2Designs.approvalCard(ctx(), j) : '') + window.P2Elev.tab(ctx(), j) : '<div class="fmp1-card p2-pad"><p class="p2-empty">Elevations are loading…</p></div>'; }
  function tabContract(j) {
    if (window.P2Flows && window.P2Flows.contract) return window.P2Flows.contract(ctx(), j);
    return '<div class="fmp1-card p2-pad"><p class="p2-empty">Contract is loading…</p></div>';
  }

  function tabInvoices(j) {
    var live = j.invoices.filter(function (i) { return i.status !== 'void'; });
    var rows = live.map(function (inv) {
      var st = FM.invoiceState(inv, TODAY), paidC = FM.invoicePaidCents(inv), share = FM.invoicePercent(inv, j), pays = (inv.payments || []).map(function (p, pi) {
        var key = inv.id + ':' + pi, editing = ui.chk && ui.chk.key === key;
        var ref = p.reference ? ' · ' + esc(p.reference) : editing
          ? '<span class="p2-chkform"><input class="fmp1-input" data-chkref value="' + esc(ui.chk.value || '') + '" placeholder="' + refLabel(p.method) + '" aria-label="' + refLabel(p.method) + '" data-autofocus' + (isCheck(p.method) ? ' inputmode="numeric"' : '') + '><button class="fmp1-btn fmp1-btn--primary" data-chksave="' + esc(key) + '">Save</button><button class="fmp1-btn fmp1-btn--quiet" data-chkcancel>Cancel</button>' +
            (ui.chk.error ? '<span role="alert" style="color:var(--fmp1-alert-ink)">' + esc(ui.chk.error) + '</span>' : '') + '</span>'
          : ' · <span style="color:var(--fmp1-alert-ink)">no ' + (isCheck(p.method) ? 'check #' : 'last 4 / reference') + '</span> <button class="p2-linkbtn" data-chkadd="' + esc(key) + '">Add ' + (isCheck(p.method) ? 'check #' : 'last 4 / reference') + '</button>';
        return longDate(p.date) + ' · ' + $f(p.amountCents) + ref + (window.P2Invoicing && window.P2Invoicing.payTag ? window.P2Invoicing.payTag(ctx(), j, inv, p, pi) : '');
      }).join('<br>');
      var tone = st.key === 'paid' && !st.verifying ? 'fmp1-pill--good' : st.key === 'paid' ? 'fmp1-pill--proposed' : st.key === 'overdue' || st.key === 'credit' ? 'fmp1-pill--alert' : 'fmp1-pill--proposed';
      var row = '<tr><td><button class="p2-linkbtn" data-open-inv="' + esc(inv.id) + '">' + esc(inv.label) + '</button><br><span class="fmp1-faint p2-small">Due ' + longDate(inv.dueDate) + '</span>' + (window.P2Invoicing ? window.P2Invoicing.rowTag(ctx(), j, inv) : '') + '</td>' +
        '<td><span class="fmp1-pill ' + tone + '">' + esc(st.label) + '</span></td><td class="r">' + (inv.role === 'change_order' || inv.amountCents < 0 ? '<span class="fmp1-faint p2-small">change order</span>' : share.actual.toFixed(2) + '%') + '</td>' +
        '<td class="r"><b>' + $f(inv.amountCents) + '</b></td><td class="p2-small">' + (pays || '<span class="fmp1-faint">None yet</span>') +
        (st.key !== 'paid' && st.key !== 'void' && !(ui.pay && ui.pay.inv === inv.id) ? '<div style="margin-top:6px"><button class="fmp1-btn" data-pay="' + esc(inv.id) + '">' + (inv.amountCents < 0 ? 'Record refund' : 'Record payment') + '</button></div>' : '') + '</td></tr>';
      if (ui.pay && ui.pay.inv === inv.id) row += '<tr><td colspan="5">' + payForm(inv) + '</td></tr>';
      return row;
    }).join('');
    var s = FM.contractSummary(j);
    return '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Invoices · ' + live.length + ' <span class="p2-small fmp1-faint" style="letter-spacing:0;text-transform:none;font-weight:400">· click an invoice to open it</span></span>' +
      (ui.paidNote ? '<div class="fmp1-note fmp1-note--good p2-small" role="status" data-paidnote>✓ ' + esc(ui.paidNote) + '</div>' : '') +
      (window.P2Invoicing ? window.P2Invoicing.panel(ctx(), j) : '') +
      '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table p2-invtable"><thead><tr><th>Invoice</th><th>Status</th><th class="r">Share</th><th class="r">Amount</th><th>Payments</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (s.invoicesMatchContract ? '<div class="fmp1-note fmp1-note--good p2-small">✓ Invoices add up to the contract total of ' + $f(s.currentCents) + '.</div>'
        : '<div class="fmp1-note fmp1-note--alert p2-small">Invoices total ' + $f(s.invoicedCents) + '; the contract is ' + $f(s.currentCents) + '.</div>') +
      schedPanel(j) + docRows(j, { kind: '__none', packetSub: 'All invoices together, with the payment schedule and quote' }) + '</div>' + (window.P2Group3 ? window.P2Group3.costsCard(ctx(), j) : '');
  }
  /* ---------- Adjust the payment schedule after signing (HANDOFF §29, FMSchedule) ---------- */
  function schedPanel(j) {
    var SC = window.FMSchedule; if (!SC || j.stage === 'quote' || j.stage === 'lost' || j.testVoid) return '';
    var revs = j.scheduleRevisions || [], last = revs[revs.length - 1];
    var note = last ? '<p class="p2-small fmp1-faint" style="margin:6px 0 0">Schedule revised ' + longDate(last.on) + ' by ' + esc(last.by) + ' (asked by ' + esc(last.askedName) + '): ' + esc(last.reason) + '.</p>' : '';
    var follows = SC.contractInvoices(j).map(function (v, n) { return { v: v, rule: SC.ruleOf(j, v, n) }; }).filter(function (x) { return x.rule === 'delivery'; });
    var delLine = '<div class="p2-row p2-wrap" style="margin-top:10px"><b>Delivery date: ' + (j.deliveryDate ? longDate(j.deliveryDate) : 'not set') + '</b><button class="fmp1-btn" data-deliveryopen>Change delivery date</button><span class="p2-small fmp1-faint">' +
      (follows.length ? follows.map(function (x) { return esc(x.v.label) + (FM.invoicePaidCents(x.v) > 0 ? ' (paid)' : ''); }).join(', ') + ' follow' + (follows.length === 1 ? 's' : '') + ' it. ' : 'No invoice is tied to it; in Adjust schedule, set an invoice to "On delivery" to have it follow. ') + 'The timeline will move; change it here any time.</span></div>';
    if (!ui.sched || ui.sched.job !== j.jobCode) return delLine + '<div class="p2-row" style="margin-top:10px"><button class="fmp1-btn" data-schedopen>Adjust schedule</button><span class="p2-small fmp1-faint">Move a due date, choose "on delivery" or "on a date", move money between invoices, or split one. Paid invoices and change-order invoices stay as they are.</span></div>' + note;
    if (ui.sched.mode === 'delivery') {
      var D = ui.sched, errs0 = D.errors && D.errors.length ? '<div class="fmp1-note fmp1-note--alert p2-small" role="alert"><ul class="p2-errs">' + D.errors.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '';
      return '<div class="fmp1-card p2-pad" style="margin-top:12px" data-schedform><b>Change the delivery date</b><p class="p2-small fmp1-faint" style="margin:4px 0 8px">' + (follows.length ? 'These move with it (unpaid only): ' + follows.map(function (x) { return esc(x.v.label); }).join(', ') + '.' : 'No invoice follows the delivery date right now.') + ' Only dates change, so anyone can save it. It\'s logged.</p>' + errs0 +
        '<div class="p2-ctgrid"><label class="p2-fld"><span>New delivery date</span><input class="fmp1-input" type="date" data-schedq="delDate" value="' + esc(D.delDate || '') + '"></label>' +
        '<label class="p2-fld"><span>Who asked</span><select class="fmp1-input" data-schedq="askedBy"><option value="customer"' + (D.askedBy !== 'us' ? ' selected' : '') + '>The customer</option><option value="us"' + (D.askedBy === 'us' ? ' selected' : '') + '>Fremont Makers</option></select></label>' +
        '<label class="p2-fld"><span>Name</span><input class="fmp1-input" data-schedq="askedName" value="' + esc(D.askedName || '') + '"></label>' +
        '<label class="p2-fld" style="grid-column:span 2"><span>Why</span><input class="fmp1-input" data-schedq="reason" value="' + esc(D.reason || '') + '" placeholder="e.g. Supplier shipping date moved"></label></div>' +
        '<div class="p2-row" style="margin-top:10px"><button class="fmp1-btn fmp1-btn--primary" data-delsave>Save delivery date</button><button class="fmp1-btn fmp1-btn--quiet" data-schedcancel>Cancel</button></div></div>';
    }
    var S = ui.sched, chk = SC.check(j, S.draft, { today: TODAY });
    var rows = S.draft.map(function (r, i) {
      var locked = r.paidCents > 0, dis = locked ? ' disabled' : '';
      return '<tr><td>' + (r.id ? esc(r.label) + (locked ? ' <span class="fmp1-pill fmp1-pill--good">paid · locked</span>' : '') : '<input class="fmp1-input p2-lbl" data-schedf="' + i + ':label" value="' + esc(r.label) + '" aria-label="Name of the new invoice">') + '</td>' +
        '<td>' + (r.dueRule === 'signing' ? '<span class="fmp1-faint">On signing</span>' : '<select class="fmp1-input" data-schedf="' + i + ':dueRule" aria-label="When it is due"' + dis + '><option value="delivery"' + (r.dueRule === 'delivery' ? ' selected' : '') + '>On delivery</option><option value="date"' + (r.dueRule !== 'delivery' ? ' selected' : '') + '>On a date</option></select>') + '</td>' +
        '<td>' + (r.dueRule === 'delivery' ? '<b>' + (j.deliveryDate ? longDate(j.deliveryDate) : 'no date set') + '</b>' : '<input class="fmp1-input" type="date" data-schedf="' + i + ':dueDate" value="' + esc(r.dueDate || '') + '" aria-label="Due date"' + dis + '>') + '</td>' +
        '<td class="r"><input class="fmp1-input p2-amt" inputmode="decimal" data-schedf="' + i + ':amount" value="' + (r.amountCents / 100).toFixed(2) + '" aria-label="Amount"' + dis + '></td>' +
        '<td class="r p2-act">' + (locked ? '' : '<button class="fmp1-btn fmp1-btn--quiet" data-schedsplit="' + i + '">Split</button>' + (S.draft.length > 1 ? '<button class="fmp1-btn fmp1-btn--quiet" data-schedrm="' + i + '">Remove</button>' : '')) + '</td></tr>';
    }).join('');
    var bal = chk.draftCents === chk.totalCents ? '<b class="p2-ok">✓ Adds up to ' + $f(chk.totalCents) + '</b>' : '<b style="color:var(--fmp1-alert-ink)">Adds up to ' + $f(chk.draftCents) + ' of ' + $f(chk.totalCents) + '</b>';
    var errs = S.errors && S.errors.length ? '<div class="fmp1-note fmp1-note--alert p2-small" role="alert"><ul class="p2-errs">' + S.errors.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '';
    return '<div class="fmp1-card p2-pad" style="margin-top:12px" data-schedform><div class="p2-between"><b>Adjust the payment schedule</b><span class="p2-small fmp1-faint">Change-order invoices aren\'t part of this</span></div>' + errs +
      '<div class="fmp1-table-wrap"><table class="fmp1-table p2-sched-ed"><thead><tr><th>Invoice</th><th>Due</th><th>Date</th><th class="r">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="p2-between p2-small">' + bal + '<span class="fmp1-faint">' + (chk.moved ? 'Moves money: needs Full access.' : 'Dates only: anyone can save it.') + '</span></div>' +
      '<div class="p2-ctgrid" style="margin-top:10px"><label class="p2-fld"><span>Who asked</span><select class="fmp1-input" data-schedq="askedBy"><option value="customer"' + (S.askedBy !== 'us' ? ' selected' : '') + '>The customer</option><option value="us"' + (S.askedBy === 'us' ? ' selected' : '') + '>Fremont Makers</option></select></label>' +
      '<label class="p2-fld"><span>Name</span><input class="fmp1-input" data-schedq="askedName" value="' + esc(S.askedName || '') + '"></label>' +
      '<label class="p2-fld" style="grid-column:span 2"><span>Why</span><input class="fmp1-input" data-schedq="reason" value="' + esc(S.reason || '') + '"></label></div>' +
      '<div class="p2-row" style="margin-top:10px"><button class="fmp1-btn fmp1-btn--primary" data-schedsave>Save schedule</button><button class="fmp1-btn fmp1-btn--quiet" data-schedcancel>Cancel</button></div></div>';
  }
  function schedClick(t, j) {
    var SC = window.FMSchedule, S = ui.sched;
    if (t.hasAttribute('data-schedopen')) { ui.sched = { job: j.jobCode, draft: SC.draftFrom(j), askedBy: 'customer', askedName: (j.contacts && j.contacts.signer) || '', reason: '', errors: [] }; render(); return true; }
    if (t.hasAttribute('data-deliveryopen')) { ui.sched = { job: j.jobCode, mode: 'delivery', delDate: j.deliveryDate || '', askedBy: 'customer', askedName: (j.contacts && j.contacts.signer) || '', reason: '', errors: [] }; render(); return true; }
    if (!S || S.job !== j.jobCode) return false;
    if (t.hasAttribute('data-delsave')) {
      var dr = SC.moveDelivery(j, S.delDate, me(), { askedBy: S.askedBy, askedName: S.askedName, reason: S.reason }, { today: TODAY });
      if (!dr.ok) { S.errors = dr.errors; render(); return true; }
      store.update(j.jobCode, function () { return dr.job; }, dr.log, me().name);
      ui.sched = null; ui.paidNote = 'Delivery date saved' + (dr.followed.length ? '; ' + dr.followed.length + ' invoice' + (dr.followed.length === 1 ? '' : 's') + ' moved with it.' : '.'); render(); return true;
    }
    if (t.hasAttribute('data-schedcancel')) { ui.sched = null; render(); return true; }
    if (t.dataset.schedsplit) { S.draft = SC.split(S.draft, +t.dataset.schedsplit); render(); var ins = root.querySelectorAll('[data-schedf$=":label"]'); if (ins.length) ins[ins.length - 1].focus(); return true; }
    if (t.dataset.schedrm) { S.draft.splice(+t.dataset.schedrm, 1); render(); return true; }
    if (t.hasAttribute('data-schedsave')) {
      var r = SC.apply(j, S.draft, me(), { askedBy: S.askedBy, askedName: S.askedName, reason: S.reason }, { today: TODAY });
      if (!r.ok) { S.errors = r.errors; render(); return true; }
      store.update(j.jobCode, function () { return r.job; }, r.log, me().name);
      ui.sched = null; ui.paidNote = 'Payment schedule saved. The contract packet shows it as revised.'; render(); return true;
    }
    return false;
  }
  function schedInput(el) {
    var S = ui.sched; if (!S) return false;
    if (el.dataset.schedq) { S[el.dataset.schedq] = el.value; return true; }
    if (el.dataset.schedf) {
      var p = el.dataset.schedf.split(':'), r = S.draft[+p[0]];
      if (p[1] === 'amount') { var n = parseFloat(String(el.value).replace(/[$,\s]/g, '')); r.amountCents = isNaN(n) ? 0 : Math.round(n * 100); } else r[p[1]] = el.value;
      if (p[1] === 'dueRule' && el.value === 'delivery') { var jj = store.job(S.job); if (jj && jj.deliveryDate) r.dueDate = jj.deliveryDate; }
      if (p[1] === 'dueDate') r.dueRule = 'date';
      return true;
    }
    return false;
  }
  function payForm(inv) {
    var owed = Math.abs(inv.amountCents - FM.invoicePaidCents(inv)), v = ui.pay.values || {};
    return '<div data-payform class="p2-form" role="group" aria-label="Record a payment on ' + esc(inv.label) + '">' +
      '<label class="p2-fld"><span>Amount</span><input class="fmp1-input" inputmode="decimal" data-payf="amount" value="' + esc(v.amount != null ? v.amount : (owed / 100).toFixed(2)) + '" data-autofocus></label>' +
      '<label class="p2-fld"><span>' + (inv.amountCents < 0 ? 'Refunded on' : 'Received') + '</span><input class="fmp1-input" type="date" max="' + TODAY + '" data-payf="date" value="' + esc(v.date || TODAY) + '"></label>' +
      '<label class="p2-fld"><span>Method</span><select class="fmp1-input" data-payf="method">' + Object.keys(ST.METHODS).map(function (k) { return '<option value="' + k + '"' + ((v.method || 'check') === k ? ' selected' : '') + '>' + ST.METHODS[k] + '</option>'; }).join('') + '</select></label>' +
      '<label class="p2-fld"><span data-payreflabel>' + refLabel(v.method || 'check') + '</span><input class="fmp1-input" data-payf="reference" value="' + esc(v.reference || '') + '"></label>' +   // 2.20.0 (item 22): card/ACH ask for last 4 / reference
      '<button class="fmp1-btn fmp1-btn--primary" data-paysave>Save payment</button><button class="fmp1-btn fmp1-btn--quiet" data-paycancel>Cancel</button>' +
      (ui.pay.errors ? '<ul class="p2-errs p2-small" role="alert" style="color:var(--fmp1-alert-ink)">' + ui.pay.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
  }

  /* 2.20.0 (item 22): a check asks for its number; a card, ACH or cash payment for the last 4 digits or a reference */
  function isCheck(m) { return !m || m === 'check' || m === 'unknown'; }
  function refLabel(m) { return isCheck(m) ? 'Check #' : m === 'cash' ? 'Reference (optional)' : 'Last 4 / reference'; }

  /* ---------- Documents tab (HANDOFF §32): contract and invoices · change orders · supplier orders · supporting documents ---------- */
  function tabDocuments(j) {
    var FF = window.FMFiles, S = FF.sections(j.documents, j.changeOrders), U = ui.up && ui.up.job === j.jobCode ? ui.up : { category: '', title: '', note: '' };
    function sec(title, sub, inner, extra) { return '<section class="p2-docsec"><div class="p2-between"><h3>' + title + '</h3>' + (extra || '') + '</div>' + (sub ? '<p class="p2-small fmp1-faint">' + sub + '</p>' : '') + inner + '</section>'; }
    var contract = docRows(j, { only: S.contract });
    var cos = S.changeOrders.length ? S.changeOrders.map(function (g) {
      var co = (j.changeOrders || []).filter(function (x) { return x.number === g.number; })[0];
      var gen = co && co.status !== 'withdrawn' && co.kind !== 'outside' ? '<li><button class="p2-docrow" data-codoc="' + esc(co.id) + '"><span class="p2-docicon" aria-hidden="true"></span><span class="p2-doctext"><b>Change order ' + g.number + ' (from the tool)</b><span class="p2-small fmp1-faint">For the buyer to sign · printed from what\'s on the job</span></span><span class="p2-docopen">Open</span></button></li>' : '';
      return '<div class="p2-docgroup"><div class="p2-between"><b>Change order ' + g.number + (g.reason ? ' · ' + esc(g.reason) : '') + '</b><span class="p2-row">' + (g.status ? '<span class="fmp1-pill">' + esc(g.status) + '</span>' : '') +
        '<label class="fmp1-btn fmp1-btn--quiet p2-filebtn">Attach a file<input type="file" data-upload data-upco="' + g.number + '" accept="' + FF.accept() + '"></label></span></div>' +
        '<ul class="p2-docs">' + gen + docRowsList(j, g.docs, { removable: true }) + '</ul>' + (gen || g.docs.length ? '' : '<p class="p2-small fmp1-faint">No files yet.</p>') + '</div>';
    }).join('') : '<p class="p2-small fmp1-faint">No change orders on this job.</p>';
    var supplier = S.supplier.length ? docRows(j, { packet: false, only: S.supplier }) : '<p class="p2-small fmp1-faint">None attached.</p>';
    var cats = FF.CATEGORIES;
    var form = '<div class="p2-upform" data-upform><label class="p2-fld"><span>Kind of document</span><select class="fmp1-input" data-upf="category"><option value="">Choose…</option>' + Object.keys(cats).map(function (k) { return '<option value="' + k + '"' + (U.category === k ? ' selected' : '') + '>' + esc(cats[k].label) + '</option>'; }).join('') + '</select></label>' +
      '<label class="p2-fld"><span>Name (optional)</span><input class="fmp1-input" data-upf="title" value="' + esc(U.title || '') + '" placeholder="Uses the file name"></label>' +
      '<label class="p2-fld p2-upnote"><span>Note (optional)</span><input class="fmp1-input" data-upf="note" value="' + esc(U.note || '') + '" placeholder="e.g. Rev B from the architect, Oct 30"></label>' +
      '<label class="fmp1-btn fmp1-btn--primary p2-filebtn">Choose file and upload<input type="file" data-upload accept="' + FF.accept() + '"></label>' +
      '<span class="p2-small fmp1-faint" style="flex-basis:100%">' + (U.category && cats[U.category] ? esc(cats[U.category].hint) + '. ' : '') + 'PDF, photos (JPG, PNG, HEIC), CAD (DWG, DXF), Word, Excel, CSV, text or email, up to 25 MB. ' +
      (window.FM_CONFIG && window.FM_CONFIG.live ? 'Saved to the job.' : 'In this preview the file stays in this browser only; the live tool saves it on the server.') + '</span></div>';
    var note = ui.up && ui.up.job === j.jobCode && ui.up.co == null && (ui.up.msg || ui.up.err) ? (ui.up.err ? '<div class="fmp1-note fmp1-note--alert p2-small" role="alert"><ul class="p2-errs">' + ui.up.err.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '<div class="fmp1-note fmp1-note--good p2-small" role="status">✓ ' + esc(ui.up.msg) + '</div>') : '';
    var supporting = S.supporting.map(function (g) { return '<div class="p2-docgroup"><b>' + esc(g.label) + ' · ' + g.docs.length + '</b><ul class="p2-docs">' + docRowsList(j, g.docs, { removable: true }) + '</ul></div>'; }).join('');
    var removed = S.removed.length ? '<details class="p2-docsec"><summary class="p2-small">Removed · ' + S.removed.length + ' (kept; can be restored)</summary><ul class="p2-list">' + S.removed.map(function (d) {
      return '<li><span>' + esc(d.title) + ' <span class="p2-small fmp1-faint">· removed by ' + esc(d.removed.by) + (d.removed.on ? ' on ' + longDate(d.removed.on) : '') + (d.removed.reason ? ': ' + esc(d.removed.reason) : '') + '</span></span><button class="fmp1-btn fmp1-btn--quiet" data-docrestore="' + esc(window.FMFiles.key(d)) + '">Restore</button></li>'; }).join('') + '</ul></details>' : '';
    return '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Documents · ' + (S.count + (j.stage !== 'lost' ? 1 : 0)) + '</span>' +
      sec('Contract and invoices', '', contract || '<p class="p2-small fmp1-faint">No signed files attached yet.</p>') +
      sec('Change orders', 'Each change order\'s own document, plus anything attached to it (signed copy, supplier quote, damage photos).', cos) +
      sec('Supplier orders & shipping', '', supplier) +
      sec('Supporting documents', 'Architectural plans, photos and anything else from the client that belongs with the job.', form + note + (supporting || '<p class="p2-empty">Nothing uploaded yet.</p>')) +
      removed + '</div>';
  }
  function tabActivity(j) {
    var log = store.log(j.jobCode);
    return '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Activity · who did what</span>' + (log.length ? '<ul class="p2-list">' + log.map(function (e) {
      return '<li><span>' + esc(e.text) + '</span><span class="fmp1-faint p2-small">' + esc(e.by) + ' · ' + esc(String(e.at).slice(0, 16).replace('T', ' ')) + '</span></li>'; }).join('') + '</ul>'
      : '<p class="p2-empty">Nothing recorded in this preview yet. Payments, stage changes, change orders and contracts all land here.</p>') + '</div>';
  }

  /* ---------- Users ---------- */
  function viewUsers() {
    var mine = me().id, fulls = users.filter(function (u) { return u.access === 'full'; }).length;
    var rows = users.map(function (u) {
      var lastFull = u.access === 'full' && fulls === 1;
      return '<tr><td><b>' + esc(u.name) + '</b>' + (u.id === mine ? ' <span class="fmp1-pill">you</span>' : '') + '</td>' +
        '<td><input class="fmp1-input" type="email" style="width:100%;min-width:170px" placeholder="name@fremontmakers.com" aria-label="Email for ' + esc(u.name) + '" data-userf="' + esc(u.id) + ':email" value="' + esc(u.email) + '"></td>' +
        '<td><select class="fmp1-input" aria-label="Access for ' + esc(u.name) + '" data-userf="' + esc(u.id) + ':access"><option value="full"' + (u.access === 'full' ? ' selected' : '') + '>Full access</option><option value="coordinator" disabled>Coordinator (not set up yet)</option></select></td>' +
        '<td><label class="p2-row p2-small"><input type="checkbox" data-userf="' + esc(u.id) + ':canSign"' + (u.canSign ? ' checked' : '') + '> Signs for Fremont Makers</label>' +
          (u.canSign && !u.email ? '<span class="p2-small" style="color:var(--fmp1-alert-ink)">Needs an email to sign</span>' : '') + '</td>' +
        '<td class="r p2-act">' + (u.id === mine || lastFull ? '' : '<button class="fmp1-btn fmp1-btn--quiet" data-userrm="' + esc(u.id) + '">Remove</button>') + '</td></tr>';
    }).join('');
    return head('Users', 'Who can sign in to the Project Builder and what they can do. Every change anyone makes is logged with their name.') +
      '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Finance email</span><p class="p2-small">Where the executed agreement and invoices go when a contract is fully signed (Invoices tab → Send to finance).</p>' +
      '<div class="p2-form"><label class="p2-fld" style="min-width:200px"><span>Name</span><input class="fmp1-input" data-finname value="' + esc(window.P2Invoicing ? window.P2Invoicing.financeName(ctx()) : '') + '"' + (me().access === 'full' ? '' : ' disabled') + '></label><label class="p2-fld" style="min-width:280px"><span>Email</span><input class="fmp1-input" type="email" data-finemail value="' + esc((store.settings().financeEmail) || (window.FMInvoicing ? window.FMInvoicing.SETTINGS.financeEmail : '')) + '"' + (me().access === 'full' ? '' : ' disabled') + '></label>' +
      (me().access === 'full' ? '<button class="fmp1-btn" data-finsave>Save</button>' : '<span class="p2-small fmp1-faint">Full access can change it.</span>') + (ui.finMsg ? '<span class="p2-small" role="status">' + esc(ui.finMsg) + '</span>' : '') + '</div></div>' +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table p2-users"><thead><tr><th>Name</th><th>Email</th><th>Access</th><th>Contracts</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Add a user</span><div class="p2-form">' +
        '<label class="p2-fld"><span>Name</span><input class="fmp1-input" data-newuser="name"></label><label class="p2-fld"><span>Email</span><input class="fmp1-input" type="email" data-newuser="email"></label>' +
        '<label class="p2-fld"><span>Access</span><select class="fmp1-input" data-newuser="access"><option value="full">Full access</option><option value="coordinator" disabled>Coordinator (not set up yet)</option></select></label>' +
        '<button class="fmp1-btn fmp1-btn--primary" data-useradd>Add user</button></div>' + (ui.userErr ? '<p class="p2-small" role="alert" style="color:var(--fmp1-alert-ink)">' + esc(ui.userErr) + '</p>' : '') + '</div>' +
      '<div class="p2-grid"><div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Full access</span><p class="p2-small">Everything: create and price projects, draw elevations, send, void or override a contract, reopen a lost project, approve courtesy change orders, record payments, and manage users.</p></div>' +
      '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Coordinator · later</span><p class="p2-small fmp1-muted">Not set up yet. When it\'s needed, it can be added here with its own limits (for example: quotes, elevations and payments, but no voiding contracts or managing users).</p></div></div>';
  }
  function usersClick(t) {
    if (t.dataset.useradd != null) {
      var v = {}; [].forEach.call(root.querySelectorAll('[data-newuser]'), function (el) { v[el.dataset.newuser] = el.value.trim(); });
      if (!v.name) { ui.userErr = 'Enter a name.'; return render(); }
      if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) { ui.userErr = 'That email doesn\'t look right.'; return render(); }
      if (users.some(function (u) { return u.name.toLowerCase() === v.name.toLowerCase(); })) { ui.userErr = v.name + ' is already a user.'; return render(); }
      users.push({ id: 'u' + Date.now().toString(36), name: v.name, email: v.email, access: v.access || 'full', canSign: false }); ui.userErr = null; saveUsers(); return render();
    }
    if (t.dataset.userrm) { users = users.filter(function (u) { return u.id !== t.dataset.userrm; }); saveUsers(); return render(); }
  }
  function usersChange(el) {
    var p = el.dataset.userf.split(':'), u = users.filter(function (x) { return x.id === p[0]; })[0]; if (!u) return;
    if (p[1] === 'email') {
      var em = el.value.trim();
      if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { ui.userErr = 'That email for ' + u.name + ' doesn\'t look right.'; return render(); }
      u.email = em; ui.userErr = null;
    } else if (p[1] === 'canSign') u.canSign = el.checked;
    else if (p[1] === 'access') u.access = el.value;
    saveUsers(); render();
  }

  /* ---------- Company books ---------- */
  function viewBooks(key) {
    var jobs = store.books();
    if (key === 'pipeline') return booksPipeline(jobs);
    if (key === 'deposits') return booksDeposits(jobs);
    if (key === 'reconcile') return booksReconcile(jobs);
    if (key === 'pnl') return booksPnl(jobs);
    if (key === 'jobbalances') return booksBalance(jobs);
    if (key === 'company' || key === 'balance') return window.P2Company ? window.P2Company.render(ctx(), key) : '<p>Company books are loading…</p>';
    if (key === 'exports') return window.P2Reports ? window.P2Reports.render(ctx()) : '<p>Reports are loading…</p>';
    return booksDashboard(jobs);
  }
  function jobLink(code, text) { return '<a href="#/job/' + encodeURIComponent(code) + '/overview">' + esc(text) + '</a>'; }
  function head(title, sub) { return '<div class="p2-head"><h1 class="fmp1-h p2-h1">' + title + '</h1><p class="p2-sub">' + sub + '</p></div>'; }

  function booksDashboard(jobs) {
    var d = BK.dashboard(jobs, TODAY);
    var steps = window.FMSteps ? window.FMSteps.today(store.jobs(), window.FMSign, TODAY, { estimateStatus: window.FMEstimate ? window.FMEstimate.status : null, shipping: window.FMShipping ? function (jj) { return window.FMShipping.attention(jj, TODAY); } : null }) : [];
    /* 2.19.1: a deposit waiting for verification shows once (the books task, which says the factory order waits), not again as a generic "verify" to-do */
    var depWait = d.attention.filter(function (a) { return a.kind === 'verifyDeposit'; }).map(function (a) { return a.jobCode; });
    var todos = steps.concat(window.FMInvoicing ? window.FMInvoicing.todo(store.jobs(), TODAY).filter(function (x) { return !(x.kind === 'verify' && depWait.indexOf(x.jobCode) >= 0); }).map(function (x) { x.status = { invoice: 'Send', finance: 'Finance', verify: 'Verify', receipt: 'Receipt' }[x.kind] || 'Invoices'; return x; }) : []).map(function (x) {
      var jj = store.job(x.jobCode) || {}; return { jobCode: x.jobCode, tab: x.tab, tone: x.kind === 'remind' || x.kind === 'countersign' || x.tone === 'alert' ? 'alert' : 'check', status: x.status, title: x.text, customer: jj.customer, action: 'Open' }; });
    d.attention = (window.P2Mail ? window.P2Mail.today(ctx()) : []).concat(todos, d.attention);
    var kpis = '<div class="p2-kpis">' + d.kpis.map(function (k) {
      return '<div class="fmp1-card p2-kpi"><span class="k">' + esc(k.label) + '</span><span class="v">' + (k.pct !== undefined ? k.pct + '%' : $f(k.cents)) + '</span>' + (k.note ? '<span class="p2-small fmp1-faint">' + esc(k.note) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    // a task list: status label, what and who, the amount, and one button that goes where it gets fixed (no sentences as links)
    var att = d.attention.length ? '<ul class="p2-tasks">' + d.attention.map(function (a) {
      var href = a.href || '#/job/' + encodeURIComponent(a.jobCode) + '/' + (a.tab || 'overview');
      return '<li class="p2-task is-' + (a.tone === 'alert' ? 'alert' : 'check') + '"><span class="p2-task-status">' + esc(a.status || (a.tone === 'alert' ? 'Overdue' : 'Check')) + '</span>' +
        '<span class="p2-task-main"><b>' + esc(a.title || a.text) + '</b><span class="p2-task-who">' + esc(a.customer || '') + (a.jobCode ? ' · ' + esc(a.jobCode) : '') + '</span>' + (a.detail ? '<span class="p2-task-detail">' + esc(a.detail) + '</span>' : '') + '</span>' +
        (a.amountCents ? '<span class="p2-task-amt">' + $f(a.amountCents) + '</span>' : '<span></span>') +
        '<a class="fmp1-btn fmp1-btn--primary p2-task-btn" href="' + href + '">' + esc(a.action || 'Open') + '</a></li>'; }).join('') + '</ul>' : '<p class="p2-ok">Nothing needs attention.</p>';
    var del = d.deliveries.length ? '<ul class="p2-list">' + d.deliveries.map(function (x) {
      return '<li><span>' + jobLink(x.jobCode, x.customer) + '<br><span class="fmp1-faint p2-small">' + esc(x.project || '') + '</span></span><span class="r">' + longDate(x.deliveryDate) + '<br><span class="p2-small fmp1-faint">' + $f(x.balanceCents) + ' still owed</span></span></li>'; }).join('') + '</ul>' : '<p class="p2-empty">No deliveries in the next 30 days.</p>';
    return head('Dashboard', 'Money in, money owed, and what needs doing' + (window.FM_CONFIG && window.FM_CONFIG.live ? ', as of ' : '. Sample data as of ') + longDate(TODAY) + '.')   // 2.20.0 (item 15): no "Sample data" on the live tool + kpis +
      '<div class="p2-grid"><div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Today · ' + d.attention.length + ' to do</span>' + att + '</div>' +
      '<div class="fmp1-card p2-pad"><span class="fmp1-eyebrow">Deliveries in the next 30 days (estimates)</span>' + del + '</div></div>';
  }

  function booksPipeline(jobs) {
    var p = BK.pipelineGroups(jobs, TODAY), g = {}; p.groups.forEach(function (x) { g[x.key] = x; });
    var active = [g.quotes, g.production, g.finishing], totalActive = active.reduce(function (t, x) { return t + x.cents; }, 0);
    var tone = { quotes: 'p2-seg-quotes', production: 'p2-seg-prod', finishing: 'p2-seg-finish' };
    function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
    var summary = '<div class="p2-kpis">' +
      '<div class="fmp1-card p2-kpi"><span class="k"><i class="p2-key p2-seg-quotes" aria-hidden="true"></i>Quotes out</span><span class="v">' + $f(g.quotes.cents) + '</span><span class="p2-small fmp1-faint">' + plural(g.quotes.count, 'quote') + (p.staleQuotes ? ' · <b style="color:var(--fmp1-alert-ink)">' + p.staleQuotes + ' need a follow-up</b>' : '') + '</span></div>' +
      '<div class="fmp1-card p2-kpi"><span class="k"><i class="p2-key p2-seg-prod" aria-hidden="true"></i>In production</span><span class="v">' + $f(g.production.cents) + '</span><span class="p2-small fmp1-faint">' + plural(g.production.count, 'job') + ' · ' + $f(g.production.owedCents) + ' still owed</span></div>' +
      '<div class="fmp1-card p2-kpi"><span class="k"><i class="p2-key p2-seg-finish" aria-hidden="true"></i>Finishing up</span><span class="v">' + $f(g.finishing.cents) + '</span><span class="p2-small fmp1-faint">' + plural(g.finishing.count, 'job') + ' · ' + $f(g.finishing.owedCents) + ' still owed</span></div>' +
      '<div class="fmp1-card p2-kpi"><span class="k">Win rate · 6 months</span><span class="v">' + p.winRatePct + '%</span><span class="p2-small fmp1-faint">' + plural(p.decidedCount, 'quote') + ' decided · ' + g.complete.count + ' complete · ' + g.lost.count + ' lost</span></div></div>';
    var bar = totalActive ? '<div class="p2-flowbar" role="img" aria-label="Open work by value: quotes ' + $f(g.quotes.cents) + ', in production ' + $f(g.production.cents) + ', finishing up ' + $f(g.finishing.cents) + '">' +
      active.filter(function (x) { return x.cents > 0; }).map(function (x) { return '<span class="' + tone[x.key] + '" style="flex:' + x.cents + '"></span>'; }).join('') + '</div>' : '';
    function meter(step) {
      if (step < 0) return '';
      var dots = ''; for (var i = 0; i < 7; i++) dots += '<i class="' + (i < step ? 'done' : i === step ? 'now' : '') + '"></i>';
      return '<span class="p2-meter" aria-hidden="true">' + dots + '</span>';
    }
    function table(x) {
      var quotes = x.key === 'quotes', closed = x.key === 'complete' || x.key === 'lost';
      if (!x.rows.length) return '<p class="p2-empty">' + (quotes ? 'No quotes out. <a href="#/new">Start a new project</a>.' : 'Nothing here right now.') + '</p>';
      return '<div class="fmp1-table-wrap"><table class="fmp1-table p2-table p2-pipe"><thead><tr><th>Job</th><th>Stage</th><th class="r">Value</th>' +
        (quotes || closed ? '' : '<th>Collected · still owed</th>') + '<th>' + (quotes ? 'Quoted' : closed ? 'Date' : 'Delivery') + '</th>' + (closed ? '' : '<th>Next step</th>') + '</tr></thead><tbody>' +
        x.rows.map(function (r) {
          var job = store.job(r.jobCode), when;
          if (quotes) when = r.since ? (r.ageDays === 0 ? 'Today' : r.ageDays + ' day' + (r.ageDays === 1 ? '' : 's') + ' ago') + (r.staleQuote ? ' <span class="fmp1-pill fmp1-pill--alert">follow up</span>' : '') : '—';
          else if (closed) when = longDate(r.since);
          else when = r.deliveryDate ? shortDate(r.deliveryDate) + ' <span class="p2-small fmp1-faint">(est.)</span>' : '<span class="fmp1-faint">Not set</span>';
          var proj = job && job.houses && job.houses.length > 1 ? job.houses.length + ' houses' : (r.project || '');
          return '<tr><td><a href="#/job/' + encodeURIComponent(r.jobCode) + '/overview"><b>' + esc(r.customer) + '</b></a><br><span class="p2-small fmp1-faint">' + esc(proj) + ' · ' + esc(r.jobCode) + '</span></td>' +
            '<td>' + esc(r.stageLabel) + '<br>' + meter(r.stage === 'lost' ? -1 : r.stageStep) + '</td><td class="r"><b>' + $f(r.cents) + '</b></td>' +
            (quotes || closed ? '' : '<td><span class="p2-collect" aria-hidden="true"><i style="width:' + Math.min(100, r.collectedPct) + '%"></i></span><span class="p2-small">' + r.collectedPct + '%</span><br><span class="p2-small fmp1-faint">' + $f(r.owedCents) + ' owed</span></td>') +
            '<td>' + when + '</td>' + (closed ? '' : '<td class="p2-small">' + esc(job ? nextStep(job) : '') + '</td>') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    function section(x, open) {
      var headTxt = '<span class="p2-row"><i class="p2-key ' + (tone[x.key] || '') + '" aria-hidden="true"></i><b>' + esc(x.label) + '</b><span class="fmp1-faint">' + x.count + '</span></span><span class="p2-row"><b>' + $f(x.cents) + '</b>' + (x.owedCents ? '<span class="p2-small fmp1-faint">' + $f(x.owedCents) + ' owed</span>' : '') + '</span>';
      if (open) return '<section class="fmp1-card p2-pad" aria-label="' + esc(x.label) + '"><div class="p2-between">' + headTxt + '</div>' + table(x) + '</section>';
      return '<details class="fmp1-card p2-pad p2-closed"><summary class="p2-between">' + headTxt + '</summary>' + table(x) + '</details>';
    }
    return '<div class="p2-between">' + head('Pipeline', 'Where every job stands and what it\'s worth: quotes waiting on a yes, jobs in production, and jobs being finished.') + '<a class="fmp1-btn fmp1-btn--primary" href="#/new">New project</a></div>' +
      summary + bar + section(g.quotes, true) + section(g.production, true) + section(g.finishing, true) + section(g.complete, false) + section(g.lost, false);
  }
  function booksDeposits(jobs) {
    var d = BK.depositsDue(jobs, TODAY);
    var groups = d.groups.filter(function (g) { return g.items.length; }).map(function (g) {
      return '<div class="fmp1-card p2-pad"><div class="p2-between"><span class="fmp1-eyebrow">' + esc(g.name) + ' · ' + g.items.length + '</span><b>' + $f(g.cents) + '</b></div><ul class="p2-list">' + g.items.map(function (x) {
        return '<li><span>' + jobLink(x.jobCode, x.customer) + ' · ' + esc(x.label) + '<br><span class="fmp1-faint p2-small">' + (x.dueDate ? 'Due ' + longDate(x.dueDate) + (x.daysUntil < 0 ? ' · ' + (-x.daysUntil) + (x.daysUntil === -1 ? ' day late' : ' days late') : ' · ' + (x.daysUntil === 0 ? 'today' : 'in ' + x.daysUntil + (x.daysUntil === 1 ? ' day' : ' days'))) : 'No due date') +
          (x.holdsFactoryOrder ? ' · <b style="color:var(--fmp1-alert-ink)">factory order waits on this</b>' : '') + (x.partial ? ' · partly paid' : '') + '</span></span>' +
          '<span class="p2-row"><b>' + $f(x.outstandingCents) + '</b><button class="fmp1-btn" data-gopay="' + esc(x.jobCode) + '" data-inv="' + esc(x.invoiceId) + '">Record payment</button></span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    /* 2.19.1 (FIX-PLAN item 1): only issued invoices on signed jobs are owed. Quotes are shown apart, not as money owed. */
    var extra = '';
    var waitV = d.factoryHolds.filter(function (x) { return x.waitingVerify; }), notIss = d.notIssued;
    if (waitV.length) extra += '<div class="fmp1-card p2-pad"><div class="p2-between"><span class="fmp1-eyebrow">Paid, waiting for verification · ' + waitV.length + '</span></div><ul class="p2-list">' + waitV.map(function (x) {
      return '<li><span>' + jobLink(x.jobCode, x.customer) + ' · ' + esc(x.label) + '<br><span class="fmp1-faint p2-small">Deposit recorded, waiting for verification by someone else. <b style="color:var(--fmp1-alert-ink)">The factory order waits on this.</b></span></span><span class="p2-row"><b>' + $f(x.verifyCents) + '</b><a class="fmp1-btn" href="#/job/' + encodeURIComponent(x.jobCode) + '/invoices">Open invoices</a></span></li>'; }).join('') + '</ul></div>';
    if (notIss.length) extra += '<div class="fmp1-card p2-pad"><div class="p2-between"><span class="fmp1-eyebrow">Signed, invoices not issued yet · ' + notIss.length + '</span></div><ul class="p2-list">' + notIss.map(function (x) {
      return '<li><span>' + jobLink(x.jobCode, x.customer) + ' · ' + esc(x.label) + '<br><span class="fmp1-faint p2-small">Not counted as owed until it\'s issued' + (x.holdsFactoryOrder ? ' · <b style="color:var(--fmp1-alert-ink)">factory order waits on this</b>' : '') + '</span></span><span class="p2-row"><b>' + $f(x.outstandingCents) + '</b><a class="fmp1-btn" href="#/job/' + encodeURIComponent(x.jobCode) + '/invoices">Issue the invoices</a></span></li>'; }).join('') + '</ul></div>';
    var qo = d.quotesOut && d.quotesOut.cents ? '<p class="p2-note">Quotes out: ' + $f(d.quotesOut.cents) + ', not owed yet (' + d.quotesOut.jobs + ' unsigned quote' + (d.quotesOut.jobs === 1 ? '' : 's') + '). They\'re on the <a href="#/books/pipeline">Pipeline</a>, and come here once the contract is signed and the invoices are issued.</p>' : '';
    return head('Deposits due', 'Every unpaid invoice on a signed job, soonest first: ' + d.count + ' invoice' + (d.count === 1 ? '' : 's') + ', ' + $f(d.totalCents) + ' in all. Deposits come first because the factory order waits on them.') +
      (groups || '<div class="fmp1-card p2-pad"><p class="p2-ok">Nothing is owed on a signed job right now.</p></div>') + extra + qo;
  }

  function booksReconcile(jobs) {
    var r = BK.reconcile(jobs);
    var rows = r.rows.map(function (x) {
      return '<tr><td>' + jobLink(x.jobCode, x.customer) + '<br><span class="fmp1-faint p2-small">' + esc(x.jobCode) + '</span></td><td class="r">' + $f(x.contractCents) + '</td><td class="r">' + $f(x.invoicedCents) + '</td><td class="r">' + $f(x.paidCents) + '</td>' +
        '<td>' + (x.clean ? '<span class="p2-ok">✓ Checks out</span>' : '<ul class="p2-errs p2-small">' + x.issues.map(function (i) { return '<li>' + esc(i.text) + '</li>'; }).join('') + '</ul>') + '</td></tr>';
    }).join('');
    /* 2.19.1 (FIX-PLAN item 6): it checks what it says: a check # or reference on every payment, and every payment verified */
    return head('Reconcile', 'For each signed job: do the invoices add up to the contract, does every payment have a check number or reference and has someone other than who recorded it verified it, and is the supplier cost on file? ' + (r.issueCount ? r.cleanCount + ' of ' + r.rows.length + ' jobs check out; ' + r.issueCount + ' thing' + (r.issueCount === 1 ? '' : 's') + ' to fix below.' : 'All ' + r.rows.length + ' jobs check out.')) +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table"><thead><tr><th>Job</th><th class="r">Contract</th><th class="r">Invoiced</th><th class="r">Paid</th><th>Checks</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="p2-note">Bank deposits aren\'t in the Project Builder. Match the payments listed on each job against the bank statement in your accounting system.</p>';
  }

  var PERIODS = { month: 'This month', lastmonth: 'Last month', quarter: 'This quarter', ytd: 'Year to date', last12: 'Last 12 months' };
  function periodRange(k) {
    var y = +TODAY.slice(0, 4), m = +TODAY.slice(5, 7);
    function iso(yy, mm, dd) { return yy + '-' + ('0' + mm).slice(-2) + '-' + ('0' + dd).slice(-2); }
    if (k === 'month') return [iso(y, m, 1), TODAY];
    if (k === 'lastmonth') { var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1; return [iso(py, pm, 1), iso(py, pm, new Date(Date.UTC(py, pm, 0)).getUTCDate())]; }
    if (k === 'quarter') return [iso(y, Math.floor((m - 1) / 3) * 3 + 1, 1), TODAY];
    if (k === 'last12') return [iso(y - 1, m, +TODAY.slice(8, 10)), TODAY];
    return [iso(y, 1, 1), TODAY];
  }
  function booksPnl(jobs) {
    var r = periodRange(ui.period), pl = BK.profitAndLoss(jobs, r[0], r[1]), t = pl.totals;
    var money = function (c) { return c ? $f(c) : '<span class="fmp1-faint">—</span>'; };
    var rows = pl.jobs.map(function (x) {
      var key = 'pl:' + x.jobCode, open = ui.open[key];
      var row = '<tr><td>' + jobLink(x.jobCode, x.customer) + '<br><span class="fmp1-faint p2-small">' + esc(x.project || x.jobCode) + '</span><br><button class="p2-tog" data-houses="' + esc(key) + '" aria-expanded="' + !!open + '">' + (open ? '▾ Hide breakdown' : '▸ Breakdown') + '</button></td>' +
        '<td class="r">' + $f(x.contractCents) + '</td><td class="r">' + $f(x.taxCents) + '</td><td class="r">' + $f(x.revenueCents) + '</td><td class="r">' + (x.costKnown ? $f(x.costCents) + (x.costActual ? '<br><span class="p2-small fmp1-faint">actual, from job costs</span>' : '') : '<span class="fmp1-faint">not on file</span>') + '</td>' +
        '<td class="r">' + money(x.absorbedCents) + '</td><td class="r"><b>' + $f(x.grossProfitCents) + '</b></td><td class="r">' + x.marginPct + '%</td></tr>';
      if (open) row += '<tr class="p2-pl-detail"><td colspan="8">' + plDetail(x) + '</td></tr>';
      return row;
    }).join('');
    var mix = [['Cabinets (actual sale price)', t.cabinetsCents], ['Manufacturer discount (given to the customer)', t.discountCents], ['Assembly labor', t.laborCents], ['G&amp;A', t.gaCents]];
    if (t.agreedCents) mix.push(['Agreed price above the itemized quote <span class="fmp1-faint p2-small">(' + pl.jobs.filter(function (x) { return x.agreedCents; }).map(function (x) { return esc(x.project || x.customer); }).join(', ') + ')</span>', t.agreedCents]);
    if (t.roundingCents) mix.push(['Rounding <span class="fmp1-faint p2-small">(as printed by the old tool)</span>', t.roundingCents]);
    if (t.unbrokenCents) mix.push(['<span style="color:var(--fmp1-alert-ink)">Not broken out: no line detail on file</span>', t.unbrokenCents]);
    var summary = '<div class="fmp1-card p2-pad p2-pl-sum"><span class="fmp1-eyebrow">Where the money comes from</span><table class="fmp1-table"><tbody>' +
      mix.map(function (m) { return '<tr><td>' + m[0] + '</td><td class="r">' + money(m[1]) + '</td></tr>'; }).join('') +
      '<tr class="p2-sub"><td><b>Revenue</b> <span class="fmp1-faint p2-small">(contract less sales tax)</span></td><td class="r"><b>' + $f(t.revenueCents) + '</b></td></tr>' +
      '<tr><td>Sales tax <span class="fmp1-faint p2-small">(owed to the state, not revenue)</span></td><td class="r">' + $f(t.taxCents) + '</td></tr>' +
      '<tr class="p2-sub"><td><b>Contract total</b></td><td class="r"><b>' + $f(t.contractCents) + '</b></td></tr>' +
      '<tr><td>Revenue</td><td class="r">' + $f(t.revenueCents) + '</td></tr><tr><td>− Cabinet cost, as quoted by the supplier</td><td class="r">−' + $f(t.quotedCostCents) + '</td></tr>' +
      '<tr><td>+ Manufacturer\'s discount <span class="fmp1-faint p2-small">(received when the order is placed)</span></td><td class="r">' + (t.mfrDiscountCents ? '+' + $f(t.mfrDiscountCents) : money(0)) + '</td></tr>' +
      '<tr><td>− Courtesy absorbed</td><td class="r">' + (t.absorbedCents ? '−' + $f(t.absorbedCents) : money(0)) + '</td></tr>' +
      '<tr class="p2-sub"><td><b>Gross profit</b></td><td class="r"><b>' + $f(t.grossProfitCents) + '</b> <span class="fmp1-faint p2-small">' + t.marginPct + '%</span></td></tr></tbody></table>' +
      '<p class="p2-note">Net cabinet cost (' + $f(t.costCents) + ') is the supplier\'s quoted cost less the manufacturer\'s discount, which the supplier quotes don\'t show because it comes when the order is placed. Assembly labor and G&amp;A count fully as profit: no wage cost is recorded against them.</p></div>';
    return head('P&amp;L', 'Job profit for work contracted in the period, and cash collected. Sales tax is passed through to the state, so it isn\'t counted as revenue.') +
      '<div class="p2-chips" role="group" aria-label="Period">' + Object.keys(PERIODS).map(function (k) { return '<button class="fmp1-btn" data-period="' + k + '" aria-pressed="' + (ui.period === k) + '">' + PERIODS[k] + '</button>'; }).join('') + '</div>' +
      '<p class="p2-small fmp1-faint">' + longDate(r[0]) + ' – ' + longDate(r[1]) + '</p>' +
      '<div class="p2-kpis"><div class="fmp1-card p2-kpi"><span class="k">Contracted</span><span class="v">' + $f(t.contractCents) + '</span><span class="p2-small fmp1-faint">' + pl.jobs.length + ' jobs</span></div>' +
        '<div class="fmp1-card p2-kpi"><span class="k">Revenue (less sales tax)</span><span class="v">' + $f(t.revenueCents) + '</span></div>' +
        '<div class="fmp1-card p2-kpi"><span class="k">Gross profit</span><span class="v">' + $f(t.grossProfitCents) + '</span><span class="p2-small fmp1-faint">' + t.marginPct + '% gross margin, ' + esc((PERIODS[ui.period] || 'this period').toLowerCase()) + '</span></div>' +
        '<div class="fmp1-card p2-kpi"><span class="k">Cash collected</span><span class="v">' + $f(pl.cash.collectedCents) + '</span><span class="p2-small fmp1-faint">' + $f(pl.cash.salesTaxCents) + ' of it sales tax</span></div></div>' +
      (pl.jobs.length ? summary + revenueByJob(pl) : '') +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table p2-pl"><thead><tr><th>Job</th><th class="r">Contract</th><th class="r">Sales tax</th><th class="r">Revenue</th><th class="r">Net cabinet cost</th><th class="r">Courtesy</th><th class="r">Gross profit</th><th class="r">Job margin</th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="8" class="p2-empty">No jobs contracted in this period.</td></tr>') +
        (rows ? '<tr class="is-total"><td>Total</td><td class="r">' + $f(t.contractCents) + '</td><td class="r">' + $f(t.taxCents) + '</td><td class="r">' + $f(t.revenueCents) + '</td><td class="r">' + $f(t.costCents) + '</td><td class="r">' + $f(t.absorbedCents) + '</td><td class="r">' + $f(t.grossProfitCents) + '</td><td class="r">' + t.marginPct + '%</td></tr>' : '') + '</tbody></table></div>' +
      '<p class="p2-note">Open a job\'s breakdown to see each model, change order and agreed price, charge by charge' + (pl.missingCost ? '. ' + pl.missingCost + ' job(s) have no cost on file, so their profit is overstated' : '') + '. "Courtesy" is what the shop absorbed on no-charge change orders. This is job profit; overhead and payroll are on the <a href="#/books/company">Company P&amp;L</a>, which takes it to net income.</p>';
  }
  /* Revenue for each job, charge by charge (the "Where the money comes from" card, per job) */
  function revenueByJob(pl) {
    var t = pl.totals, m = function (c) { return c ? $f(c) : '<span class="fmp1-faint">—</span>'; };
    var row = function (label, x) { return '<tr><td>' + label + '</td><td class="r">' + m(x.cabinetsCents) + '</td><td class="r">' + m(x.discountCents) + '</td><td class="r">' + m(x.laborCents) + '</td><td class="r">' + m(x.gaCents) + '</td><td class="r">' + m(x.otherCents) + '</td><td class="r"><b>' + $f(x.revenueCents) + '</b></td></tr>'; };
    var missing = pl.jobs.filter(function (x) { return x.unbrokenCents; });
    return '<div class="fmp1-card fmp1-table-wrap"><div class="p2-pad" style="padding-bottom:0"><span class="fmp1-eyebrow">Revenue by job</span></div><table class="fmp1-table p2-table p2-pl"><thead><tr><th>Job</th><th class="r">Cabinets (sale price)</th><th class="r">Mfr. discount</th><th class="r">Assembly</th><th class="r">G&amp;A</th><th class="r">Agreed / rounding</th><th class="r">Revenue</th></tr></thead><tbody>' +
      pl.jobs.map(function (x) { return row(jobLink(x.jobCode, x.customer) + '<br><span class="fmp1-faint p2-small">' + esc(x.project || x.jobCode) + '</span>', x); }).join('') +
      '<tr class="is-total"><td>Total</td><td class="r">' + $f(t.cabinetsCents) + '</td><td class="r">' + $f(t.discountCents) + '</td><td class="r">' + $f(t.laborCents) + '</td><td class="r">' + $f(t.gaCents) + '</td><td class="r">' + $f(t.otherCents) + '</td><td class="r">' + $f(t.revenueCents) + '</td></tr></tbody></table>' +
      (missing.length ? '<div class="fmp1-note fmp1-note--alert p2-small" style="margin:10px">No line detail on file for ' + missing.map(function (x) { return esc(x.customer + ' · ' + x.jobCode); }).join(', ') + ', so its revenue can\'t be broken out. Send the signed contract packet (with the Final Job Quote) to fill it in.</div>' : '') + '</div>';
  }
  /* One job's charges, part by part, ending in its gross profit */
  function plDetail(x) {
    var m = function (c) { return c ? $f(c) : '<span class="fmp1-faint">—</span>'; };
    var cols = ['cabinetsCents', 'discountCents', 'laborCents', 'gaCents', 'otherCents', 'taxCents', 'totalCents'];
    var sumK = function (k) { return x.parts.reduce(function (s, p) { return s + (p[k] || 0); }, 0); };
    var body = x.parts.map(function (p) {
      var net = p.costCents == null ? null : p.costCents + (p.discountCents || 0);   // quoted cost less the manufacturer's discount
      return '<tr><td>' + esc(p.label) + '</td>' + cols.map(function (k) { return '<td class="r">' + (k === 'totalCents' ? '<b>' + $f(p[k]) + '</b>' : m(p[k])) + '</td>'; }).join('') +
        '<td class="r">' + (p.costCents == null ? '<span class="fmp1-faint">not on file</span>' : m(p.costCents)) + '</td><td class="r">' + (net == null ? '—' : m(net)) + '</td></tr>';
    }).join('');
    var cost = x.parts.filter(function (p) { return p.costCents != null; }).reduce(function (s, p) { return s + p.costCents; }, 0);
    var netAll = x.parts.filter(function (p) { return p.costCents != null; }).reduce(function (s, p) { return s + p.costCents + (p.discountCents || 0); }, 0);
    return '<div class="fmp1-table-wrap"><table class="fmp1-table p2-pl-parts"><thead><tr><th>Part</th><th class="r">Cabinets</th><th class="r">Discount</th><th class="r">Assembly</th><th class="r">G&amp;A</th><th class="r">Other</th><th class="r">Sales tax</th><th class="r">Total</th><th class="r">Cost as quoted</th><th class="r">Net cost</th></tr></thead><tbody>' + body +
      '<tr class="is-total"><td>Job total</td>' + cols.map(function (k) { return '<td class="r">' + $f(sumK(k)) + '</td>'; }).join('') + '<td class="r">' + $f(cost) + '</td><td class="r">' + $f(netAll) + '</td></tr></tbody></table></div>' +
      '<p class="p2-small" style="margin:6px 0 0">Revenue ' + $f(x.revenueCents) + ' (total ' + $f(x.contractCents) + ' less sales tax ' + $f(x.taxCents) + ') − net cabinet cost ' + $f(x.costCents) + ' (quoted ' + $f(x.quotedCostCents) + ' less the manufacturer\'s discount ' + $f(x.mfrDiscountCents) + ')' + (x.absorbedCents ? ' − courtesy absorbed ' + $f(x.absorbedCents) : '') + ' = <b>gross profit ' + $f(x.grossProfitCents) + '</b> (' + x.marginPct + '%).</p>';
  }

  function booksBalance(jobs) {
    var b = BK.balanceSheet(jobs, TODAY);
    function rows(list) { return list.map(function (x) { return '<tr><td>' + esc(x.label) + (x.note ? '<br><span class="fmp1-faint p2-small">' + esc(x.note) + '</span>' : '') + '</td><td class="r"><b>' + $f(x.cents) + '</b></td></tr>'; }).join(''); }
    return head('Job balances', 'What customers owe you and what you\'re holding for them, as of ' + longDate(TODAY) + ', from the jobs in the Project Builder.') +
      '<div class="p2-grid"><div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-bs"><thead><tr><th>Owed to you</th><th class="r">Amount</th></tr></thead><tbody>' + rows(b.assets) + '</tbody></table></div>' +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-bs"><thead><tr><th>Held for others</th><th class="r">Amount</th></tr></thead><tbody>' + rows(b.liabilities) + '</tbody></table></div>' +
      '<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-bs"><thead><tr><th>For reference</th><th class="r">Amount</th></tr></thead><tbody>' + rows(b.memo) + '</tbody></table></div></div>' +
      '<p class="p2-note">This covers job balances only. Cash, equipment, loans and members\' equity are on the company <a href="#/books/balance">Balance sheet</a>.</p>';
  }

  /* ---------- document viewer ---------- */
  function quotesFor(j) {
    var out = [];
    if (W && j.jobCode === W.jobCode) W.houses.forEach(function (h, i) {
      var m = W.models[h.model], p = Q.priceHouse(Q.inputFromOrderModel(m, W.pricing)), r = Q.reconcileToSigned(p, FM.toCents(m.contract.total));
      out.push(Q.renderHouseQuoteDoc(r.ok ? r : p, { house: h.name, jobCode: h.jobCode, buyer: W.customer, signer: W.signer, quoteDate: W.houseQuoteDate, deliveryDate: W.deliveryDate, color: m.color, pageLabel: 'House ' + (i + 1) + ' of ' + W.houses.length }));
    });
    if (B && j.jobCode === B.jobCode) {
      var p = Q.priceHouse(Q.inputFromOrderModel(B.model, B.pricing)), signed = FM.toCents(B.model.contract.total), r = Q.reconcileToSigned(p, signed);
      var meta = { house: B.project, jobCode: B.jobCode, buyer: B.customer, signer: B.signer, quoteDate: B.quoteDate, deliveryDate: B.deliveryDate, color: B.color };
      out.push(r.ok ? Q.renderHouseQuoteDoc(r, meta) : D.renderBidQuoteDoc(p, signed, meta));
    }
    if (j.models && window.P2Flows) out = out.concat(window.P2Flows.quotesFor(j));
    return out;
  }
  /* What the contract packet needs to know about this job (agreement wording, builder order page, elevations) */
  function packetOpts(j) {
    var p = j.pricing || {}, signed = (j.documents || []).filter(function (d) { return d.kind === 'contract'; })[0], models = [], byM = {};
    (j.houses || []).forEach(function (h) { var k = h.model || h.name; if (!byM[k]) { byM[k] = { name: k, houses: 0, cents: 0 }; models.push(byM[k]); } byM[k].houses++; byM[k].cents += h.totalCents || 0; });
    return { today: TODAY, quotes: quotesFor(j), elevations: window.P2Elev ? window.P2Elev.docPages(ctx(), j) : '', elevMode: j.elevMode || 'ours', elevationsFlag: window.P2Elev && j.stage === 'quote' ? window.P2Elev.prelim(ctx(), j) : '',
      stages: p.plan && window.P2Flows ? window.P2Flows.planStages(p) : null, bid: !!(j.bid || j.grandfathered),
      assembly: p.assemblyHours != null ? !!(+p.assemblyHours) : true,
      dates: j.invoices.filter(function (i) { return !i.changeOrderId && i.role !== 'change_order'; }).map(function (i) { return i.dueDate; }),
      fmSignerName: j.fmSigner ? j.fmSigner.name : '', models: models, signedAgreementFile: signed ? signed.file : '' };
  }
  function openDoc(kind, key, j) {
    if (kind === 'inv') {
      var live = j.invoices.filter(function (i) { return i.status !== 'void'; }), inv = live.filter(function (i) { return i.id === key; })[0];
      ui.viewer = { title: inv.label + ' · ' + j.jobCode, html: D.renderInvoiceDoc(j, inv, { today: TODAY, index: live.indexOf(inv), count: live.length }), from: '[data-open-inv="' + key + '"]' };
    } else if (kind === 'packet') {
      ui.viewer = { title: 'Contract packet · ' + j.jobCode + ' · ' + j.customer, html: D.renderPacket(j, packetOpts(j)), from: '[data-open-packet]' };
    } else if (kind === 'file') {
      var d = (j.documents || []).filter(function (x) { return window.FMFiles.key(x) === key; })[0]; if (!d) return;
      ui.viewer = { title: d.title + ' · ' + j.jobCode, from: '[data-open-file="' + key + '"]', stored: d.file, html: d.uploadedBy ? uploadCard(d, '<div class="fmp1-note fmp1-note--info p2-small" role="status">Opening…</div>') : fileCard(d, '<div class="fmp1-note fmp1-note--info p2-small" role="status">Looking for the stored file…</div>') };
      if (d.uploadedBy) loadUpload(d); else loadStored(d);
    }
  }

  /* ---------- stored originals (signed contracts, supplier orders) ----------
     Until the server's file storage is in place (HANDOFF §22, item 4), Open looks for the PDF in a "files" folder next to this page
     (FM_CONFIG.filesBase), under its exact name or a plain version of it, and shows it only if its SHA-256 matches the one recorded
     when it was signed. Nothing is uploaded anywhere; the browser reads the file and checks it. */
  var FILES = (window.FM_CONFIG && window.FM_CONFIG.filesBase) || 'files/';
  function plainName(n) { return String(n).normalize('NFKD').replace(/[^\w.\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-(?=\.pdf$)/gi, ''); }
  function fileCard(d, note) {
    return '<div class="fmp1-card p2-pad pv-filenote"><span class="fmp1-eyebrow">Signed original · ' + esc(d.kind) + '</span><b>' + esc(d.file) + '</b><span class="p2-small fmp1-muted">' + d.pages + ' pages · ' + (d.bytes / 1e6).toFixed(1) + ' MB · ' + esc(d.contains) + '</span>' +
      '<span class="p2-small">SHA-256 <span class="fmp1-code">' + esc(d.sha256) + '</span></span>' + note + '</div>';
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function loadStored(d) {
    var tries = [d.file, plainName(d.file)].filter(function (n, i, a) { return a.indexOf(n) === i; });
    function still() { return ui.viewer && ui.viewer.stored === d.file; }
    function show(html, url) { if (!still()) { if (url) URL.revokeObjectURL(url); return; } ui.viewer.html = html; ui.viewer.pdfUrl = url || null; render(); }
    function missing() {
      show(fileCard(d, '<div class="fmp1-note fmp1-note--info p2-small"><span>The stored file isn\'t here yet. Put it in the <b>' + esc(FILES) + '</b> folder next to this page, named <span class="fmp1-code">' + esc(d.file) + '</span>' +
        (tries[1] ? ' or <span class="fmp1-code">' + esc(tries[1]) + '</span>' : '') + ', and Open shows it after checking it\'s the signed copy. In the live tool it comes from the server\'s file storage.</span></div>'));
    }
    (function next(i) {
      if (i >= tries.length) return missing();
      fetch(FILES + encodeURIComponent(tries[i]), { cache: 'no-store' }).then(function (r) {
        if (!r.ok) return next(i + 1);
        return r.arrayBuffer().then(function (buf) {
          var url = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' }));
          var frame = '<iframe class="pv-pdf" src="' + url + '" title="' + esc(d.title) + '"></iframe><p class="p2-small fmp1-faint" style="margin:6px 0 0">PDF not showing? Use <b>Open in a new tab</b> or <b>Download</b> above.</p>';
          if (!(window.crypto && window.crypto.subtle)) return show('<div class="fmp1-note fmp1-note--alert p2-small"><span>This page isn\'t on https, so the browser can\'t check the file\'s fingerprint. Showing it unchecked.</span></div>' + frame, url);
          return window.crypto.subtle.digest('SHA-256', buf).then(function (h) {
            if (hex(h) === String(d.sha256).toLowerCase()) return show('<div class="fmp1-card p2-pad pv-pdfwrap"><p class="p2-small pv-pdfok">✓ Same file as the signed original (SHA-256 matches). ' + esc(tries[i]) + ' · ' + (buf.byteLength / 1e6).toFixed(1) + ' MB</p>' + frame + '</div>', url);
            URL.revokeObjectURL(url);
            show(fileCard(d, '<div class="fmp1-note fmp1-note--alert p2-small" role="alert"><span><b>This isn\'t the signed copy.</b> A file named ' + esc(tries[i]) + ' is in the files folder, but its fingerprint is ' + esc(hex(h).slice(0, 16)) + '…, not the one recorded at signing. It isn\'t shown. Replace it with the original.</span></div>'));
          });
        });
      }).catch(function () { next(i + 1); });
    })(0);
  }
  function viewerHTML() {
    var v = ui.viewer; if (!v) return '';
    var tools = v.stored ? (v.pdfUrl ? '<a class="fmp1-btn" href="' + v.pdfUrl + '" target="_blank" rel="noopener">Open in a new tab</a><a class="fmp1-btn" href="' + v.pdfUrl + '" download="' + esc(v.stored) + '">Download</a>' : '') : '<button class="fmp1-btn" data-print>Print or save PDF</button>';
    return '<div class="pv-viewer" role="dialog" aria-modal="true" aria-labelledby="pv-viewer-title"><div class="pv-viewer-bar"><b id="pv-viewer-title">' + esc(v.title) + '</b><span class="p2-row">' + tools + (v.printBlocked ? '<button class="fmp1-btn fmp1-btn--primary" data-printdl>Download to print</button>' : '') + '<button class="fmp1-btn' + (v.printBlocked ? '' : ' fmp1-btn--primary') + '" data-close-viewer>Close</button></span>' +
      (v.printBlocked ? '<p class="p2-small" role="status" style="flex-basis:100%;margin:0">' + esc(v.printBlocked) + '</p>' : '') + '</div><div class="pv-viewer-body">' + v.html + '</div></div>';
  }
  /* Print the open document. Some hosts (the claude.ai preview frame) block the print window; then offer the pages as one file
     that opens its own print window, so they can still be printed or saved as PDF. */
  function printViewer() {
    var fired = false; function on() { fired = true; }
    window.addEventListener('beforeprint', on);
    try { window.print(); } catch (e) { /* blocked */ }
    setTimeout(function () {
      window.removeEventListener('beforeprint', on);
      if (!fired && ui.viewer) { ui.viewer.printBlocked = 'This preview can\'t open the print window. Download the pages: the file opens your print window, where you can print or choose Save as PDF.'; render(); }
    }, 800);
  }
  function inlineImages(html) {
    var srcs = {}; html.replace(/src="([^"]+\.png)"/g, function (m, u) { srcs[u] = true; });
    return Promise.all(Object.keys(srcs).map(function (u) {
      return fetch(u).then(function (r) { return r.blob(); }).then(function (b) {
        return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res([u, fr.result]); }; fr.onerror = function () { res([u, u]); }; fr.readAsDataURL(b); });
      }).catch(function () { return [u, u]; });
    })).then(function (pairs) { pairs.forEach(function (p) { html = html.split('src="' + p[0] + '"').join('src="' + p[1] + '"'); }); return html; });
  }
  function downloadViewer() {
    var v = ui.viewer; if (!v) return;
    var name = v.title.replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) + '.html';
    Promise.all([fetch('src/fm-phase1-print.css').then(function (r) { return r.text(); }).catch(function () { return ''; }), inlineImages(v.html)]).then(function (got) {
      var doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + esc(v.title) + '</title>' +
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap">' +
        '<style>' + got[0] + '\nbody{margin:0;background:#E6E0D2}@media screen{.fm-p1-doc{margin:24px auto;box-shadow:0 2px 12px rgba(0,0,0,.18)}}@media print{body{background:#fff}.fm-p1-doc{margin:0;box-shadow:none}}</style></head><body>' +
        got[1].replace(/ style="zoom:[^"]*"/g, '') + '<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},400)});<\/script></body></html>';
      var c = window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(null);
      return c.then(function (dl) {
        if (dl) return dl.save({ filename: name, data: doc }).then(function () { if (ui.viewer) { ui.viewer.printBlocked = 'Saved. Open the file to print or save as PDF.'; render(); } }, function (er) {
          if (ui.viewer) { ui.viewer.printBlocked = er && er.code === 'declined' ? 'Download canceled.' : 'The download didn\'t go through (' + ((er && er.code) || 'error') + ').'; render(); }
        });
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([doc], { type: 'text/html' })); a.download = name; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      });
    });
  }
  function fitViewer() {
    var body = root.querySelector('.pv-viewer-body'); if (!body) return;
    var scale = Math.min(1, (body.clientWidth - 32) / 816);
    [].forEach.call(body.querySelectorAll('.fm-p1-doc'), function (d) { d.style.zoom = scale < 1 ? String(scale) : ''; });
  }

  /* ---------- shared context for the flows (preview/phase2-flows.js) ---------- */
  /* One list of documents for a job: the contract packet first, then the files. The whole row opens it.
     opts: { packet, packetTitle, packetSub, kind, changeOrder, only (a list to show instead of filtering), removable } */
  function docRows(j, opts) {
    opts = opts || {};
    var rows = [];
    if (j.stage !== 'lost' && opts.packet !== false && opts.changeOrder == null) rows.push('<li><button class="p2-docrow" data-open-packet><span class="p2-docicon" aria-hidden="true"></span><span class="p2-doctext"><b>' + (opts.packetTitle || 'Contract packet') + '</b><span class="p2-small fmp1-faint">' + (opts.packetSub || 'Summary, payment schedule, invoices, quote' + (j.elevations && j.elevations.rooms && j.elevations.rooms.length ? ' and elevations' : '')) + '</span></span><span class="p2-docopen">Open</span></button></li>');
    var list = opts.only || (j.documents || []).filter(function (d) { return !d.removed && (!opts.kind || d.kind === opts.kind) && (opts.changeOrder == null || d.changeOrder === opts.changeOrder); });
    var html = rows.join('') + docRowsList(j, list, opts);
    return html ? '<ul class="p2-docs">' + html + '</ul>' : '';
  }
  function docRowsList(j, list, opts) {
    opts = opts || {}; var FF = window.FMFiles, who = me();
    return (list || []).map(function (d) {
      var k = FF.key(d), meta = d.uploadedBy ? (FF.CATEGORIES[d.category] && d.changeOrder == null ? '' : '') + esc(d.file) + ' · ' + FF.size(d.bytes) + ' · uploaded by ' + esc(d.uploadedBy) + (d.uploadedOn ? ' ' + longDate(d.uploadedOn) : '')
        : esc(d.file) + (d.pages ? ' · ' + d.pages + ' page' + (d.pages === 1 ? '' : 's') : '') + (d.bytes ? ' · ' + FF.size(d.bytes) : '');
      var canRm = opts.removable && d.uploadedBy && (who.access === 'full' || who.name === d.uploadedBy);
      var rm = ui.docRm && ui.docRm.id === k ? '<div class="p2-form">' + '<label class="p2-fld"><span>Why remove it (optional)</span><input class="fmp1-input" data-docrmr value="' + esc(ui.docRm.reason || '') + '" data-autofocus></label><button class="fmp1-btn fmp1-btn--primary" data-docrmsave>Remove</button><button class="fmp1-btn fmp1-btn--quiet" data-docrmcancel>Cancel</button><span class="p2-small fmp1-faint" style="flex-basis:100%">It\'s kept and can be restored.</span></div>' : '';
      return '<li class="p2-docli"><div class="p2-docline"><button class="p2-docrow" data-open-file="' + esc(k) + '"><span class="p2-docicon' + (d.image ? ' p2-docicon--img' : '') + '" aria-hidden="true"></span><span class="p2-doctext"><b>' + esc(d.title) + '</b><span class="p2-small fmp1-faint">' + meta + '</span>' +
        (d.note ? '<span class="p2-small">' + esc(d.note) + '</span>' : '') + (d.contains && !d.uploadedBy ? '<span class="p2-small fmp1-faint">' + esc(d.contains) + '</span>' : '') + '</span><span class="p2-docopen">Open</span></button>' +
        (canRm && !rm ? '<button class="fmp1-btn fmp1-btn--quiet" data-docrm="' + esc(k) + '" aria-label="Remove ' + esc(d.title) + '">Remove</button>' : '') + '</div>' +
        (d.flag ? '<div class="fmp1-note fmp1-note--alert p2-small"><span><b>Check:</b> ' + esc(d.flag) + '</span></div>' : '') + rm + '</li>';
    }).join('');
  }
  /* Uploaded files. In the live tool they're on the server (POST/GET /api/projectbuilder/files, HANDOFF §32). This preview keeps
     them in the browser (IndexedDB), so they stay on this computer only. */
  var FILESTORE = (function () {
    var mem = {}, dbp = null, EP = window.FM_CONFIG && window.FM_CONFIG.filesEndpoint;   // live: the server file store (HANDOFF §32, §49); without it, this browser only
    function remotePut(k, blob) { return EP ? fetch(EP + '/' + encodeURIComponent(k), { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob }).then(function (r) { if (!r.ok) throw new Error('The file didn\'t save to the server (' + r.status + ').'); }) : Promise.resolve(); }
    function remoteGet(k) { return EP ? fetch(EP + '/' + encodeURIComponent(k), { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.blob() : null; }).catch(function () { return null; }) : Promise.resolve(null); }
    function db() { if (!dbp) dbp = new Promise(function (res, rej) { try { var r = indexedDB.open('fm_phase2_files', 1); r.onupgradeneeded = function () { r.result.createObjectStore('files'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } }); return dbp; }
    return {
      put: function (k, blob) { mem[k] = blob; var local = db().then(function (d) { return new Promise(function (res) { var t = d.transaction('files', 'readwrite'); t.objectStore('files').put(blob, k); t.oncomplete = function () { res(); }; t.onerror = function () { res(); }; }); }).catch(function () { /* kept in memory */ }); return Promise.all([remotePut(k, blob), local]).then(function () {}); },   // a server failure is reported, never hidden
      get: function (k) { if (mem[k]) return Promise.resolve(mem[k]); return db().then(function (d) { return new Promise(function (res) { var rq = d.transaction('files').objectStore('files').get(k); rq.onsuccess = function () { res(rq.result || null); }; rq.onerror = function () { res(null); }; }); }).catch(function () { return null; }).then(function (b) { return b || remoteGet(k); }); }
    };
  })();
  function upload(el) {
    var file = el.files && el.files[0], r = route(), j = r.area === 'job' ? store.job(r.a) : null; if (!file || !j) return;
    var co = el.dataset.upco ? +el.dataset.upco : null, U = ui.up && ui.up.job === j.jobCode ? ui.up : { job: j.jobCode };
    var input = co != null ? { category: 'other', changeOrder: co } : { category: U.category, title: U.title, note: U.note };
    var all = j.documents || [], seq = all.length + 1;
    while (all.some(function (d) { return d.id === j.jobCode + '-doc' + seq; })) seq++;
    file.arrayBuffer().then(function (buf) {
      var sha = window.crypto && window.crypto.subtle ? window.crypto.subtle.digest('SHA-256', buf).then(hex).catch(function () { return null; }) : Promise.resolve(null);
      return sha.then(function (h) {
        var res = window.FMFiles.check({ name: file.name, size: file.size, type: file.type, sha256: h }, input, { jobCode: j.jobCode, by: me().name, today: TODAY, existing: all, seq: seq });
        el.value = '';
        if (!res.ok) { ui.up = Object.assign({}, U, { job: j.jobCode, co: co, err: res.problems, msg: null }); return render(); }
        return FILESTORE.put(res.doc.id, new Blob([buf], { type: res.doc.type })).then(function () {
          store.update(j.jobCode, function (x) { x.documents = (x.documents || []).concat([res.doc]); return x; },
            (co != null ? 'File attached to change order ' + co : 'Uploaded ' + window.FMFiles.CATEGORIES[res.doc.category].label.toLowerCase()) + ': "' + res.doc.title + '" (' + window.FMFiles.size(res.doc.bytes) + ') by ' + me().name + '.', me().name);
          ui.up = { job: j.jobCode, co: co, category: U.category || '', msg: 'Uploaded "' + res.doc.title + '"' + (co != null ? ' to change order ' + co : '') + '.' + (res.warnings.length ? ' ' + res.warnings.join(' ') : ''), err: null };
          render();
        });
      });
    });
  }
  function uploadCard(d, note) {
    return '<div class="fmp1-card p2-pad pv-filenote"><span class="fmp1-eyebrow">' + esc(d.changeOrder != null ? 'Change order ' + d.changeOrder : (window.FMFiles.CATEGORIES[d.category] || {}).label || 'Document') + '</span><b>' + esc(d.file) + '</b><span class="p2-small fmp1-muted">' + window.FMFiles.size(d.bytes) + ' · uploaded by ' + esc(d.uploadedBy) + (d.uploadedOn ? ' on ' + longDate(d.uploadedOn) : '') + '</span>' +
      (d.note ? '<span class="p2-small">' + esc(d.note) + '</span>' : '') + note + '</div>';
  }
  function loadUpload(d) {
    var k = window.FMFiles.key(d);
    FILESTORE.get(k).then(function (blob) {
      if (!ui.viewer || ui.viewer.stored !== d.file) return;
      if (!blob) { ui.viewer.html = uploadCard(d, '<div class="fmp1-note fmp1-note--info p2-small"><span>This file was uploaded in a different browser, so this preview can\'t show it. In the live tool every file comes from the server.</span></div>'); return render(); }
      if (window.FMFiles.ext(d.file) === 'html') return blob.text().then(function (t) { if (!ui.viewer) return; ui.viewer.html = t; ui.viewer.stored = null; ui.viewer.pdfUrl = null; render(); });   // signed copies made in the tool: document + certificate
      var url = URL.createObjectURL(blob), e = window.FMFiles.ext(d.file);
      ui.viewer.pdfUrl = url;
      ui.viewer.html = d.image && e !== 'heic' && e !== 'heif' ? '<div class="fmp1-card p2-pad pv-pdfwrap"><img class="pv-img" src="' + url + '" alt="' + esc(d.title) + '"></div>'
        : e === 'pdf' ? '<div class="fmp1-card p2-pad pv-pdfwrap"><iframe class="pv-pdf" src="' + url + '" title="' + esc(d.title) + '"></iframe></div>'
        : uploadCard(d, '<p class="p2-small">This kind of file opens in its own app. Use <b>Download</b> above.</p>');
      render();
    });
  }
  function ctx() { return { store: store, ui: ui, me: me, TODAY: TODAY, esc: esc, money: $f, longDate: longDate, render: render, go: go, W: W, B: B, openDoc: openDoc, docRows: docRows, stagePill: stagePill , files: FILESTORE, packetHTML: function (j) { return D.renderPacket(j, packetOpts(j)); } }; }
  window.P2 = { ctx: ctx, render: render };

  /* ---------- events ---------- */
  root.addEventListener('click', function (e) {
    // a table row with a link in it opens like the link (like TJ's): click anywhere on the row, not just the name
    var tr = e.target.closest('.p2-table tbody tr');
    if (tr && !e.target.closest('a, button, input, select, textarea, label, summary') && !(window.getSelection && String(window.getSelection()))) {
      var rl = tr.querySelector('a[href^="#/"]'); if (rl) { location.hash = rl.getAttribute('href'); return; }
    }
    var t = e.target.closest('button, a[data-npstep], a[data-costep], a[data-ctfix], a[data-coreset], a[data-esstep], a[data-cbstep], a[data-prcpt]'); if (!t) return;
    if (window.P2Colors && window.P2Colors.click(ctx(), t)) return;
    if (window.P2Requests && window.P2Requests.click(ctx(), t)) { if (t.tagName === 'A') e.preventDefault(); return; }
    if (window.P2Estimate && window.P2Estimate.click(ctx(), t)) { if (t.tagName === 'A') e.preventDefault(); return; }
    if (window.P2Designs && window.P2Designs.click(ctx(), t)) { if (t.tagName === 'A') e.preventDefault(); return; }
    if (window.P2Contract && window.P2Contract.click(ctx(), t)) { if (t.tagName === 'A') e.preventDefault(); return; }
    if (window.P2Invoicing && window.P2Invoicing.click(ctx(), t)) return;
    if (window.P2Group3 && window.P2Group3.click(ctx(), t)) return;
    if (window.P2PriceBook && window.P2PriceBook.click(ctx(), t)) return;
    if (window.P2Emails && window.P2Emails.click(ctx(), t)) return;
    if (window.P2Mail && window.P2Mail.click(ctx(), t)) return;
    if (window.P2Ship && window.P2Ship.click(ctx(), t)) return;
    if (t.hasAttribute('data-finsave')) { var fv = (root.querySelector('[data-finemail]') || {}).value || '', fn = ((root.querySelector('[data-finname]') || {}).value || '').trim(); var fr = store.saveSetting('financeEmail', fv.trim(), me()); if (fr.ok) fr = store.saveSetting('financeName', fn, me()); ui.finMsg = fr.ok ? 'Saved. Finance packages go to ' + (fn ? fn + ' (' + fv.trim() + ')' : fv.trim()) + '.' : fr.error; return render(); }
    if (window.P2Sign && window.P2Sign.click(ctx(), t)) { if (t.tagName === 'A') e.preventDefault(); return; }
    if (t.tagName === 'A') e.preventDefault();   // the step tabs of New Project and change orders are links: switch steps, don't navigate
    var r = route(), j = r.area === 'job' ? store.job(r.a) : null;
    if (t.hasAttribute('data-reset')) { if (LIVE) return; store.reset(); ui.pay = ui.act = ui.viewer = ui.el = null; return render(); }
    if (t.dataset.filter) { ui.filter = t.dataset.filter; return render(); }
    if (t.dataset.period) { ui.period = t.dataset.period; return render(); }
    if (t.dataset.houses) { ui.open[t.dataset.houses] = !ui.open[t.dataset.houses]; return render(); }
    if (t.dataset.openInv && j) { openDoc('inv', t.dataset.openInv, j); return render(); }
    if (t.hasAttribute('data-open-packet') && j) { openDoc('packet', null, j); return render(); }
    if (t.dataset.openFile && j) { openDoc('file', t.dataset.openFile, j); return render(); }
    if (t.hasAttribute('data-close-viewer')) { var back = ui.viewer && ui.viewer.from; if (ui.viewer && ui.viewer.pdfUrl) URL.revokeObjectURL(ui.viewer.pdfUrl); ui.viewer = null; render(); var bk = back && root.querySelector(back); if (bk) bk.focus(); return; }
    if (t.hasAttribute('data-print')) { printViewer(); return; }
    if (t.hasAttribute('data-printdl')) { downloadViewer(); return; }
    if (t.dataset.gopay) { ui.pendingPay = { inv: t.dataset.inv }; ui.paidNote = null; return go('#/job/' + encodeURIComponent(t.dataset.gopay) + '/invoices'); }
    if (t.dataset.pay) { ui.pay = { inv: t.dataset.pay }; ui.paidNote = null; return render(); }
    if (t.dataset.chkadd) { ui.chk = { key: t.dataset.chkadd, value: '' }; return render(); }
    if (t.hasAttribute('data-chkcancel')) { ui.chk = null; return render(); }
    if (t.dataset.chksave && j && ui.chk) {
      var ck = t.dataset.chksave.split(':'), cr = store.setPaymentReference(j.jobCode, ck[0], +ck[1], ui.chk.value, me().name);
      if (!cr.ok) { ui.chk.error = cr.error; return render(); }
      ui.chk = null; ui.paidNote = 'Saved. It shows on the invoice, in Payments and in Reconcile.'; return render();
    }
    if (t.hasAttribute('data-paycancel')) { ui.pay = null; return render(); }
    if (t.hasAttribute('data-paysave') && j) {
      var v = {}; [].forEach.call(root.querySelectorAll('[data-payf]'), function (el) { v[el.dataset.payf] = el.value; });
      var amt = Math.round(parseFloat(String(v.amount).replace(/[$,]/g, '')) * 100);
      var res = store.recordPayment(j.jobCode, ui.pay.inv, { amountCents: isNaN(amt) ? 0 : amt, date: v.date, method: v.method, reference: v.reference }, me().name, new Date().toISOString());
      if (!res.ok) { ui.pay.errors = res.errors; ui.pay.values = v; return render(); }
      var paidInv = j.invoices.filter(function (i) { return i.id === ui.pay.inv; })[0];
      ui.paidNote = (paidInv && paidInv.amountCents < 0 ? 'Refund of ' : 'Payment of ') + $f(amt) + ' recorded on ' + (paidInv ? paidInv.label : 'the invoice') + '. It now shows in Payments, the job balance and Company books. ' + (v.method === 'card' || v.method === 'ach' ? 'Use Email receipt on the payment below to send the receipt. Someone else with full access verifies the payment.' : 'Once someone else with full access verifies it, Email receipt appears on the payment so you can send the receipt.');   // 2.20.0 (item 22): says what actually happens
      ui.pay = null; return render();
    }
    if (j && (t.hasAttribute('data-schedopen') || t.hasAttribute('data-deliveryopen') || ui.sched) && schedClick(t, j)) return;
    if (t.hasAttribute('data-tv') && j) { ui.tv = { job: j.jobCode }; return render(); }
    if (t.hasAttribute('data-tvcancel')) { ui.tv = null; return render(); }
    if (t.hasAttribute('data-tvsave') && j) {
      var tv = store.markTestVoid(j.jobCode, (root.querySelector('[data-tvreason]') || {}).value, me(), TODAY + new Date().toISOString().slice(10));
      if (!tv.ok) { ui.tv.error = tv.error; return render(); }
      ui.tv = null; return render();
    }
    if (t.hasAttribute('data-tvrestore') && j) { store.restore(j.jobCode, me()); return render(); }
    if (t.dataset.act && j) { ui.act = { job: j.jobCode, id: t.dataset.act, override: t.hasAttribute('data-actoverride') }; return render(); }
    if (t.hasAttribute('data-actcancel')) { ui.act = null; return render(); }
    if (t.hasAttribute('data-actsave') && j) {
      var input = {}; [].forEach.call(root.querySelectorAll('[data-actfield]'), function (el) { input[el.dataset.actfield] = el.value; });
      if (ui.act.override) { input.override = true; input.access = me().access; }
      var a = FM.applyAction(j, ui.act.id, input, me().name);
      if (!a.ok) { ui.act.error = a.error; return render(); }
      var def = FM.availableActions(j).filter(function (x) { return x.id === ui.act.id; })[0];
      var wcEl = root.querySelector('[data-actwc]'), wcNo = wcEl ? wcEl.value.trim() : '', nj = a.job, wlog = '';
      if (wcNo && window.FMShipping) { var wo = window.FMShipping.addOrder(nj, { number: wcNo, lines: [], placedOn: input.date }, { by: me().name, today: TODAY }); if (!wo.ok) { ui.act.error = wo.error; return render(); } nj = wo.job; wlog = ' ' + wo.log; }
      var ovLog = a.job.history && a.job.history[a.job.history.length - 1].override;
      store.update(j.jobCode, function () { return nj; }, def.label + (input.date ? ' (' + input.date + ')' : '') + (ovLog ? ' before the payment was verified, by ' + me().name + ' (owner override). Reason: ' + ovLog.reason : input.reason ? ': ' + input.reason : '').replace(/[.\s]+$/, '') + '.' + wlog, me().name);
      ui.act = null; return render();
    }
    if (t.dataset.docrm) { ui.docRm = { id: t.dataset.docrm, reason: '' }; return render(); }
    if (t.hasAttribute('data-docrmcancel')) { ui.docRm = null; return render(); }
    if (t.hasAttribute('data-docrmsave') && j && ui.docRm) {
      var rd = (j.documents || []).filter(function (x) { return window.FMFiles.key(x) === ui.docRm.id; })[0], rr = rd && window.FMFiles.remove(rd, me().name, TODAY, ui.docRm.reason);
      if (rr && rr.ok) store.update(j.jobCode, function (x) { x.documents = x.documents.map(function (y) { return window.FMFiles.key(y) === ui.docRm.id ? rr.doc : y; }); return x; }, rr.log + ' (' + me().name + ')', me().name);
      ui.docRm = null; return render();
    }
    if (t.dataset.docrestore && j) {
      var sd = (j.documents || []).filter(function (x) { return window.FMFiles.key(x) === t.dataset.docrestore; })[0], sr = window.FMFiles.restore(sd, me().name);
      store.update(j.jobCode, function (x) { x.documents = x.documents.map(function (y) { return window.FMFiles.key(y) === t.dataset.docrestore ? sr.doc : y; }); return x; }, sr.log, me().name);
      return render();
    }
    if (t.dataset.useradd != null || t.dataset.userrm) return usersClick(t);
    if (window.P2Reports && window.P2Reports.click(ctx(), t)) return;
    if (window.P2Company && window.P2Company.click(ctx(), t)) return;
    if (window.P2Customers && window.P2Customers.click(ctx(), t, j)) return;
    if (window.P2Measure && window.P2Measure.click(ctx(), t, e)) return;
    if (window.P2Measure && j && window.P2Measure.jobClick(ctx(), t, j)) return;
    if (window.P2Elev && window.P2Elev.click(ctx(), t, e)) return;
    if (window.P2Flows && window.P2Flows.click && window.P2Flows.click(ctx(), t, e) !== false) return;
  });
  root.addEventListener('input', function (e) {
    if (window.P2PriceBook && window.P2PriceBook.input(ctx(), e)) return;
    if (window.P2Emails && window.P2Emails.input(ctx(), e)) return;
    if (window.P2Colors && window.P2Colors.input(ctx(), e)) return;
    if (window.P2Mail && window.P2Mail.input(ctx(), e)) return;
    if (window.P2Ship && window.P2Ship.input(ctx(), e)) return;
    if ((e.target.dataset.schedf || e.target.dataset.schedq) && schedInput(e.target)) return;
    if (e.target.dataset.upf) { var ur = route(); ui.up = ui.up && ui.up.job === ur.a ? ui.up : { job: ur.a }; ui.up[e.target.dataset.upf] = e.target.value; ui.up.msg = ui.up.err = null; return; }
    if (e.target.hasAttribute('data-docrmr') && ui.docRm) { ui.docRm.reason = e.target.value; return; }
    if (e.target.hasAttribute('data-q')) { ui.q = e.target.value; var pos = e.target.selectionStart; render(); var s = root.querySelector('[data-q]'); s.focus(); s.setSelectionRange(pos, pos); }
    if (window.P2Customers && window.P2Customers.input(ctx(), e)) return;
    if (window.P2Elev && window.P2Elev.input(ctx(), e)) return;
    if (window.P2Search && window.P2Search.input(ctx(), e)) return;
    if (window.P2Requests && window.P2Requests.input(ctx(), e)) return;
    if (window.P2Estimate && window.P2Estimate.input(ctx(), e)) return;
    if (window.P2Designs && window.P2Designs.input(ctx(), e)) return;
    if (window.P2Group3 && window.P2Group3.input(ctx(), e)) return;
    if (e.target.hasAttribute('data-chkref') && ui.chk) { ui.chk.value = e.target.value; return; }
    if (window.P2Sign && window.P2Sign.input(ctx(), e)) return;
    if (window.P2Flows && window.P2Flows.input) window.P2Flows.input(ctx(), e);
  });
  root.addEventListener('change', function (e) {
    if (e.target.dataset && e.target.dataset.payf === 'method') { var rl = root.querySelector('[data-payreflabel]'); if (rl) rl.textContent = refLabel(e.target.value); return; }   // 2.20.0 (item 22)
    if (window.P2PriceBook && window.P2PriceBook.change(ctx(), e)) return;
    if (window.P2Emails && window.P2Emails.change(ctx(), e)) return;
    if (window.P2Mail && window.P2Mail.change(ctx(), e)) return;
    if (window.P2Ship && window.P2Ship.change(ctx(), e)) return;
    if (e.target.dataset.schedf || e.target.dataset.schedq) { schedInput(e.target); if (e.target.dataset.schedf) render(); return; }   // re-total once a box is left
    if (e.target.hasAttribute('data-upload')) { upload(e.target); return; }
    if (e.target.dataset.upf === 'category') { render(); return; }   // show that kind's hint
    if (e.target.hasAttribute('data-actor')) { ui.actor = e.target.value; try { window.localStorage.setItem('fm_phase2_actor', ui.actor); } catch (x) { /* ignore */ } return render(); }
    if (e.target.dataset.userf) return usersChange(e.target);
    if (window.P2Reports && window.P2Reports.change(ctx(), e)) return;
    if (window.P2Company && window.P2Company.change(ctx(), e)) return;
    if (window.P2Customers && window.P2Customers.change(ctx(), e)) return;
    if (window.P2Measure && window.P2Measure.change(ctx(), e)) return;
    if (window.P2Elev && window.P2Elev.change(ctx(), e)) return;
    if (window.P2Requests && window.P2Requests.change(ctx(), e)) return;
    if (e.target.hasAttribute('data-jobsales')) { var jr = route(), jv = e.target.value || null; store.update(jr.a, function (x) { x.salesperson = jv; return x; }, 'Salesperson set to ' + (jv || 'none') + ' by ' + me().name + '.', me().name); return render(); }
    if (window.P2Group3 && window.P2Group3.change(ctx(), e)) return;
    if (window.P2Estimate && window.P2Estimate.change(ctx(), e)) return;
    if (window.P2Contract && window.P2Contract.change(ctx(), e)) return;
    if (window.P2Designs && window.P2Designs.input(ctx(), e)) return;
    if (window.P2Sign && window.P2Sign.change(ctx(), e)) return;
    if (window.P2Flows && window.P2Flows.change) window.P2Flows.change(ctx(), e);
  });
  /* Tabbing or clicking into a number box selects what's there, so typing replaces it (markup, hours, percentages…).
     Only for the person's own Tab or click: a box refocused after a redraw keeps the cursor where it was. */
  var lastNav = 0;
  root.addEventListener('keydown', function (e) { if (e.key === 'Tab') lastNav = Date.now(); }, true);
  root.addEventListener('pointerdown', function (e) { if (e.target.matches && e.target.matches('input')) lastNav = Date.now(); }, true);
  root.addEventListener('focusin', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('input[inputmode="decimal"], input[inputmode="numeric"], input[type="number"]') || Date.now() - lastNav > 400) return;
    setTimeout(function () { try { if (document.activeElement === el) el.select(); } catch (x) { /* not selectable */ } }, 0);
  });
  root.addEventListener('mouseup', function (e) { if (e.target.matches && e.target.matches('input[inputmode="decimal"], input[inputmode="numeric"]') && Date.now() - lastNav < 400) e.preventDefault(); });   // keep the selection the click just made
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ui.viewer) { var c = root.querySelector('[data-close-viewer]'); if (c) c.click(); } });
  var lastArea = route().area;
  window.addEventListener('hashchange', function () { var area = route().area; ui.flash = null; if (lastArea === 'new' && area !== 'new' && window.P2NewProject && window.P2NewProject.leave) window.P2NewProject.leave(ctx()); lastArea = area; ui.pay = ui.pendingPay || null; ui.pendingPay = null; ui.act = null; ui.paidNote = null; ui.ivNote = null; ui.viewer = null; ui.esErr = null; ui.docRm = null; if (ui.up) { ui.up.msg = ui.up.err = null; } window.scrollTo(0, 0); render(); });
  window.addEventListener('resize', fitViewer);
  FMTheme.init(root); FMTheme.bind(root, root);
  if (window.P2Elev) window.P2Elev.bind(root, ctx);
  render();
})();
