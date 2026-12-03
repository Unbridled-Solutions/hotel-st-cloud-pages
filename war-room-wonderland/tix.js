/* Ticket picker, gratuity and countdown for Hotel St. Cloud event pages.
   Ticket rows: <div data-price="60" data-max="8"> with two button[data-step] and an <output>.
   Gratuity and tax: put data-gratuity="0.20" and data-tax="0.087" on the form. [data-subtotal], [data-tax-amt],
   [data-grat] and [data-total] show the ticket subtotal, sales tax on the tickets, the gratuity on the tickets
   (each rounded to the cent) and the total charged. The gratuity itself is not taxed.
   Countdown: any element with data-countdown="ISO date" and child [data-u="d|h|m|s"].
   Checkout: if the form has data-endpoint, Checkout POSTs JSON to it
   ({event, eventDate, tickets, subtotal, taxRate, tax, gratuityRate, gratuity, total, name, email, phone, notes})
   and goes to the returned Stripe Checkout url. The server must recompute every amount; never trust the page.
   The endpoint is only called on hotelstcloud.com (and localhost for testing). Anywhere else, such as the
   shared Claude preview, Checkout only shows the total. */
(function () {
  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  document.querySelectorAll('form[data-tix]').forEach(function (form) {
    var rows = form.querySelectorAll('[data-price]');
    var rate = +(form.dataset.gratuity || 0), taxRate = +(form.dataset.tax || 0);
    var live = /(^|\.)hotelstcloud\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
    var msg = form.querySelector('[data-msg]');
    var btn = form.querySelector('button[type="submit"]');
    function set(sel, v) { form.querySelectorAll(sel).forEach(function (el) { el.textContent = v; }); }
    function count() {
      var n = 0;
      rows.forEach(function (r) { n += +r.querySelector('output').textContent; });
      return n;
    }
    function calc() {
      var sub = 0;
      rows.forEach(function (r) { sub += (+r.querySelector('output').textContent) * (+r.dataset.price); });
      var tax = Math.round(sub * taxRate * 100) / 100;
      var grat = Math.round(sub * rate * 100) / 100;
      var total = Math.round((sub + tax + grat) * 100) / 100;
      set('[data-subtotal]', money(sub)); set('[data-tax-amt]', money(tax)); set('[data-grat]', money(grat)); set('[data-total]', money(total));
      return { sub: sub, tax: tax, grat: grat, total: total };
    }
    function val(name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value.trim() : ''; }
    rows.forEach(function (r) {
      var o = r.querySelector('output');
      r.querySelectorAll('button[data-step]').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = Math.max(0, Math.min(+(r.dataset.max || 10), +o.textContent + +b.dataset.step));
          o.textContent = v;
          r.classList.toggle('on', v > 0);
          msg.textContent = '';
          calc();
        });
      });
    });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var c = calc();
      if (!c.sub) { msg.textContent = 'Add at least one seat to continue.'; return; }
      if (!form.dataset.endpoint || !live) {
        msg.textContent = 'Preview only, so no payment is taken. On the live page this opens Stripe checkout for ' + money(c.total) + ', tax and gratuity included.';
        return;
      }
      msg.textContent = 'Opening secure checkout…';
      if (btn) btn.disabled = true;
      try {
        var res = await fetch(form.dataset.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: form.dataset.event || '',
            eventDate: form.dataset.eventDate || '',
            tickets: count(),
            subtotal: c.sub, taxRate: taxRate, tax: c.tax, gratuityRate: rate, gratuity: c.grat, total: c.total,
            name: val('name'), email: val('email'), phone: val('phone'),
            notes: ''
          })
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok || !data.url) throw new Error(data.error || 'Checkout could not start. Please try again or call (719) 602-3469.');
        window.location = data.url;
      } catch (ex) {
        msg.textContent = ex.message;
        if (btn) btn.disabled = false;
      }
    });
    calc();
  });

  var clocks = document.querySelectorAll('[data-countdown]');
  function tick() {
    clocks.forEach(function (c) {
      var ms = Math.max(0, new Date(c.dataset.countdown) - Date.now());
      var s = Math.floor(ms / 1000);
      var parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      Object.keys(parts).forEach(function (k) {
        var el = c.querySelector('[data-u="' + k + '"]');
        if (el) el.textContent = String(parts[k]).padStart(2, '0');
      });
    });
  }
  if (clocks.length) { tick(); setInterval(tick, 1000); }
})();
