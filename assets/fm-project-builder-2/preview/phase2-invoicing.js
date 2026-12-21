/*
 * Phase 2 preview · sending invoices to the customer and the package to finance (window.P2Invoicing). Uses FMInvoicing.
 *   On the Invoices tab of a signed job: each invoice's number and whether it's Ready to send / Sent / Paid; Send to customer
 *   (1 Save the PDF, 2 Open the email, 3 Mark as sent); Send to finance the same way. With the server's email connected
 *   (FM_CONFIG.email), each is one button. HANDOFF §39.
 * 2.17 (like TJ's payments): Invoices & payments (#/invoices) is the team's desk and the trace of every invoice; on a job,
 *   each payment shows Verify (full access, someone other than who recorded it) and Email receipt.
 */
(function () {
  'use strict';
  var IV = window.FMInvoicing;
  var LIVE_EMAIL = !!(window.FM_CONFIG && window.FM_CONFIG.email);

  function financeTo(c) { return (c.store.settings && c.store.settings().financeEmail) || IV.SETTINGS.financeEmail; }
  function financeName(c) { var s = c.store.settings ? c.store.settings() : {}; return s.financeName != null ? s.financeName : (s.financeEmail && s.financeEmail !== IV.SETTINGS.financeEmail ? '' : IV.SETTINGS.financeName); }
  function financeLabel(c) { var n = financeName(c); return n ? n + ' (' + financeTo(c) + ')' : financeTo(c); }

  /* the panel above the invoice table */
  function panel(c, j) {
    if (j.stage === 'quote' || j.stage === 'lost') return '';
    var esc = c.esc, u = c.ui.iv && c.ui.iv.job === j.jobCode ? c.ui.iv : null;
    if (!IV.issued(j)) return '<div class="fmp1-note fmp1-note--info iv-panel"><span><b>The invoices haven\'t been issued.</b> Issue them to give each one its number (' + esc(j.jobCode) + '-1, -2 …) and its share of the sales tax. Then they can go to the customer and to finance.</span><button class="fmp1-btn fmp1-btn--primary" data-ivissue>Issue the invoices</button></div>';
    var ready = IV.readyList(j, c.TODAY), out = '';
    if (ready.length) {
      var sending = u && u.mode === 'customer', m = window.P2Emails ? (function () { var b = window.P2Emails.build(c, j, 'invoice', { invoices: ready }); return { to: b.to, subject: b.subject, body: b.body, mailto: window.FMEmails.mailto(b.to, b) }; })() : IV.customerEmail(j, ready, c.me().name + ', Fremont Makers');
      out += '<div class="iv-card"><div class="p2-between"><b>' + ready.length + ' invoice' + (ready.length > 1 ? 's' : '') + ' ready to send to the customer</b>' +
        (sending ? '' : (LIVE_EMAIL ? '<button class="fmp1-btn fmp1-btn--primary" data-ivemail>Email ' + (ready.length > 1 ? 'them' : 'it') + ' now</button>' : '<button class="fmp1-btn fmp1-btn--primary" data-ivsend="customer">Send to customer</button>')) + '</div>' +
        '<span class="p2-small">' + ready.map(function (i) { return esc(i.number + ' · ' + i.label) + ' ' + c.money(i.amountCents); }).join(' · ') + (j.contacts && j.contacts.buyerEmail ? ' → ' + esc(j.contacts.buyerEmail) : ' · <b style="color:var(--fmp1-alert-ink)">no customer email on file</b>') + '</span>' +
        (sending ? '<ol class="iv-steps"><li><b>Save the PDF.</b> <button class="fmp1-btn" data-ivpdf="customer">Open the invoice' + (ready.length > 1 ? 's' : '') + '</button> <span class="p2-small fmp1-faint">then Print or save PDF</span></li>' +
          '<li><b>Open the email.</b> <a class="fmp1-btn" href="' + esc(m.mailto) + '" target="_blank" rel="noopener">Open it in your mail app</a> <span class="p2-small fmp1-faint">amounts, due dates and how to pay are filled in; attach the PDF</span></li>' +
          '<li><b>Mark as sent.</b> <button class="fmp1-btn fmp1-btn--primary" data-ivmark="customer">Mark as sent</button> <button class="fmp1-btn fmp1-btn--quiet" data-ivcancel>Cancel</button></li></ol>' : '') + '</div>';
    }
    var signedDoc = (j.documents || []).filter(function (d) { return d.kind === 'contract' && (d.signRequest || d.source); })[0];
    if (j.financeSent) out += '<div class="iv-card iv-done"><b>✓ Sent to finance</b><span class="p2-small">' + esc((j.financeSent.name ? j.financeSent.name + ' · ' : '') + j.financeSent.to) + ' · ' + esc(j.financeSent.by) + ' · ' + c.longDate(String(j.financeSent.at || '').slice(0, 10)) + '</span></div>';
    else {
      var fin = u && u.mode === 'finance', fm = IV.financeEmail(j, { to: financeTo(c), name: financeName(c), from: c.me().name + ', Fremont Makers', signedBy: j.esign && j.esign.request ? j.esign.request.signers.map(function (s) { return s.name; }).join(' and ') : null });
      out += '<div class="iv-card"><div class="p2-between"><b>Package to finance</b>' + (fin ? '' : LIVE_EMAIL ? '<button class="fmp1-btn" data-ivfinemail>Send to finance now</button>' : '<button class="fmp1-btn" data-ivsend="finance">Send to finance</button>') + '</div>' +
        '<span class="p2-small">The signed agreement' + (signedDoc ? ' with its certificate' : '') + ' and every invoice, to ' + esc(financeLabel(c)) + ' (change it on the Users page).</span>' +
        (fin ? '<ol class="iv-steps"><li><b>Save the package.</b> <button class="fmp1-btn" data-ivpdf="finance">Open the package</button> <span class="p2-small fmp1-faint">then Print or save PDF</span></li>' +
          '<li><b>Open the email.</b> <a class="fmp1-btn" href="' + esc(fm.mailto) + '" target="_blank" rel="noopener">Open it in your mail app</a> <span class="p2-small fmp1-faint">attach the PDF</span></li>' +
          '<li><b>Mark as sent.</b> <button class="fmp1-btn fmp1-btn--primary" data-ivmark="finance">Mark as sent</button> <button class="fmp1-btn fmp1-btn--quiet" data-ivcancel>Cancel</button></li></ol>' : '') + '</div>';
    }
    return '<div class="iv-panel-wrap">' + out + (u && u.error ? '<div class="fmp1-note fmp1-note--alert p2-small" role="alert"><span>' + esc(u.error) + '</span></div>' : '') + '</div>';
  }
  /* under each invoice's name in the table */
  function rowTag(c, j, inv) {
    if (!inv.number) return '';
    var st = IV.stateOf(j, inv, c.TODAY), tone = (st.key === 'paid' && !st.verifying) || st.key === 'sent' ? 'fmp1-pill--good' : st.key === 'ready' ? 'fmp1-pill--alert' : '';
    return '<br><span class="p2-small fmp1-code">' + c.esc(inv.number) + '</span> <span class="fmp1-pill ' + tone + ' iv-pill">' + c.esc(st.label) + '</span>' +
      (inv.taxCents != null ? '<br><span class="p2-small fmp1-faint">' + c.money(inv.preTaxCents) + ' + ' + c.money(inv.taxCents) + ' tax</span>' : '');
  }

  function docsFor(c, j, mode) {
    var D = window.FMDocs, live = j.invoices.filter(function (i) { return i.status !== 'void'; });
    var invs = mode === 'customer' ? IV.readyList(j, c.TODAY) : live.filter(function (i) { return i.number; });
    var html = invs.map(function (inv) { return D.renderInvoiceDoc(j, inv, { today: c.TODAY, index: live.indexOf(inv), count: live.length }); }).join('');
    if (mode === 'finance') {
      var sd = (j.documents || []).filter(function (d) { return d.kind === 'contract' && d.signRequest; })[0];
      return (sd ? c.files.get(window.FMFiles.key(sd)).then(function (b) { return b ? b.text() : ''; }) : Promise.resolve(c.packetHTML(j))).then(function (agreement) { return agreement + html; });
    }
    return Promise.resolve(html);
  }

  /* ---------- 2.17 · payments verified, receipts, the desk and the trace ---------- */
  var METHOD = { check: 'Check', ach: 'ACH', card: 'Card', cash: 'Cash' };
  function findJob(c, code) { return c.store.job(code); }
  /* The email exactly as the team previewed it: subject, plain text, and HTML whose logo is a full web address, so it shows in the
     inbox (2.17.1, HANDOFF §49). The server sends these as they are instead of building its own copy. */
  function sentEmail(c, j) {
    if (!window.P2Emails) return null;
    var b = window.P2Emails.build(c, j, 'invoice', { invoices: IV.readyList(j, c.TODAY) });
    return { to: b.to, subject: b.subject, text: b.body, html: b.html };
  }
  function receiptMail(c, j, p) {
    if (!window.P2Emails || !window.FMEmails) return null;
    var b = window.P2Emails.build(c, j, 'payment-receipt', { payment: { amountCents: p.amountCents, date: p.date } });
    return { to: b.to, href: window.FMEmails.mailto(b.to, b) };
  }
  /* beside each payment on a job's Invoices tab */
  function payTag(c, j, inv, p, idx) {
    var esc = c.esc, key = esc(j.jobCode + '|' + inv.id + '|' + idx), me = c.me(), out = '';
    if (!p.by) return '';
    out += ' <span class="iv-paymeta">· ' + esc(METHOD[p.method] || p.method) + ', recorded by ' + esc(p.by) + '</span>';
    if (p.verified) out += ' <span class="fmp1-pill fmp1-pill--good iv-pill">Verified · ' + esc(p.verified.by) + '</span>';
    else if (me.access === 'full' && me.name !== p.by) out += ' <button class="p2-linkbtn" data-pvfy="' + key + '">Verify</button>';
    else out += ' <span class="fmp1-pill iv-pill" title="Someone with full access, other than ' + esc(p.by) + ', verifies it">Waiting for verification</span>';   /* 2.19.1 (FIX-PLAN item 5): the same words as the invoice */
    if (p.amountCents > 0) {
      if (p.receipt) out += ' <span class="p2-small fmp1-faint">Receipt sent</span>';
      else if (IV.needsReceipt(p)) { var m = receiptMail(c, j, p); out += m ? ' <a class="p2-linkbtn" href="' + esc(m.href) + '" data-prcpt="' + key + '">Email receipt</a>' : ''; }
      else if (IV.receiptWaits(p)) out += ' <span class="p2-small fmp1-faint">Receipt after it\'s verified</span>';
    }
    return out;
  }
  function counts(c) { var d = IV.desk(c.store.jobs(), c.TODAY); return d.count; }

  var TRACE_FILTER = { open: 'Open', overdue: 'Overdue', paid: 'Paid', all: 'All' };
  function page(c) {
    var esc = c.esc, d = IV.desk(c.store.jobs(), c.TODAY), me = c.me(), f = c.ui.ivFilter || 'open';
    var jobLink = function (x) { return '<b>' + esc(x.customer) + '</b> <span class="p2-small fmp1-faint">' + esc(x.jobCode) + '</span>'; };
    var open = function (x, label, primary) { return '<a class="fmp1-btn' + (primary ? ' fmp1-btn--primary' : '') + '" href="#/job/' + encodeURIComponent(x.jobCode) + '/invoices">' + label + '</a>'; };
    var li = function (left, sub, btn) { return '<li><span>' + left + '<br><span class="p2-small">' + sub + '</span></span>' + btn + '</li>'; };
    var payLine = function (x) { return c.money(x.amountCents) + ' · ' + esc(METHOD[x.method] || x.method) + (x.reference ? ' ' + esc(x.reference) : '') + ' · ' + esc(x.number) + ' · ' + esc(c.longDate(x.date)) + ' · by ' + esc(x.by); };
    var key = function (x) { return esc(x.jobCode + '|' + x.invId + '|' + x.idx); };
    var card = function (title, n, items, empty, note) { return '<div class="fmp1-card p2-pad iv-desk-card"><span class="fmp1-eyebrow">' + title + ' · ' + n + '</span>' + (note ? '<p class="p2-small fmp1-faint iv-desk-note">' + note + '</p>' : '') + (items ? '<ul class="p2-list">' + items + '</ul>' : '<p class="p2-small fmp1-muted">' + empty + '</p>') + '</div>'; };
    var toCustomer = d.issue.map(function (x) { return li(jobLink(x), 'Not issued yet. Issue them to number them and split the sales tax.', open(x, 'Issue')); }).join('') +
      d.send.map(function (x) { return li(jobLink(x), esc(x.numbers.join(', ')) + ' ready to send', open(x, 'Send', true)); }).join('');
    var toFinance = d.finance.map(function (x) { return li(jobLink(x), 'Executed agreement and every invoice, to ' + esc(window.P2Invoicing.financeName(c) || window.P2Invoicing.financeTo(c)), open(x, 'Send', true)); }).join('');
    var verify = d.verify.map(function (x) { return li(jobLink(x), payLine(x), me.access === 'full' && me.name !== x.by ? '<button class="fmp1-btn fmp1-btn--primary" data-pvfy="' + key(x) + '">Verify</button>' : '<span class="p2-small fmp1-faint">' + (me.name === x.by ? 'Someone else verifies' : 'Full access verifies') + '</span>'); }).join('');
    var receipts = d.receipt.map(function (x) { var j = findJob(c, x.jobCode), inv = j && j.invoices.filter(function (i) { return i.id === x.invId; })[0], m = inv && receiptMail(c, j, inv.payments[x.idx]); return li(jobLink(x), payLine(x), m ? '<a class="fmp1-btn fmp1-btn--primary" href="' + esc(m.href) + '" data-prcpt="' + key(x) + '">Email receipt</a>' : open(x, 'Open')); }).join('');
    var overdue = d.overdue.map(function (x) { return li(jobLink(x), esc(x.number) + ' · ' + c.money(x.amountCents - x.paidCents) + ' open · due ' + esc(c.longDate(x.dueDate)), open(x, 'Open')); }).join('');

    var rows = IV.trace(c.store.jobs(), c.TODAY).filter(function (r) { return f === 'all' || (f === 'paid' ? r.paid : f === 'overdue' ? r.state.key === 'overdue' : !r.paid); });
    var step = function (on, label, date, warn) { return '<li class="iv-step' + (on ? ' is-on' : '') + (warn ? ' is-warn' : '') + '"><span class="iv-dot" aria-hidden="true"></span><span class="iv-step-k">' + label + '</span><span class="iv-step-d">' + (on ? esc(date ? c.longDate(date) : 'Yes') : warn ? 'Overdue' : '—') + '</span></li>'; };
    var table = rows.length ? '<div class="p2-scroll"><table class="fmp1-table p2-table iv-trace"><thead><tr><th>Invoice</th><th class="r">Amount</th><th class="r">Open</th><th>Where it stands</th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td><a href="#/job/' + encodeURIComponent(r.jobCode) + '/invoices"><b>' + esc(r.number || r.label) + '</b></a><br><span class="p2-small">' + esc(r.customer) + (r.project ? ' · ' + esc(r.project) : '') + '</span><br><span class="p2-small fmp1-faint">' + (r.dueDate ? 'Due ' + esc(c.longDate(r.dueDate)) : '') + '</span></td>' +
        '<td class="r">' + c.money(r.amountCents) + '</td><td class="r">' + (r.paid ? '<span class="fmp1-faint">—</span>' : c.money(r.amountCents - r.paidCents)) + '</td>' +
        '<td><ol class="iv-track" aria-label="Where ' + esc(r.number || r.label) + ' is">' + step(r.issued, 'Issued', null) + step(!!r.sentAt, 'To customer', r.sentAt, r.state.key === 'overdue') + step(!!r.financeAt, 'To finance', r.financeAt) + step(r.paid, 'Paid', r.paidAt) +
        step(r.paid && !r.toVerify, 'Verified', null) + '</ol>' + (r.toVerify ? '<span class="p2-small iv-flag">' + (r.paid ? 'Paid, waiting for verification (' + r.toVerify + ' payment' + (r.toVerify > 1 ? 's' : '') + ')' : r.toVerify + ' payment' + (r.toVerify > 1 ? 's' : '') + ' waiting for verification') + '</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="p2-small fmp1-muted">No invoices here.</p>';

    return '<div class="p2-head"><h1 class="fmp1-h p2-h1">Invoices &amp; payments</h1><p class="p2-sub">What needs doing on every signed job, and where each invoice is, from issued to paid. Payments are verified by someone with full access other than the person who recorded them; a card or ACH receipt is ready to email as soon as the payment is recorded, a check or cash receipt once it\'s verified. <b>Email receipt</b> opens your mail app with it filled in.</p></div>' +
      (c.ui.ivNote ? '<div class="fmp1-note fmp1-note--info p2-small" role="status"><span>' + esc(c.ui.ivNote) + '</span></div>' : '') +
      '<div class="sh-cols">' + card('To customers', d.issue.length + d.send.length, toCustomer, 'Every invoice that\'s due has gone out.') + card('To finance', d.finance.length, toFinance, 'Every executed package has gone to finance.') +
        card('Payments to verify', d.verify.length, verify, 'Nothing waiting to verify.') + card('Receipts to send', d.receipt.length, receipts, 'Every receipt has gone out.') +
        (d.overdue.length ? card('Overdue', d.overdue.length, overdue, '') : '') + '</div>' +
      '<div class="fmp1-card p2-pad iv-trace-card"><div class="p2-between"><span class="fmp1-eyebrow" title="Each invoice from issued to paid">Every invoice, issued to paid</span><div class="p2-chips" role="group" aria-label="Show">' + Object.keys(TRACE_FILTER).map(function (k) { return '<button class="fmp1-btn" data-ivfilter="' + k + '" aria-pressed="' + (f === k) + '">' + TRACE_FILTER[k] + '</button>'; }).join('') + '</div></div>' + table + '</div>';
  }

  /* Verify and receipt work from the job's Invoices tab and from Invoices & payments. */
  function payClick(c, t) {
    var d = t.dataset;
    if (d.ivfilter) { c.ui.ivFilter = d.ivfilter; c.render(); return true; }
    var raw = d.pvfy || d.prcpt; if (!raw) return false;
    var k = raw.split('|'), j = findJob(c, k[0]), idx = +k[2]; if (!j) return true;
    var inv = j.invoices.filter(function (i) { return i.id === k[1]; })[0], p = inv && (inv.payments || [])[idx]; if (!p) return true;
    var me = c.me(), now = new Date().toISOString(), r = d.pvfy ? IV.verifyPayment(p, me, now) : IV.markReceipt(p, 'mail', me.name, now, j.contacts && j.contacts.buyerEmail);
    if (!r.ok) { c.ui.ivNote = r.error; c.render(); return true; }
    c.store.update(j.jobCode, function (x) { x.invoices = x.invoices.map(function (v) { if (v.id !== inv.id) return v; v.payments = v.payments.map(function (q, qi) { return qi === idx ? r.payment : q; }); return v; }); return x; }, r.log, me.name);
    var msg = d.pvfy ? 'Verified. ' + (IV.needsReceipt(r.payment) ? 'The receipt is ready to send.' : '') : 'Receipt marked sent; your mail app has the email ready.';
    c.ui.ivNote = msg; c.ui.paidNote = msg;
    setTimeout(c.render, 0);   // let the mailto open first
    return true;
  }

  function click(c, t) {
    if (payClick(c, t)) return true;
    var h = location.hash.replace(/^#\/?/, '').split('/'); if (h[0] !== 'job' || h[2] !== 'invoices') return false;
    var j = c.store.job(decodeURIComponent(h[1] || '')); if (!j) return false;
    var d = t.dataset, who = c.me().name;
    if (t.hasAttribute('data-ivissue')) {
      var r = IV.issue(j, new Date().toISOString());
      if (!r.ok) { c.ui.iv = { job: j.jobCode, error: r.error }; c.render(); return true; }
      c.store.update(j.jobCode, function (x) { x.invoices = r.invoices; return x; }, r.log + ' Issued by ' + who + '.', who); c.ui.iv = null; c.render(); return true;
    }
    if (d.ivsend) { c.ui.iv = { job: j.jobCode, mode: d.ivsend }; c.render(); return true; }
    if (t.hasAttribute('data-ivcancel')) { c.ui.iv = null; c.render(); return true; }
    if (d.ivpdf) { docsFor(c, j, d.ivpdf).then(function (html) { c.ui.viewer = { title: (d.ivpdf === 'finance' ? 'Package to finance' : 'Invoices') + ' · ' + j.jobCode + ' · ' + j.customer, html: html, from: '[data-ivpdf="' + d.ivpdf + '"]' }; c.render(); }); return true; }
    if (d.ivmark === 'customer') {
      var ready = IV.readyList(j, c.TODAY), to = j.contacts && j.contacts.buyerEmail, logs = [];
      c.store.update(j.jobCode, function (x) { x.invoices = x.invoices.map(function (inv) { if (!ready.some(function (q) { return q.id === inv.id; })) return inv; var m = IV.markSent(inv, 'mail', who, new Date().toISOString(), to); if (m.ok) logs.push(m.log); return m.ok ? m.invoice : inv; }); return x; }, null, who);
      if (logs.length) c.store.update(j.jobCode, function (x) { return x; }, logs.join(' '), who);
      c.ui.iv = null; c.render(); return true;
    }
    if (d.ivmark === 'finance') {
      var mf = IV.markFinanceSent(j, 'mail', who, new Date().toISOString(), financeTo(c));
      if (!mf.ok) { c.ui.iv = { job: j.jobCode, error: mf.error }; c.render(); return true; }
      if (financeName(c)) { mf.financeSent.name = financeName(c); mf.log = mf.log.replace('to finance (', 'to ' + financeName(c) + ' in finance ('); }
      c.store.update(j.jobCode, function (x) { x.financeSent = mf.financeSent; return x; }, mf.log, who); c.ui.iv = null; c.render(); return true;
    }
    if (t.hasAttribute('data-ivemail') || t.hasAttribute('data-ivfinemail')) {   // live only: the server sends it (HANDOFF §39)
      var fin = t.hasAttribute('data-ivfinemail');
      fetch('/api/projectbuilder/invoices/' + (fin ? 'finance' : 'send'), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobCode: j.jobCode, invoices: fin ? null : IV.readyList(j, c.TODAY).map(function (i) { return i.id; }), email: fin ? null : sentEmail(c, j) }) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function () { c.render(); }, function () { c.ui.iv = { job: j.jobCode, mode: fin ? 'finance' : 'customer', error: 'The email didn\'t go out. Send it from your mail app instead (steps below).' }; c.render(); });
      return true;
    }
    return false;
  }

  window.P2Invoicing = { panel: panel, rowTag: rowTag, click: click, payTag: payTag, page: page, counts: counts, financeTo: financeTo, financeName: financeName };
  if (window.P2) window.P2.render();
})();
