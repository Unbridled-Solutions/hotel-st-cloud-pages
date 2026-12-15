/**
 * Maintenance billing GET/PUT /api/maint-billing (Lindsay 15 Dec 2026).
 * One JSON document in PLANNER_DATA. Version check on PUT. Emails via Resend;
 * a failed email never fails the save. No role enforcement (page is unlisted, no sign-in).
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json",
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

const KEY = "fm-maint-billing";
const PREV = "fm-maint-billing-prev";
const PAGE = "https://tools.fremontmakers.com/maintenance-billing";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS });
}

function monthLabel(key) {
  const p = String(key || "").split("-");
  const m = +p[1];
  if (!p[0] || !m || m < 1 || m > 12) return String(key || "");
  return MONTHS[m - 1] + " " + p[0];
}

function money(n) {
  return Number(n || 0).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function summarize(month, settings) {
  const lines = (month && month.lines) || [];
  const hours = lines.reduce((s, l) => s + (+l.hours || 0), 0);
  const total = lines.reduce((s, l) => s + (+l.hours || 0) * (+l.rate || 0), 0);
  const ents = ((settings && settings.entities) || []).slice();
  const by = {};
  lines.forEach((l) => {
    const code = l.entity || "—";
    if (!by[code]) by[code] = { hours: 0, total: 0 };
    by[code].hours += +l.hours || 0;
    by[code].total += (+l.hours || 0) * (+l.rate || 0);
  });
  const brandLines = Object.keys(by).map((code) => {
    const e = ents.find((x) => x.code === code);
    const name = (e && e.name) || code;
    return name + ": " + by[code].hours.toFixed(2) + " h · " + money(by[code].total);
  });
  return { hours, total, brandLines, count: lines.length };
}

function statuses(data) {
  const months = (data && data.months) || {};
  const out = {};
  Object.keys(months).forEach((k) => {
    out[k] = months[k] && months[k].status;
  });
  return out;
}

async function sendResend(env, { to, subject, text }) {
  if (!env.RESEND_API_KEY) return { ok: false, error: "no RESEND_API_KEY" };
  const payload = {
    from: "Fremont Makers <noreply@fremontmakers.com>",
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
  };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    const err = await r.text().catch(() => "");
    return { ok: false, error: r.status + " " + err.slice(0, 200) };
  }
  return { ok: true };
}

function emailsForChange(prevData, nextData) {
  const before = statuses(prevData);
  const after = statuses(nextData);
  const settings = (nextData && nextData.settings) || {};
  const out = [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  keys.forEach((key) => {
    if (before[key] === after[key]) return;
    const month = (nextData.months || {})[key] || {};
    const sum = summarize(month, settings);
    const label = monthLabel(key);
    if (after[key] === "submitted") {
      out.push({
        to: ["lwyss@unbridled.com", "sthorp@unbridled.com"],
        subject: "Maintenance billing: " + label + " ready for approval",
        text: [
          label + " is ready for approval.",
          "",
          "Lines: " + sum.count,
          "Hours: " + sum.hours.toFixed(2),
          "Total: " + money(sum.total),
          sum.brandLines.length ? "By brand:\n" + sum.brandLines.map((x) => "  " + x).join("\n") : "",
          "Submitted by: " + (month.submittedBy || "—"),
          "",
          PAGE,
        ].filter(Boolean).join("\n"),
      });
    } else if (after[key] === "approved") {
      out.push({
        to: ["lwyss@unbridled.com", "sthorp@unbridled.com"],
        subject: "Maintenance billing: " + label + " invoices approved",
        text: [
          label + " invoices are approved.",
          "",
          "Total: " + money(sum.total),
          sum.brandLines.length ? "By brand:\n" + sum.brandLines.map((x) => "  " + x).join("\n") : "",
          "Approved by: " + (month.approvedBy || "—"),
          "",
          PAGE + " (Approved invoices)",
        ].filter(Boolean).join("\n"),
      });
    } else if (after[key] === "returned") {
      out.push({
        to: ["kslaugh@unbridled.com"],
        subject: "Maintenance billing: " + label + " sent back",
        text: [
          label + " was sent back.",
          "",
          "Note:",
          month.returnNote || "(no note)",
          "",
          PAGE,
        ].join("\n"),
      });
    }
  });
  return out;
}

async function loadDoc(env) {
  const raw = await env.PLANNER_DATA.get(KEY, { type: "json" });
  if (!raw || typeof raw !== "object") return { data: null, rev: 0 };
  return {
    data: Object.prototype.hasOwnProperty.call(raw, "data") ? raw.data : raw,
    rev: Number.isInteger(raw.rev) ? raw.rev : 0,
  };
}

export async function handleFmMaintBilling(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path !== "/api/maint-billing") return null;

  if (request.method === "GET") {
    try {
      const doc = await loadDoc(env);
      return json({ data: doc.data, rev: doc.rev });
    } catch (err) {
      return json({ error: err.message || String(err) }, 500);
    }
  }

  if (request.method === "PUT") {
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: "Expected JSON." }, 400);
    }
    if (!body || typeof body !== "object" || !Object.prototype.hasOwnProperty.call(body, "data")) {
      return json({ error: "Missing data." }, 400);
    }
    const baseRev = body.baseRev;
    try {
      const doc = await loadDoc(env);
      if (baseRev !== doc.rev) return json({ error: "stale" }, 409);
      const next = { data: body.data, rev: doc.rev + 1 };
      if (doc.rev > 0 || doc.data) {
        await env.PLANNER_DATA.put(PREV, JSON.stringify({ data: doc.data, rev: doc.rev, at: new Date().toISOString() }));
      }
      await env.PLANNER_DATA.put(KEY, JSON.stringify(next));
      const mails = emailsForChange(doc.data, body.data);
      const sendAll = async () => {
        for (const m of mails) {
          try {
            await sendResend(env, m);
          } catch (_) { /* never fail the save */ }
        }
      };
      if (mails.length) {
        if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(sendAll());
        else await sendAll();
      }
      return json({ rev: next.rev });
    } catch (err) {
      return json({ error: err.message || String(err) }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
}

export function maintBillingCspHeaders() {
  return {
    "X-Robots-Tag": "noindex, nofollow",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; frame-ancestors 'none'",
  };
}
