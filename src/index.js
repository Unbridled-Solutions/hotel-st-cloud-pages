/**
 * Hotel St. Cloud — Cloudflare Worker Entry Point
 * Handles API routes; all other requests fall through to static assets.
 */

import { handlePlannerSync, handlePlannerSyncStatus, handlePlannerLyoy } from './planner-sync.js';
import { handlePettyCashToast } from './petty-cash-toast.js';
import { handleEventCheckout } from './event-checkout.js';
import { handleHrForms, handleHrSavingsScan } from './hr-forms.js';
import { handleHscGroupBlocks } from './hsc-group-blocks.js';
import { handlePayroll } from './payroll.js';
import { handleHscVaultLogins } from './hsc-manager-vault.js';
import { handleVenueInquire } from './venue-inquire.js';
import { handleEateryReservations } from './eatery-reservations.js';
import { handleFmHellosign } from './fm-hellosign.js';
import { handleFmProjectBuilderFiles } from './fm-project-builder-files.js';
import { handleFmProjectBuilderSign } from './fm-project-builder-sign.js';
import { handleFmProjectBuilderMail } from './fm-project-builder-mail.js';
import { handleFmProjectBuilderTax } from './fm-project-builder-tax.js';
import { handleFmProjectBuilderGmail, pollFmGmail } from './fm-project-builder-gmail.js';
import { handleFmMaintBilling, maintBillingCspHeaders } from './fm-maint-billing.js';

import { handleEventContracts, handleEventContractPages } from './event-contracts.js';
import { handleGiftCards, handleGiftCardPages, sendQueuedGiftCardEmails } from './gift-cards.js';
import { notifyElkiesBallots } from './elkies-ballot-mail.js';

const AIRTABLE_BASE = "appUUjLXEUwlyx23M";
const SOCC_TABLE    = "SOCC%20Barista%20Applications";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Pragma": "no-cache",
};

function optionsResponse() {
  return new Response(null, { headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-hr-key, x-event-key, x-payroll-pin, x-vault-pin, x-pc-pin",
  }});
}

function weekPrefix(ns) {
  if (ns === 'fp') return 'fp-labor-wk-';
  if (ns === 'fp-ph') return 'fp-ph-wk-';
  if (ns === 'socc') return 'socc-wk-';
  if (ns === 'hsc') return 'hsc-wk-';
  return ns + '-wk-';
}
function placeholderRevs(revs) {
  if (!Array.isArray(revs) || !revs.some(v => v !== '' && v != null)) return true;
  const nums = revs.map(v => Number(v)).filter(n => Number.isFinite(n) && n > 0);
  if (!nums.length) return true;
  const first = nums[0];
  return nums.every(n => n === first);
}
function rowStamp(r) {
  return Date.parse((r && r.lastUpdatedAt) || 0) || 0;
}
function pickHiringNotes(a, b) {
  a = String(a || '');
  b = String(b || '');
  if (!a) return b;
  if (!b) return a;
  if (a === b) return a;
  if (a.indexOf(b.trim()) >= 0) return a;
  if (b.indexOf(a.trim()) >= 0) return b;
  return a.length >= b.length ? a : b;
}
function mergeHiringRows(existingRows, incomingRows) {
  const by = {};
  (existingRows || []).forEach(r => { if (r && r.id) by[r.id] = r; });
  (incomingRows || []).forEach(inc => {
    if (!inc || !inc.id) return;
    const prev = by[inc.id];
    if (!prev) { by[inc.id] = inc; return; }
    if (rowStamp(prev) > rowStamp(inc)) {
      const keep = Object.assign({}, prev);
      keep.notes = pickHiringNotes(prev.notes, inc.notes);
      if (inc.votes && prev.votes) {
        keep.votes = Object.assign({}, prev.votes);
        Object.keys(inc.votes).forEach(k => {
          const a = prev.votes[k], b = inc.votes[k];
          if (b && b !== 'neutral' && (!a || a === 'neutral')) keep.votes[k] = b;
        });
      }
      by[inc.id] = keep;
      return;
    }
    const next = Object.assign({}, prev, inc);
    next.notes = pickHiringNotes(prev.notes, inc.notes);
    next.votes = Object.assign({}, prev.votes || {}, inc.votes || {});
    if (prev.uploadedAt) next.uploadedAt = prev.uploadedAt;
    by[inc.id] = next;
  });
  return Object.keys(by).map(k => by[k]);
}
// Locked 29 Sep 2026 from Rod's Models & color sheet. Pinon → Pinyon, Cimmaron → Cimarron.
const FM_WILLOW_KEY_ALIASES = { 'pinon-crest': 'pinyon-crest', 'cimmaron-peak': 'cimarron-peak' };
const FM_WILLOW_MODELS = {
  'sangre-vista': { name: 'Sangre Vista', color: 'Bayview Wood Shaker' },
  'mesa-ridge': { name: 'Mesa Ridge', color: 'Moss Green Shaker' },
  'san-luis': { name: 'San Luis', color: 'Bayview White Shaker' },
  'cimarron-peak': { name: 'Cimarron Peak', color: 'Bayview White Shaker' },
  'pinyon-crest': { name: 'Pinyon Crest', color: 'Moss Green Shaker' }
};
function fmWillowSpell(s) {
  return String(s || '')
    .replace(/Cimmaron/gi, 'Cimarron')
    .replace(/Pi[nñ]on(?= Crest)/gi, 'Pinyon');
}
function canonicalizeFmQuotesValue(v) {
  if (Array.isArray(v)) {
    v.forEach(canonicalizeFmQuotesValue);
    return;
  }
  if (!v || typeof v !== 'object') return;
  if (typeof v.modelKey === 'string') {
    const alias = FM_WILLOW_KEY_ALIASES[v.modelKey.toLowerCase()];
    if (alias) v.modelKey = alias;
  }
  if (typeof v.key === 'string') {
    const alias = FM_WILLOW_KEY_ALIASES[v.key.toLowerCase()];
    if (alias) v.key = alias;
  }
  if (typeof v.modelName === 'string') v.modelName = fmWillowSpell(v.modelName);
  if (typeof v.project === 'string') v.project = fmWillowSpell(v.project);
  if (typeof v.name === 'string') v.name = fmWillowSpell(v.name);
  const model = FM_WILLOW_MODELS[v.modelKey];
  if (model) {
    v.modelName = model.name;
    if (!String(v.colorName || '').trim()) v.colorName = model.color;
  }
  Object.keys(v).forEach(k => {
    if (k === 'cabinets' || k === 'labor' || k === 'ar' || k === 'reconciliationData' || k === 'quoteVersions') return;
    canonicalizeFmQuotesValue(v[k]);
  });
}
function canonicalizeFmQuotesBundle(data) {
  if (!data || typeof data !== 'object') return data;
  Object.keys(data).forEach(k => canonicalizeFmQuotesValue(data[k]));
  return data;
}
function mergeHistory(prev, inc) {
  const by = {};
  (Array.isArray(prev) ? prev : []).forEach(e => {
    if (e && e.weekStart) by[e.weekStart] = e;
  });
  (Array.isArray(inc) ? inc : []).forEach(e => {
    if (!e || !e.weekStart) return;
    const old = by[e.weekStart];
    if (!old) { by[e.weekStart] = e; return; }
    const next = Object.assign({}, old, e);
    if (old.approved && !e.approved) next.approved = true;
    by[e.weekStart] = next;
  });
  return Object.keys(by)
    .sort((a, b) => b.localeCompare(a))
    .map(k => by[k])
    .slice(0, 52);
}

function mergePlannerBundle(existing, incoming, ns) {
  if (ns === 'tjs-hiring') {
    const prev = existing && typeof existing === 'object' ? existing : {};
    const inc = incoming && typeof incoming === 'object' ? incoming : {};
    const out = Object.assign({}, prev, inc);
    out.rows = mergeHiringRows(prev.rows, inc.rows);
    if (Array.isArray(prev.actions) || Array.isArray(inc.actions)) {
      const aby = {};
      (prev.actions || []).forEach(a => { if (a && a.id) aby[a.id] = a; });
      (inc.actions || []).forEach(a => { if (a && a.id) aby[a.id] = a; });
      out.actions = Object.keys(aby).map(k => aby[k]);
    }
    const prevT = Date.parse(prev.updated || 0) || 0;
    const incT = Date.parse(inc.updated || 0) || 0;
    out.updated = incT >= prevT ? (inc.updated || prev.updated) : prev.updated;
    return out;
  }
  const out = Object.assign({}, existing || {});
  const prefix = weekPrefix(ns);
  for (const [k, v] of Object.entries(incoming || {})) {
    if (k.startsWith(prefix) && v && typeof v === 'object' && !Array.isArray(v)) {
      const prev = (existing && existing[k] && typeof existing[k] === 'object') ? existing[k] : {};
      const next = Object.assign({}, prev, v);
      const inRevs = Array.isArray(v.revs) ? v.revs : null;
      const prevRevs = Array.isArray(prev.revs) ? prev.revs : null;
      if (inRevs && placeholderRevs(inRevs) && prevRevs && !placeholderRevs(prevRevs)) {
        next.revs = prevRevs;
      }
      out[k] = next;
    } else if (typeof k === 'string' && k.endsWith('-history') && Array.isArray(v) && Array.isArray(existing?.[k])) {
      out[k] = mergeHistory(existing[k], v);
    } else {
      out[k] = v;
    }
  }
  if (ns === "uhg-sourcing") {
    const prevReq = existing && existing.requests && typeof existing.requests === "object" ? existing.requests : {};
    const hasIncoming = incoming && Object.prototype.hasOwnProperty.call(incoming, "requests");
    const incReq = hasIncoming && incoming.requests && typeof incoming.requests === "object" ? incoming.requests : {};
    const incEmpty = !Object.keys(incReq).length;
    if (hasIncoming && !(incEmpty && Object.keys(prevReq).length)) out.requests = incReq;
    else out.requests = prevReq;
    const prevT = Date.parse((existing && existing.updated) || 0) || 0;
    const incT = Date.parse((incoming && incoming.updated) || 0) || 0;
    if (incT >= prevT && incoming && incoming.updated) out.updated = incoming.updated;
    else if (existing && existing.updated) out.updated = existing.updated;
    if (incoming && incoming.source) out.source = incoming.source;
    return out;
  }
  if (ns === "uc-rooms") {
    const prev = existing && existing.accessCodes && typeof existing.accessCodes === "object" ? existing.accessCodes : null;
    const inc = incoming && incoming.accessCodes && typeof incoming.accessCodes === "object" ? incoming.accessCodes : null;
    const incEmpty = !inc || !Object.keys(inc).length;
    if (incEmpty && prev) {
      out.accessCodes = prev;
    } else if (inc && prev) {
      const next = Object.assign({}, prev);
      for (const [month, codes] of Object.entries(inc)) {
        next[month] = Object.assign({}, prev[month] || {}, codes && typeof codes === "object" ? codes : {});
      }
      out.accessCodes = next;
    }
  }
  return out;
}

// Extract readable text from base64-encoded file (PDF/Word)
function extractText(base64) {
  try {
    const binary = atob(base64);
    // Pull out printable ASCII runs of 4+ chars — good enough for resume text
    const matches = binary.match(/[\x20-\x7E]{4,}/g) || [];
    return matches.join(" ").slice(0, 6000); // cap at 6k chars for API
  } catch {
    return "";
  }
}

// Summarise resume text via OpenRouter
async function summariseResume(text, name, env) {
  if (!text || text.length < 50) return null;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://offers.hotelstcloud.com",
        "X-Title": "Standard Oil Coffee Co — Hiring",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        max_tokens: 200,
        messages: [{
          role: "user",
          content: `You are reviewing a barista job application for Standard Oil Coffee Co., a specialty coffee shop. Based on the resume text below, write a concise 2-3 sentence summary of this candidate's relevant experience, coffee skills, and suitability. Be direct and specific. Candidate name: ${name}.\n\nResume text:\n${text}`,
        }],
      }),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

function isFmToolsHost(hostname) {
  return hostname === "tools.fremontmakers.com";
}

function isFmBriefHost(hostname) {
  return hostname === "brief.fremontmakers.com";
}

function isHscToolsHost(hostname) {
  return hostname === "tools.hotelstcloud.com";
}

async function serveAsset(env, request, pathname) {
  const assetUrl = new URL(request.url);
  assetUrl.pathname = pathname;
  const assetRequest = new Request(assetUrl.toString(), {
    method: "GET",
    headers: new Headers({ ...Object.fromEntries(request.headers), "Cache-Control": "no-cache" }),
  });
  const response = await env.ASSETS.fetch(assetRequest);
  const headers = new Headers(response.headers);
  if ((response.headers.get("content-type") || "").includes("text/html")) {
    headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.delete("ETag");
    headers.delete("Last-Modified");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return optionsResponse();

    if (/^\/api\/kv(\/|$)/.test(url.pathname) && url.searchParams.get("ns") === "maint") {
      return new Response(JSON.stringify({ ok: false, error: "Not available." }), { status: 403, headers: CORS });
    }

    if (url.pathname === "/api/send-maintenance" && request.method === "POST") {
      return fetch(new Request("https://live.fremontmakers.com/api/send-maintenance", request));
    }

    if (url.pathname.startsWith("/api/fm/hellosign")) {
      const hs = await handleFmHellosign(request, env);
      if (hs) return hs;
    }

    if (url.pathname.startsWith("/api/projectbuilder/files")) {
      return handleFmProjectBuilderFiles(request, env);
    }

    {
      const mb = await handleFmMaintBilling(request, env, ctx);
      if (mb) return mb;
    }

    if (url.pathname.startsWith("/api/projectbuilder/sign")) {
      return handleFmProjectBuilderSign(request, env);
    }

    if (url.pathname.startsWith("/api/projectbuilder/invoices") || url.pathname.startsWith("/api/projectbuilder/requests")) {
      const mail = await handleFmProjectBuilderMail(request, env);
      if (mail) return mail;
    }

    if (url.pathname.startsWith("/api/projectbuilder/gmail")) {
      const gm = await handleFmProjectBuilderGmail(request, env);
      if (gm) return gm;
    }

    if (url.pathname === "/api/projectbuilder/tax-rate" && request.method === "GET") {
      const tax = await handleFmProjectBuilderTax(request, env);
      if (tax) return tax;
    }

    if (url.pathname.startsWith("/api/gift-cards")) {
      const gc = await handleGiftCards(request, env);
      if (gc) return gc;
    }

    {
      const gcPage = await handleGiftCardPages(request, env);
      if (gcPage) return gcPage;
    }

    if (url.pathname.startsWith("/api/event-contracts")) {
      const ec = await handleEventContracts(request, env);
      if (ec) return ec;
    }

    if (url.pathname.startsWith("/api/events/")) {
      const eventRes = await handleEventCheckout(request, env);
      if (eventRes) return eventRes;
    }

    if (url.pathname.startsWith("/api/hr/")) {
      const hrRes = await handleHrForms(request, env);
      if (hrRes) return hrRes;
    }

    if (url.pathname.startsWith("/api/payroll/")) {
      const payRes = await handlePayroll(request, env);
      if (payRes) return payRes;
    }

    if (url.pathname === '/api/hsc/group-blocks') {
      const gb = await handleHscGroupBlocks(request, env);
      if (gb) return gb;
    }

    if (url.pathname === '/api/hsc/vault-logins') {
      return handleHscVaultLogins(request, env);
    }

    if (url.pathname === '/api/venue-inquire') {
      const vi = await handleVenueInquire(request, env);
      if (vi) return vi;
    }

    if (url.pathname.startsWith('/api/1887-reservations')) {
      const er = await handleEateryReservations(request, env, ctx);
      if (er) return er;
    }

    {
      const p = url.pathname.replace(/\/$/, "") || "/";
      const RESERVE_PAGES = {
        "/assets/1887-reserve": "/assets/1887-reserve.html",
        "/1887-reserve": "/assets/1887-reserve.html",
        "/assets/1887-reservations-book": "/assets/1887-reservations-book.html",
        "/1887-reservations-book": "/assets/1887-reservations-book.html",
      };
      if (RESERVE_PAGES[p]) return serveAsset(env, request, RESERVE_PAGES[p]);
    }

    if (isHscToolsHost(url.hostname) && url.pathname.startsWith("/event-contracts")) {
      const ecPage = await handleEventContractPages(request, env);
      if (ecPage) return ecPage;
    }

    if (isHscToolsHost(url.hostname) && !url.pathname.startsWith("/api")) {
      const p = url.pathname.replace(/\/$/, "") || "/";
      if (p === "/" || p === "/index.html" || p === "/dashboard" || p === "/event-orders" || p === "/orders") {
        return Response.redirect("https://tools.unbridledhospitality.com/catering/event-tracker/", 302);
      }
      if (p === "/hr" || p === "/hr-tracker") {
        return Response.redirect("https://tools.unbridledhospitality.com/hr/tracker/", 302);
      }
      if (p === "/facilities-guide" || p === "/facilities-guide.html") {
        return Response.redirect(new URL("/assets/facilities-guide", url).toString(), 302);
      }
      if (p === "/gift-cert-sop" || p === "/gift-cert-sop.html") {
        return serveAsset(env, request, "/assets/gift-cert-sop.html");
      }
      if (p === "/gift-cert-sop.pdf") {
        return serveAsset(env, request, "/assets/gift-cert-sop.pdf");
      }
      if (p === "/gift-cert-generator" || p === "/gift-cert-generator.html") {
        return serveAsset(env, request, "/assets/gift-cert-generator.html");
      }
      if (p === "/front-desk-manual" || p === "/front-desk-manual.html") {
        return serveAsset(env, request, "/assets/front-desk-manual.html");
      }
      if (p === "/manager-vault" || p === "/manager-vault.html" || p === "/hsc-manager-vault" || p === "/hsc-manager-vault.html") {
        return serveAsset(env, request, "/assets/hsc-manager-vault.html");
      }
      if (p === "/kitchen-pm-checklist" || p === "/kitchen-pm-checklist.html") {
        return serveAsset(env, request, "/assets/kitchen-pm-checklist.html");
      }
      if (p === "/kitchen-pm-checklist.pdf") {
        return serveAsset(env, request, "/assets/kitchen-pm-checklist.pdf");
      }
    }

    // brief.fremontmakers.com — public website mockups for review (not production).
    if (isFmBriefHost(url.hostname) && !url.pathname.startsWith("/api")) {
      const p = url.pathname.replace(/\/$/, "") || "/";
      if (p === "/" || p === "/index.html" || p === "/mockups") {
        return serveAsset(env, request, "/assets/fremont-makers-website-mockups.html");
      }
    }

    // tools.fremontmakers.com — FM dashboard, quote-to-cash, maintenance. Same Worker/KV/R2 as offers.
    if (isFmToolsHost(url.hostname) && !url.pathname.startsWith("/api")) {
      const p = url.pathname.replace(/\/$/, "") || "/";
      const MAINT_LIVE = {
        "/maintenance-request": "/maintenance-request",
        "/maintenance-request.html": "/maintenance-request",
        "/maintenance-tracker": "/maintenance-tracker",
        "/maintenance-tracker.html": "/maintenance-tracker",
        "/maintenance-annual": "/maintenance-annual",
        "/maintenance-annual.html": "/maintenance-annual",
        "/maintenance-paint": "/maintenance-paint",
        "/maintenance-paint.html": "/maintenance-paint",
      };
      if (MAINT_LIVE[p]) {
        const dest = new URL("https://live.fremontmakers.com" + MAINT_LIVE[p]);
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (p === "/quote-release-notes") {
        const dest = new URL("/release-notes", url.origin);
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      const FM_PAGES = {
        "/": "/assets/fremont-makers-dashboard.html",
        "/index.html": "/assets/fremont-makers-dashboard.html",
        "/dashboard": "/assets/fremont-makers-dashboard.html",
        "/quote": "/assets/fremont-makers-quote.html",
        "/quote.html": "/assets/fremont-makers-quote.html",
        "/contract": "/assets/fremont-makers-contract-packet.html",
        "/contract-packet": "/assets/fremont-makers-contract-packet.html",
        "/sales-agreement": "/assets/fremont-makers-sales-agreement.html",
        "/pipeline": "/assets/fremont-makers-pipeline.html",
        "/release-notes": "/assets/fremont-makers-quote-release-notes.html",
        "/elevation": "/assets/fremont-makers-elevation.html",
        "/elevations": "/assets/fremont-makers-elevation.html",
        "/projectbuilder-staging": "/assets/fm-project-builder-2-staging/index.html",
        "/projectbuilder-staging.html": "/assets/fm-project-builder-2-staging/index.html",
        "/projectbuilder": "/assets/fm-project-builder-2/index.html",
        "/projectbuilder.html": "/assets/fm-project-builder-2/index.html",
        "/projectbuilder/sign": "/assets/fm-project-builder-2/index.html",
        "/project-builder": "/assets/fm-project-builder-2/index.html",
        "/project-builder-2": "/assets/fm-project-builder-2/index.html",
        "/project-builder/2": "/assets/fm-project-builder-2/index.html",
        "/project-builder/phase1": "/assets/fm-project-builder-2/index.html",
        "/maintenance-billing": "/assets/maintenance-billing/index.html",
        "/maintenance-billing.html": "/assets/maintenance-billing/index.html",
        "/logo.png": "/assets/fremontmakers-logo.png",
        "/wordmark.png": "/assets/fremontmakers-wordmark.png",
      };
      if (FM_PAGES[p]) {
        const res = await serveAsset(env, request, FM_PAGES[p]);
        if (p === "/maintenance-billing" || p === "/maintenance-billing.html") {
          const headers = new Headers(res.headers);
          const extra = maintBillingCspHeaders();
          Object.keys(extra).forEach((k) => headers.set(k, extra[k]));
          return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
        }
        return res;
      }
      if (p.startsWith("/projectbuilder-staging")) return serveAsset(env, request, "/assets/fm-project-builder-2-staging/index.html");
      if (p.startsWith("/projectbuilder/sign/")) return serveAsset(env, request, "/assets/fm-project-builder-2/index.html");
      if (p.startsWith("/assets/fremont-makers-") || p.startsWith("/assets/fremontmakers-")) {
        const pretty = {
          "/assets/fremont-makers-quote": "/quote",
          "/assets/fremont-makers-quote.html": "/quote",
          "/assets/fremont-makers-contract-packet": "/contract",
          "/assets/fremont-makers-contract-packet.html": "/contract",
          "/assets/fremont-makers-dashboard": "/",
          "/assets/fremont-makers-dashboard.html": "/",
          "/assets/fremont-makers-sales-agreement": "/sales-agreement",
          "/assets/fremont-makers-sales-agreement.html": "/sales-agreement",
          "/assets/fremont-makers-pipeline": "/pipeline",
          "/assets/fremont-makers-quote-release-notes": "/release-notes",
          "/assets/fremont-makers-elevation": "/elevation",
          "/assets/fremont-makers-elevation.html": "/elevation",
        };
        if (pretty[p]) {
          const dest = new URL(pretty[p], url.origin);
          dest.search = url.search;
          dest.hash = url.hash;
          return Response.redirect(dest.toString(), 302);
        }
      }
    }

    // Old offers URLs for FM quote-to-cash → tools.fremontmakers.com
    if (url.hostname === "offers.hotelstcloud.com" && !url.pathname.startsWith("/api")) {
      const p = url.pathname.replace(/\/$/, "") || "/";
      const OFFERS_HR_TO_TOOLS = {
        "/hr": "/hr/",
        "/hr/new-hire": "/hr/new-hire/",
        "/hr/employee-update": "/hr/employee-update/",
        "/hr/disciplinary": "/hr/disciplinary/",
        "/hr/termination": "/hr/termination/",
        "/hr/welcome": "/hr/welcome/",
        "/hr/tracker": "/hr/tracker/",
        "/hr/verbal-warning": "/hr/verbal-warning/",
      };
      if (OFFERS_HR_TO_TOOLS[p]) {
        const dest = new URL("https://tools.unbridledhospitality.com" + OFFERS_HR_TO_TOOLS[p]);
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      const OFFERS_TO_FM = {
        "/assets/fremont-makers-quote": "/quote",
        "/assets/fremont-makers-quote.html": "/quote",
        "/assets/fremont-makers-contract-packet": "/contract",
        "/assets/fremont-makers-contract-packet.html": "/contract",
        "/assets/fremont-makers-dashboard": "/",
        "/assets/fremont-makers-dashboard.html": "/",
        "/assets/fremont-makers-sales-agreement": "/sales-agreement",
        "/assets/fremont-makers-sales-agreement.html": "/sales-agreement",
        "/assets/fremont-makers-pipeline": "/pipeline",
        "/assets/fremont-makers-pipeline.html": "/pipeline",
        "/assets/fremont-makers-quote-release-notes": "/release-notes",
        "/assets/fremont-makers-quote-release-notes.html": "/release-notes",
        "/assets/fremont-makers-elevation": "/elevation",
        "/assets/fremont-makers-elevation.html": "/elevation",
      };
      if (OFFERS_TO_FM[p]) {
        const dest = new URL("https://tools.fremontmakers.com" + OFFERS_TO_FM[p]);
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (p === "/assets/hsc-manager-vault" || p === "/assets/hsc-manager-vault.html") {
        const dest = new URL("https://tools.hotelstcloud.com/manager-vault");
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (p === "/assets/front-desk-manual" || p === "/assets/front-desk-manual.html") {
        const dest = new URL("https://tools.hotelstcloud.com/front-desk-manual");
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (
        p === "/assets/kitchen-pm-checklist" ||
        p === "/assets/kitchen-pm-checklist.html" ||
        p === "/assets/kitchen-pm-checklist.pdf"
      ) {
        const dest = new URL("https://tools.hotelstcloud.com/kitchen-pm-checklist");
        if (p.endsWith(".pdf")) dest.pathname = "/kitchen-pm-checklist.pdf";
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (p === "/assets/hsc-tax-exempt" || p === "/assets/hsc-tax-exempt.html") {
        const dest = new URL("https://brief.hotelstcloud.com/briefs/tax-exempt-rooms/");
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
      if (p === "/assets/hsc-tax-exempt-print" || p === "/assets/hsc-tax-exempt-print.html" || p === "/assets/hsc-tax-exempt-print.pdf") {
        const dest = new URL("https://brief.hotelstcloud.com/briefs/tax-exempt-rooms/");
        dest.search = url.search;
        dest.hash = url.hash;
        return Response.redirect(dest.toString(), 302);
      }
    }

    // ── DELETE /api/socc-candidates ──────────────────────────────────────────
    if (url.pathname === "/api/socc-candidates" && request.method === "DELETE") {
      try {
        const { id } = await request.json();
        if (!id) return new Response(JSON.stringify({ success: false, error: "No record ID." }), { status: 400, headers: CORS });
        const atRes = await fetch(
          `https://api.airtable.com/v0/${AIRTABLE_BASE}/SOCC%20Barista%20Applications/${id}`,
          { method: "DELETE", headers: { Authorization: `Bearer ${env.AIRTABLE_API_KEY}` } }
        );
        const data = await atRes.json();
        if (!atRes.ok) throw new Error(data.error?.message || "Delete failed.");
        return new Response(JSON.stringify({ success: true }), { status: 200, headers: CORS });
      } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── GET /api/socc-candidates ─────────────────────────────────────────────
    if (url.pathname === "/api/socc-candidates" && request.method === "GET") {
      try {
        let records = [], offset = "";
        do {
          const atUrl = `https://api.airtable.com/v0/${AIRTABLE_BASE}/SOCC%20Barista%20Applications?pageSize=100&sort%5B0%5D%5Bfield%5D=Applied%20At&sort%5B0%5D%5Bdirection%5D=desc${offset ? `&offset=${offset}` : ""}`;
          const atRes = await fetch(atUrl, { headers: { Authorization: `Bearer ${env.AIRTABLE_API_KEY}` } });
          const data  = await atRes.json();
          if (!atRes.ok) throw new Error(data.error?.message || "Airtable error");
          records = records.concat(data.records || []);
          offset  = data.offset || "";
        } while (offset);
        return new Response(JSON.stringify({ records }), { status: 200, headers: CORS });
      } catch (err) {
        return new Response(JSON.stringify({ records: [], error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── POST /api/socc-apply ─────────────────────────────────────────────────
    if (url.pathname === "/api/socc-apply" && request.method === "POST") {
      try {
        const body = await request.json();
        if (!body.name || !body.email) {
          return new Response(JSON.stringify({ success: false, error: "Name and email are required." }), { status: 400, headers: CORS });
        }

        const fields = {
          "Name":            body.name         || "",
          "Email":           body.email        || "",
          "Phone":           body.phone        || "",
          "Experience":      body.experience   || "",
          "Availability":    body.availability || "",
          "Resume Filename": body.resume_filename || "",
          "Applied At":      new Date().toISOString(),
          "Source":          "Google Ads — Barista Hiring Campaign",
        };

        // AI resume summary (fire before saving so we can include it)
        if (body.resume_base64 && body.resume_filename) {
          const resumeText = extractText(body.resume_base64);
          const summary    = await summariseResume(resumeText, body.name, env);
          if (summary) fields["Resume Summary"] = summary;
        }

        const atRes = await fetch(
          `https://api.airtable.com/v0/${AIRTABLE_BASE}/${SOCC_TABLE}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${env.AIRTABLE_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({ fields, typecast: true }),
          }
        );
        const data = await atRes.json();
        if (!atRes.ok) return new Response(JSON.stringify({ success: false, error: data.error?.message || "Submission failed." }), { status: 500, headers: CORS });
        return new Response(JSON.stringify({ success: true, id: data.id }), { status: 200, headers: CORS });

      } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── GET /api/planner/bundle?ns=X ─────────────────────────────────────────
    // Returns the full KV bundle for a planner namespace (fp, fp-ph, hsc)
    if (url.pathname === '/api/planner/bundle' && request.method === 'GET') {
      const ns = url.searchParams.get('ns');
      if (!ns) return new Response(JSON.stringify({ error: 'Missing ns param' }), { status: 400, headers: CORS });
      try {
        const raw = await env.PLANNER_DATA.get(`bundle:${ns}`);
        const data = raw ? JSON.parse(raw) : {};
        if (ns === 'fm-quotes') canonicalizeFmQuotesBundle(data);
        return new Response(JSON.stringify({ success: true, data }), { status: 200, headers: CORS });
      } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── POST /api/planner/sync  — live Toast/Cloudbeds/MarginEdge lookback ──
    if (url.pathname === '/api/planner/sync' && request.method === 'POST') {
      return handlePlannerSync(request, env, ctx);
    }
    if (url.pathname === '/api/planner/sync' && request.method === 'GET') {
      return handlePlannerSyncStatus(env);
    }
    if (url.pathname === '/api/planner/lyoy' && request.method === 'GET') {
      return handlePlannerLyoy(request, env);
    }
    if (url.pathname === '/api/petty-cash/toast' && (request.method === 'GET' || request.method === 'OPTIONS')) {
      return handlePettyCashToast(request, env);
    }

    // ── POST /api/planner/bundle?ns=X ─────────────────────────────────────────
    // Saves the full KV bundle for a planner namespace
    if (url.pathname === '/api/planner/bundle' && request.method === 'POST') {
      const ns = url.searchParams.get('ns');
      if (!ns) return new Response(JSON.stringify({ error: 'Missing ns param' }), { status: 400, headers: CORS });
      const MAX_BUNDLE = 25 * 1024 * 1024; // KV value cap; ARI 1.8.1 asks 25 MB + 413 not 500
      const cl = Number(request.headers.get('content-length') || 0);
      if (cl > MAX_BUNDLE) {
        return new Response(JSON.stringify({ success: false, error: 'Payload too large' }), { status: 413, headers: CORS });
      }
      try {
        const body = await request.json();
        const raw = await env.PLANNER_DATA.get(`bundle:${ns}`);
        const existing = raw ? JSON.parse(raw) : {};
        const merged = mergePlannerBundle(existing, body, ns);
        if (ns === 'fm-quotes') canonicalizeFmQuotesBundle(merged);
        const mergedJson = JSON.stringify(merged);
        if (mergedJson.length > MAX_BUNDLE) {
          return new Response(JSON.stringify({ success: false, error: 'Payload too large' }), { status: 413, headers: CORS });
        }
        await env.PLANNER_DATA.put(`bundle:${ns}`, mergedJson);
        const mail = notifyElkiesBallots(env, ns, existing, merged).catch((e) => {
          console.log("elkies-mail", String(e && e.message ? e.message : e));
        });
        if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(mail);
        else await mail;
        return new Response(JSON.stringify({ success: true }), { status: 200, headers: CORS });
      } catch (err) {
        const msg = String((err && err.message) || err);
        const tooBig = /too large|size limit|exceed|413/i.test(msg);
        return new Response(JSON.stringify({ success: false, error: tooBig ? 'Payload too large' : msg }), { status: tooBig ? 413 : 500, headers: CORS });
      }
    }

    // ── GET /api/maintenance-file ────────────────────────────────────────────
    // Supports:
    //   /api/maintenance-file?key=maint/id/filename
    //   /api/maintenance-file/maint/id/filename
    if ((url.pathname === '/api/maintenance-file' || url.pathname.startsWith('/api/maintenance-file/')) && request.method === 'GET') {
      let key = '';
      if (url.pathname.startsWith('/api/maintenance-file/')) {
        key = decodeURIComponent(url.pathname.slice('/api/maintenance-file/'.length));
      } else {
        const rawKey = url.searchParams.get('key') || '';
        key = decodeURIComponent(rawKey.replace(/%2[Ff]/g, '/'));
      }
      if (!key.startsWith('maint/') || key.includes('..')) {
        return new Response('Not found', { status: 404 });
      }
      try {
        const obj = await env.MAINTENANCE_UPLOADS.get(key);
        if (!obj) return new Response('Not found', { status: 404 });
        return new Response(obj.body, {
          headers: {
            'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
            'Cache-Control': 'private, max-age=86400',
            'Access-Control-Allow-Origin': '*',
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── POST /api/send-maintenance ───────────────────────────────────────────
    // multipart/form-data: field `data` (JSON string) + `files` (0+ File objects)
    // R2 + KV are the source of truth. Email is non-fatal.
    if (url.pathname === '/api/send-maintenance' && request.method === 'POST') {
      try {
        const formData = await request.formData();
        const raw = formData.get('data');
        const d = JSON.parse(typeof raw === 'string' ? raw : (raw || '{}'));
        const fileEntries = formData.getAll('files');

        const safeName = (name) => String(name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
        const origin = 'https://offers.hotelstcloud.com';
        const attachmentUrls = [];
        const fileNames = [];
        const fileErrors = [];

        for (const file of fileEntries) {
          if (!file) continue;
          let buf;
          try {
            buf = await file.arrayBuffer();
          } catch (e) {
            fileErrors.push('read:' + (e.message || e));
            continue;
          }
          if (!buf || !buf.byteLength) continue;
          const filename = safeName(file.name || ('photo-' + fileNames.length + '.jpg'));
          fileNames.push(filename);
          const r2Key = `maint/${d.id || 'unknown'}/${filename}`;
          try {
            await env.MAINTENANCE_UPLOADS.put(r2Key, buf, {
              httpMetadata: { contentType: file.type || 'application/octet-stream' },
            });
            attachmentUrls.push(`${origin}/api/maintenance-file/${r2Key.split('/').map(encodeURIComponent).join('/')}`);
          } catch (e) {
            fileErrors.push('r2:' + filename + ':' + (e.message || e));
          }
        }

        d.attachments = fileNames.length ? fileNames : (d.attachments || []);
        d.attachment_urls = attachmentUrls;
        d.file_errors = fileErrors;
        if (d.id) {
          try {
            let existing = {};
            try { existing = (await env.PLANNER_DATA.get(`maint:req:${d.id}`, { type: "json" })) || {}; } catch (_) {}
            const merged = Object.assign({}, existing, d, {
              attachments: fileNames.length ? fileNames : (d.attachments || existing.attachments || []),
              attachment_urls: attachmentUrls,
              notes: existing.notes || d.notes || "",
              status: existing.status || d.status || "new",
            });
            await env.PLANNER_DATA.put(`maint:req:${d.id}`, JSON.stringify(merged));
          } catch (_) { /* KV overlay is non-fatal */ }
        }

        const urgencyColor = d.urgency?.includes('Urgent') ? '#ff4d4d'
          : d.urgency?.includes('Soon') ? '#ffb347' : '#3de8c8';
        const urgencyLabel = d.urgency?.includes('Urgent') ? '🔴 Urgent — safety or major disruption'
          : d.urgency?.includes('Soon') ? '🟡 Soon — affecting operations'
          : '🟢 Flexible — when you get a chance';

        const row = (label, val) => `
          <tr>
            <td style="padding:10px 16px;font-size:13px;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:.05em;white-space:nowrap;width:180px;border-bottom:1px solid #2a2a2a;">${label}</td>
            <td style="padding:10px 16px;font-size:14px;color:#e8eaf0;border-bottom:1px solid #2a2a2a;">${val || '—'}</td>
          </tr>`;

        const divider = (label) => `
          <tr><td colspan="2" style="padding:14px 16px 6px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#4a9eff;border-bottom:1px solid #2a2a2a;">${label}</td></tr>`;

        const photoHtml = attachmentUrls.length
          ? attachmentUrls.map((u, i) => {
              const n = fileNames[i] || ('file-' + (i + 1));
              const isImg = /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(n);
              if (isImg) return `<p style="margin:8px 0;"><a href="${u}"><img src="${u}" alt="${n}" style="max-width:100%;border-radius:8px;border:1px solid #2e3250;"></a><br><a href="${u}" style="color:#4a9eff;font-size:12px;">${n}</a></p>`;
              return `<p style="margin:8px 0;"><a href="${u}" style="color:#4a9eff;">${n}</a></p>`;
            }).join('')
          : '';

        const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#0f1117;font-family:'Inter',system-ui,sans-serif;">
  <div style="max-width:620px;margin:32px auto;background:#1a1d27;border-radius:12px;overflow:hidden;border:1px solid #2e3250;">

    <div style="background:#12151f;padding:20px 24px;border-bottom:1px solid #2e3250;display:flex;align-items:center;gap:14px;">
      <div style="font-size:20px;font-weight:700;color:#e8eaf0;">Unbridled <span style="color:#4a9eff;">Properties</span></div>
      <div style="margin-left:auto;font-size:12px;color:#8b90a8;">Maintenance Request</div>
    </div>

    <div style="padding:18px 24px;background:#161920;border-bottom:1px solid #2e3250;">
      <div style="display:inline-block;padding:5px 14px;border-radius:20px;font-size:12px;font-weight:700;background:rgba(${urgencyColor === '#ff4d4d' ? '255,77,77' : urgencyColor === '#ffb347' ? '255,179,71' : '61,232,200'},.15);color:${urgencyColor};border:1px solid ${urgencyColor}33;">${urgencyLabel}</div>
    </div>

    <table style="width:100%;border-collapse:collapse;">
      ${divider('Location')}
      ${row('Building', d.building)}
      ${row('Suite / Address', d.suite)}
      ${row('Specific Area', d.location_detail)}
      ${divider('Submitted By')}
      ${row('Name', d.name)}
      ${row('Business / Org', d.tenant_org)}
      ${row('Email', d.email ? `<a href="mailto:${d.email}" style="color:#4a9eff;">${d.email}</a>` : null)}
      ${row('Phone', d.phone)}
      ${divider('The Issue')}
      ${row('Category', d.category)}
      ${row('Best Access Time', d.best_time)}
      <tr>
        <td style="padding:10px 16px;font-size:13px;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:.05em;vertical-align:top;border-bottom:1px solid #2a2a2a;">Description</td>
        <td style="padding:10px 16px;font-size:14px;color:#e8eaf0;border-bottom:1px solid #2a2a2a;white-space:pre-wrap;line-height:1.6;">${d.description || '—'}</td>
      </tr>
      ${photoHtml ? `<tr><td colspan="2" style="padding:12px 16px;border-bottom:1px solid #2a2a2a;">${photoHtml}</td></tr>` : ''}
      ${divider('Submitted')}
      ${row('Time', new Date(d.submitted_at).toLocaleString('en-US', {timeZone:'America/Denver',dateStyle:'medium',timeStyle:'short'}) + ' MT')}
      ${row('Tracker', `<a href="https://tools.fremontmakers.com/maintenance-tracker" style="color:#4a9eff;">Open Tracker →</a>`)}
    </table>

    <div style="padding:16px 24px;background:#12151f;border-top:1px solid #2e3250;font-size:12px;color:#8b90a8;text-align:center;">
      Unbridled Properties · Cañon City, CO · <a href="https://tools.fremontmakers.com/maintenance-tracker" style="color:#4a9eff;">Maintenance Tracker</a>
    </div>
  </div>
</body></html>`;

        let emailId = null;
        let emailError = null;
        try {
          const payload = {
            from: 'Unbridled Properties <noreply@fremontmakers.com>',
            to: ['suiteservices@unbridled.com'],
            subject: `[Maintenance] ${String(d.urgency || 'Request').split('—')[0].trim()} · ${d.building}${d.suite ? ' · ' + d.suite : ''} · ${d.name}`,
            html,
          };
          if (d.email) payload.reply_to = d.email;

          const resendResp = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${env.RESEND_API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });
          const resendData = await resendResp.json();
          if (!resendResp.ok) {
            emailError = resendData;
          } else {
            emailId = resendData.id || null;
          }
        } catch (e) {
          emailError = e.message || String(e);
        }

        d.email_id = emailId;
        d.email_error = emailError;
        if (d.id) {
          try {
            await env.PLANNER_DATA.put(`maint:req:${d.id}`, JSON.stringify(d));
          } catch (_) {}
        }

        return new Response(JSON.stringify({
          success: !emailError,
          id: emailId,
          attachment_urls: attachmentUrls,
          file_errors: fileErrors,
          error: emailError,
        }), { status: 200, headers: CORS });
      } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: CORS });
      }
    }

    // ── DELETE /api/kv?ns=X&key=Y ────────────────────────────────────────────
    if (url.pathname === '/api/kv' && request.method === 'DELETE') {
      const ns = url.searchParams.get('ns') || 'default';
      const key = url.searchParams.get('key');
      if (!key) return new Response(JSON.stringify({ error: 'key required' }), { status: 400, headers: CORS });
      await env.PLANNER_DATA.delete(`${ns}:${key}`);
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: CORS });
    }

    // ── GET /api/kv?ns=X&key=Y ───────────────────────────────────────────────
    if (url.pathname === '/api/kv' && request.method === 'GET') {
      const ns = url.searchParams.get('ns') || 'default';
      const key = url.searchParams.get('key');
      if (!key) return new Response(JSON.stringify({ error: 'key required' }), { status: 400, headers: CORS });
      const val = await env.PLANNER_DATA.get(`${ns}:${key}`, { type: 'json' });
      return new Response(JSON.stringify(val), { status: 200, headers: CORS });
    }

    // ── PUT /api/kv?ns=X&key=Y ───────────────────────────────────────────────
    if (url.pathname === '/api/kv' && request.method === 'PUT') {
      const ns = url.searchParams.get('ns') || 'default';
      const key = url.searchParams.get('key');
      if (!key) return new Response(JSON.stringify({ error: 'key required' }), { status: 400, headers: CORS });
      const body = await request.json();
      await env.PLANNER_DATA.put(`${ns}:${key}`, JSON.stringify(body));
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: CORS });
    }

    // ── GET /api/kv/list?ns=X&prefix=Y ──────────────────────────────────────
    if (url.pathname === '/api/kv/list' && request.method === 'GET') {
      const ns = url.searchParams.get('ns') || 'default';
      const prefix = url.searchParams.get('prefix') || '';
      const list = await env.PLANNER_DATA.list({ prefix: `${ns}:${prefix}` });
      // Strip the ns: prefix from keys before returning
      const keys = list.keys.map(k => k.name.slice(ns.length + 1));
      return new Response(JSON.stringify({ keys }), { status: 200, headers: CORS });
    }

    // ── GET /private-docs/*  — executed leases / policies (not in public git) ─
    if (url.pathname.startsWith("/private-docs/")) {
      const assetRequest = new Request(request, {
        headers: new Headers({ ...Object.fromEntries(request.headers), "Cache-Control": "no-cache" }),
      });
      const response = await env.ASSETS.fetch(assetRequest);
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "private, no-store");
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(response.body, { status: response.status, headers });
    }

    // ── All other requests → static assets ──────────────────────────────────
    // Bypass Cloudflare edge cache for HTML files — pass cf-cache-skip
    const assetRequest = new Request(request, {
      headers: new Headers({ ...Object.fromEntries(request.headers), 'Cache-Control': 'no-cache' }),
    });
    const response = await env.ASSETS.fetch(assetRequest);

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const newHeaders = new Headers(response.headers);
      newHeaders.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      newHeaders.set('Pragma', 'no-cache');
      newHeaders.set('Expires', '0');
      newHeaders.set('Surrogate-Control', 'no-store');
      newHeaders.delete('ETag');
      newHeaders.delete('Last-Modified');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    return response;
  },

  async scheduled(event, env, ctx) {
    const cron = event && event.cron;
    if (cron && cron.includes("*/5")) {
      ctx.waitUntil(pollFmGmail(env));
      return;
    }
    ctx.waitUntil(handleHrSavingsScan(env));
    ctx.waitUntil(sendQueuedGiftCardEmails(env));
  },
};
