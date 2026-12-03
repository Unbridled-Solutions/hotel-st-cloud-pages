/**
 * Hotel St. Cloud standalone event tickets (Stripe Checkout).
 * Murder mystery + Christmas lights only. Never Jeep / room nights.
 */

const PRICES = {
  "hsc-mm-adult": "price_1UEFDLCYPk1DQzaWAOcPZpAu",
  "hsc-mm-early": "price_1UK7OKCYPk1DQzaW9vX2vQYx",
  "hsc-mm-regular": "price_1UK7OKCYPk1DQzaWLB038Uiz",
  "hsc-lights-adult": "price_1UEFDLCYPk1DQzaWH4FAJHNf",
  "hsc-lights-child": "price_1UEFDMCYPk1DQzaWtqD6Gvq8",
  "hsc-lights-family": "price_1UEFDMCYPk1DQzaWS6TPn5wS",
};

/** Early bird through Oct 23, 2026 (America/Denver). After that, $114. */
const MM_EARLY_ENDS_MS = Date.parse("2026-10-24T06:00:00.000Z");

const MM_ENTREES = {
  tenderloin: "6oz Tenderloin",
  piccata: "Chicken Piccata",
  salmon: "Honey Lavender Salmon",
  veg: "Vegetarian / vegan (kitchen will follow up)",
};

const MM_CAP = 60;
/** Two extra seats after public sellout. Public lander stays sold out. */
const MM_STAFF_HOLD = 2;
const MM_STAFF_HOLD_KEY = "mmhold-oct30-2";

function murderLookup() {
  return Date.now() < MM_EARLY_ENDS_MS ? "hsc-mm-early" : "hsc-mm-regular";
}

function murderTicketType(lookup) {
  return lookup === "hsc-mm-early" ? "early" : "regular";
}

const EVENTS = {
  "murder-mystery": {
    name: "Murder in Buffalo Chip",
    date: "2026-10-30",
    successPath: "/murder-mystery/thanks/",
    cancelPath: "/murder-mystery/",
  },
  "christmas-lights": {
    name: "Christmas Lights Tour with Hotel St. Cloud",
    date: "",
    successPath: "/christmas-lights/thanks/",
    cancelPath: "/christmas-lights/",
    dates: {
      "2026-12-10": "Thursday, December 10, 2026",
      "2026-12-22": "Tuesday, December 22, 2026",
    },
  },
  "fortune-at-midnight": {
    name: "Fortune at Midnight",
    date: "2026-12-31",
    dateLabel: "Thursday, December 31, 2026",
    successPath: "/fortune-at-midnight/thanks/",
    cancelPath: "/fortune-at-midnight/",
  },
  "holiday-cocktail-class": {
    name: "Holiday cocktail class",
    date: "2026-12-20",
    dateLabel: "Sunday, December 20, 2026",
    successPath: "/war-room-wonderland/thanks/",
    cancelPath: "/war-room-wonderland/",
  },
  "vintage-1887": {
    name: "Vintage 1887 wine tasting",
    date: "",
    successPath: "/vintage-1887/thanks/",
    cancelPath: "/vintage-1887/",
    dates: {
      "2027-01-14": { theme: "Colorado Uncorked", label: "Thursday, January 14, 2027" },
      "2027-02-11": { theme: "Old World, New World", label: "Thursday, February 11, 2027" },
      "2027-03-11": { theme: "Blind tasting", label: "Thursday, March 11, 2027" },
      "2027-04-08": { theme: "Spring whites and rosé", label: "Thursday, April 8, 2027" },
    },
  },
};

/* Fortune at Midnight (NYE at Hotel St. Cloud).
   Early bird $75 through Dec 25; last call $85 Dec 26-31.
   Cutoff: Dec 26 00:00 America/Denver (MST, UTC-7) = 2026-12-26T07:00:00Z. */
const FAM_EARLY_ENDS_MS = Date.parse("2026-12-26T07:00:00.000Z");
const FAM_EARLY_LOOKUP = "hsc-fam-early";
const FAM_LAST_LOOKUP = "hsc-fam-last-call";
const FAM_PRICE_SEED = {
  "hsc-fam-early": { cents: 7500, tier: "early" },
  "hsc-fam-last-call": { cents: 8500, tier: "last-call" },
};
/* Online ticket cap. Same inventory as Cloudbeds room packages; staff lower
   the remaining count manually as room packages come over. Editable in KV
   (events:fam-cap) without a redeploy; default seeds at 70. */
/** Christmas Lights nights closed to new checkout. Dec 22 sold out Nov 23, 2026 (heads over 40 with 2-and-under). */
const LIGHTS_SOLD_OUT = ["2026-12-22"];

const FAM_DEFAULT_CAP = 70;
const FAM_MAX_PER_CHECKOUT = 10;

/* Holiday cocktail class (War Room Wonderland), Dec 20 2026.
   $60 ticket, 20% untaxed gratuity, 16 seats, 8 per order.
   Cap is KV events:hcc-cap; default 16. Holds cover open Checkout sessions. */
const HCC_TICKET_LOOKUP = "hsc-hcc-ticket";
const HCC_GRAT_LOOKUP = "hsc-hcc-gratuity";
const HCC_PRICE_SEED = {
  "hsc-hcc-ticket": { cents: 6000, kind: "ticket", taxCode: "" },
  "hsc-hcc-gratuity": { cents: 1200, kind: "gratuity", taxCode: "txcd_20030000" },
};
const HCC_DEFAULT_CAP = 16;
const HCC_MAX_PER_CHECKOUT = 8;
const HCC_HOLD_TTL_SEC = 30 * 60;

/* Vintage 1887 wine tasting, second Thursdays 6–8 PM in the 1887 dining room.
   $65 ticket, 20% untaxed gratuity, 24 seats per date, 8 per order.
   Sales stop at 2 PM America/Denver on the tasting day.
   Cap is KV events:v1887-cap; default 24 per night. Holds cover open Checkout sessions. */
const V1887_TICKET_LOOKUP = "hsc-v1887-ticket";
const V1887_GRAT_LOOKUP = "hsc-v1887-gratuity";
const V1887_PRICE_SEED = {
  "hsc-v1887-ticket": { cents: 6500, kind: "ticket", taxCode: "" },
  "hsc-v1887-gratuity": { cents: 1300, kind: "gratuity", taxCode: "txcd_20030000" },
};
const V1887_DEFAULT_CAP = 24;
const V1887_MAX_PER_CHECKOUT = 8;
const V1887_HOLD_TTL_SEC = 30 * 60;
const V1887_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function v1887Night(iso) {
  const row = EVENTS["vintage-1887"] && EVENTS["vintage-1887"].dates && EVENTS["vintage-1887"].dates[iso];
  return row || null;
}

function v1887CutoffPassed(iso) {
  // 2 PM America/Denver on the tasting day. MST UTC-7 / MDT UTC-6.
  const parts = String(iso || "").split("-").map(Number);
  if (parts.length !== 3 || !parts[0]) return true;
  const probe = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 19, 0, 0)); // 12:00 UTC-7
  const denver = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", timeZoneName: "shortOffset" }).formatToParts(probe);
  const tz = (denver.find((x) => x.type === "timeZoneName") || {}).value || "GMT-7";
  const m = tz.match(/GMT([+-]\d+)/);
  const offsetH = m ? Number(m[1]) : -7;
  const cutoff = Date.UTC(parts[0], parts[1] - 1, parts[2], 14 - offsetH, 0, 0);
  return Date.now() >= cutoff;
}

function v1887NightLabel(iso) {
  const n = v1887Night(iso);
  if (!n) return "";
  return n.label + ": " + n.theme;
}

function v1887MonthDay(iso) {
  const parts = String(iso || "").split("-").map(Number);
  if (parts.length !== 3 || !parts[1]) return iso;
  return V1887_MONTHS[parts[1] - 1] + " " + parts[2];
}

function famLookup() {
  return Date.now() < FAM_EARLY_ENDS_MS ? FAM_EARLY_LOOKUP : FAM_LAST_LOOKUP;
}

async function famCapConfig(env) {
  let cfg = null;
  try {
    cfg = await env.PLANNER_DATA.get("events:fam-cap", { type: "json" });
  } catch {
    cfg = null;
  }
  if (!cfg || typeof cfg !== "object") cfg = {};
  const onlineCap = Number.isFinite(Number(cfg.onlineCap)) ? Number(cfg.onlineCap) : FAM_DEFAULT_CAP;
  const manualSold = Number.isFinite(Number(cfg.manualSold)) ? Number(cfg.manualSold) : 0;
  return { onlineCap, manualSold, updatedAt: cfg.updatedAt || 0, by: cfg.by || "" };
}

async function famTicketsSold(env) {
  const index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
  let sold = 0;
  for (const id of index.slice(0, 500)) {
    const row = await env.PLANNER_DATA.get("events:order:" + id, { type: "json" });
    if (!row || row.event !== "fortune-at-midnight") continue;
    if (!orderIsPaid(row)) continue;
    sold += qty(row.adults) || qty(row.ticketCount) || 1;
  }
  return sold;
}

async function famRemaining(env) {
  const cfg = await famCapConfig(env);
  const sold = await famTicketsSold(env);
  const left = Math.max(0, cfg.onlineCap - cfg.manualSold - sold);
  return { ...cfg, sold, left, soldOut: left <= 0 };
}

async function hccCapConfig(env) {
  let cfg = null;
  try {
    cfg = await env.PLANNER_DATA.get("events:hcc-cap", { type: "json" });
  } catch {
    cfg = null;
  }
  if (!cfg || typeof cfg !== "object") cfg = {};
  const onlineCap = Number.isFinite(Number(cfg.onlineCap)) ? Number(cfg.onlineCap) : HCC_DEFAULT_CAP;
  const manualSold = Number.isFinite(Number(cfg.manualSold)) ? Number(cfg.manualSold) : 0;
  return { onlineCap, manualSold, updatedAt: cfg.updatedAt || 0, by: cfg.by || "" };
}

async function hccTicketsSold(env) {
  const index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
  let sold = 0;
  for (const id of index.slice(0, 500)) {
    const row = await env.PLANNER_DATA.get("events:order:" + id, { type: "json" });
    if (!row || row.event !== "holiday-cocktail-class") continue;
    if (!orderIsPaid(row)) continue;
    sold += qty(row.adults) || qty(row.ticketCount) || 1;
  }
  return sold;
}

async function hccHolds(env) {
  let holds = 0;
  try {
    const index = (await env.PLANNER_DATA.get("events:hcc-hold-index", { type: "json" })) || [];
    const keep = [];
    const now = Date.now();
    for (const id of index.slice(0, 200)) {
      const row = await env.PLANNER_DATA.get("events:hcc-hold:" + id, { type: "json" });
      if (!row) continue;
      if (Number(row.exp || 0) < now) continue;
      if (row.paid) continue;
      holds += qty(row.tickets) || 0;
      keep.push(id);
    }
    if (keep.length !== index.length) {
      try { await env.PLANNER_DATA.put("events:hcc-hold-index", JSON.stringify(keep)); } catch {}
    }
  } catch {
    holds = 0;
  }
  return holds;
}

async function hccRemaining(env) {
  const cfg = await hccCapConfig(env);
  const sold = await hccTicketsSold(env);
  const held = await hccHolds(env);
  const left = Math.max(0, cfg.onlineCap - cfg.manualSold - sold - held);
  return { ...cfg, sold, held, left, soldOut: left <= 0 };
}

async function hccSaveHold(env, sessionId, tickets) {
  const id = String(sessionId || "");
  if (!id) return;
  const row = { id, tickets: qty(tickets), exp: Date.now() + HCC_HOLD_TTL_SEC * 1000, paid: false };
  await env.PLANNER_DATA.put("events:hcc-hold:" + id, JSON.stringify(row), { expirationTtl: HCC_HOLD_TTL_SEC + 60 });
  let index = [];
  try { index = (await env.PLANNER_DATA.get("events:hcc-hold-index", { type: "json" })) || []; } catch { index = []; }
  if (!index.includes(id)) {
    index.unshift(id);
    if (index.length > 200) index = index.slice(0, 200);
    await env.PLANNER_DATA.put("events:hcc-hold-index", JSON.stringify(index));
  }
}

async function hccClearHold(env, sessionId) {
  const id = String(sessionId || "");
  if (!id) return;
  try {
    const row = await env.PLANNER_DATA.get("events:hcc-hold:" + id, { type: "json" });
    if (row) {
      row.paid = true;
      await env.PLANNER_DATA.put("events:hcc-hold:" + id, JSON.stringify(row), { expirationTtl: 3600 });
    }
  } catch {}
}

async function v1887CapConfig(env) {
  let cfg = null;
  try {
    cfg = await env.PLANNER_DATA.get("events:v1887-cap", { type: "json" });
  } catch {
    cfg = null;
  }
  if (!cfg || typeof cfg !== "object") cfg = {};
  const onlineCap = Number.isFinite(Number(cfg.onlineCap)) ? Number(cfg.onlineCap) : V1887_DEFAULT_CAP;
  const manualSold = (cfg.manualSold && typeof cfg.manualSold === "object") ? cfg.manualSold : {};
  return { onlineCap, manualSold, updatedAt: cfg.updatedAt || 0, by: cfg.by || "" };
}

function v1887OrderIso(row) {
  const raw = String(row.eventDateIso || row.eventDate || "").trim();
  const iso = raw.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && v1887Night(iso)) return iso;
  for (const [k, v] of Object.entries((EVENTS["vintage-1887"] && EVENTS["vintage-1887"].dates) || {})) {
    if (raw.indexOf(k) >= 0) return k;
    if (v && raw.indexOf(v.theme) >= 0) return k;
  }
  return "";
}

async function v1887TicketsSold(env, iso) {
  const index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
  let sold = 0;
  for (const id of index.slice(0, 500)) {
    const row = await env.PLANNER_DATA.get("events:order:" + id, { type: "json" });
    if (!row || row.event !== "vintage-1887") continue;
    if (!orderIsPaid(row)) continue;
    if (iso && v1887OrderIso(row) !== iso) continue;
    sold += qty(row.adults) || qty(row.ticketCount) || 1;
  }
  return sold;
}

async function v1887Holds(env, iso) {
  let holds = 0;
  try {
    const index = (await env.PLANNER_DATA.get("events:v1887-hold-index", { type: "json" })) || [];
    const keep = [];
    const now = Date.now();
    for (const id of index.slice(0, 200)) {
      const row = await env.PLANNER_DATA.get("events:v1887-hold:" + id, { type: "json" });
      if (!row) continue;
      if (Number(row.exp || 0) < now) continue;
      if (row.paid) continue;
      if (iso && row.eventDate !== iso) continue;
      holds += qty(row.tickets) || 0;
      keep.push(id);
    }
    if (keep.length !== index.length) {
      try { await env.PLANNER_DATA.put("events:v1887-hold-index", JSON.stringify(keep)); } catch {}
    }
  } catch {
    holds = 0;
  }
  return holds;
}

async function v1887Remaining(env, iso) {
  const cfg = await v1887CapConfig(env);
  const sold = await v1887TicketsSold(env, iso);
  const held = await v1887Holds(env, iso);
  const manual = Number.isFinite(Number(cfg.manualSold[iso])) ? Number(cfg.manualSold[iso]) : 0;
  const left = Math.max(0, cfg.onlineCap - manual - sold - held);
  return { ...cfg, sold, held, manual, left, soldOut: left <= 0, eventDate: iso };
}

async function v1887SaveHold(env, sessionId, tickets, iso) {
  const id = String(sessionId || "");
  if (!id) return;
  const row = { id, tickets: qty(tickets), eventDate: iso, exp: Date.now() + V1887_HOLD_TTL_SEC * 1000, paid: false };
  await env.PLANNER_DATA.put("events:v1887-hold:" + id, JSON.stringify(row), { expirationTtl: V1887_HOLD_TTL_SEC + 60 });
  let index = [];
  try { index = (await env.PLANNER_DATA.get("events:v1887-hold-index", { type: "json" })) || []; } catch { index = []; }
  if (!index.includes(id)) {
    index.unshift(id);
    if (index.length > 200) index = index.slice(0, 200);
    await env.PLANNER_DATA.put("events:v1887-hold-index", JSON.stringify(index));
  }
}

async function v1887ClearHold(env, sessionId) {
  const id = String(sessionId || "");
  if (!id) return;
  try {
    const row = await env.PLANNER_DATA.get("events:v1887-hold:" + id, { type: "json" });
    if (row) {
      row.paid = true;
      await env.PLANNER_DATA.put("events:v1887-hold:" + id, JSON.stringify(row), { expirationTtl: 3600 });
    }
  } catch {}
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function originOf(request) {
  const url = new URL(request.url);
  if (url.hostname.endsWith("hotelstcloud.com") || url.hostname.includes("workers.dev")) {
    return "https://offers.hotelstcloud.com";
  }
  return url.origin;
}

function stripeKey(env, event, sessionId) {
  const sid = String(sessionId || "");
  if (sid.startsWith("cs_test_") && env.STRIPE_TEST_SECRET_KEY) return env.STRIPE_TEST_SECRET_KEY;
  return env.STRIPE_SECRET_KEY;
}

async function stripePost(env, path, params, key) {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    body.append(k, String(v));
  }
  const res = await fetch("https://api.stripe.com/v1" + path, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + (key || env.STRIPE_SECRET_KEY),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const data = await res.json();
  data._http = res.status;
  return data;
}

async function stripeGet(env, path, key) {
  const res = await fetch("https://api.stripe.com/v1" + path, {
    headers: { Authorization: "Bearer " + (key || env.STRIPE_SECRET_KEY) },
  });
  return res.json();
}

async function priceIdForLookup(env, lookup, key) {
  const data = await stripeGet(env, "/prices?lookup_keys[]=" + encodeURIComponent(lookup) + "&active=true&limit=1", key);
  if (data.data && data.data[0] && data.data[0].id) return data.data[0].id;
  // Fortune at Midnight: create the product + price once, idempotent by lookup_key.
  const fam = FAM_PRICE_SEED[lookup];
  if (fam) {
    // Reuse the one FAM product if it already exists; only create it once.
    // Product id is cached in KV so a failed lookup never orphans a product.
    let productId = "";
    try { productId = (await env.PLANNER_DATA.get("events:fam-product")) || ""; } catch { productId = ""; }
    if (!productId) {
      const product = await stripePost(env, "/products", {
        name: "Fortune at Midnight — NYE at Hotel St. Cloud",
        active: "true",
        "metadata[event]": "fortune-at-midnight",
      }, key);
      if (!product.id) return "";
      productId = product.id;
      try { await env.PLANNER_DATA.put("events:fam-product", productId); } catch {}
    }
    const price = await stripePost(env, "/prices", {
      product: productId,
      currency: "usd",
      unit_amount: String(fam.cents),
      lookup_key: lookup,
      tax_behavior: "exclusive",
      "metadata[event]": "fortune-at-midnight",
      "metadata[tier]": fam.tier,
    }, key);
    if (price.id) return price.id;
  }
  const hcc = HCC_PRICE_SEED[lookup];
  if (hcc) {
    const kvKey = "events:hcc-product-" + hcc.kind;
    let productId = "";
    try { productId = (await env.PLANNER_DATA.get(kvKey)) || ""; } catch { productId = ""; }
    if (!productId) {
      const productParams = {
        name: hcc.kind === "gratuity"
          ? "Gratuity, 20% · Holiday cocktail class"
          : "Holiday cocktail class, Dec 20",
        active: "true",
        "metadata[event]": "holiday-cocktail-class",
        "metadata[kind]": hcc.kind,
      };
      if (hcc.taxCode) productParams.tax_code = hcc.taxCode;
      const product = await stripePost(env, "/products", productParams, key);
      if (!product.id) return "";
      productId = product.id;
      try { await env.PLANNER_DATA.put(kvKey, productId); } catch {}
    } else if (hcc.taxCode) {
      try { await stripePost(env, "/products/" + productId, { tax_code: hcc.taxCode }, key); } catch {}
    }
    const price = await stripePost(env, "/prices", {
      product: productId,
      currency: "usd",
      unit_amount: String(hcc.cents),
      lookup_key: lookup,
      tax_behavior: "exclusive",
      "metadata[event]": "holiday-cocktail-class",
      "metadata[kind]": hcc.kind,
    }, key);
    if (price.id) return price.id;
  }
  const v1887 = V1887_PRICE_SEED[lookup];
  if (v1887) {
    const kvKey = "events:v1887-product-" + v1887.kind;
    let productId = "";
    try { productId = (await env.PLANNER_DATA.get(kvKey)) || ""; } catch { productId = ""; }
    if (!productId) {
      const productParams = {
        name: v1887.kind === "gratuity"
          ? "Gratuity, 20% · Vintage 1887 wine tasting"
          : "Vintage 1887 wine tasting",
        active: "true",
        "metadata[event]": "vintage-1887",
        "metadata[kind]": v1887.kind,
      };
      if (v1887.taxCode) productParams.tax_code = v1887.taxCode;
      const product = await stripePost(env, "/products", productParams, key);
      if (!product.id) return "";
      productId = product.id;
      try { await env.PLANNER_DATA.put(kvKey, productId); } catch {}
    } else if (v1887.taxCode) {
      try { await stripePost(env, "/products/" + productId, { tax_code: v1887.taxCode }, key); } catch {}
    }
    const price = await stripePost(env, "/prices", {
      product: productId,
      currency: "usd",
      unit_amount: String(v1887.cents),
      lookup_key: lookup,
      tax_behavior: "exclusive",
      "metadata[event]": "vintage-1887",
      "metadata[kind]": v1887.kind,
    }, key);
    if (price.id) return price.id;
  }
  return "";
}

/** CPA 4 Nov 2026: bus tickets are not taxed. Blank tax_code inherits Mystery food default. */
const LIGHTS_TAX_CODE = "txcd_20030000"; // General – Services → $0 in Colorado

async function ensureLightsNontax(env, key) {
  const lookups = ["hsc-lights-adult", "hsc-lights-child", "hsc-lights-family"];
  const stamped = [];
  for (const lookup of lookups) {
    const found = await stripeGet(
      env,
      "/prices?lookup_keys[]=" + encodeURIComponent(lookup) + "&active=true&expand[]=data.product&limit=1",
      key
    );
    const price = found.data && found.data[0];
    if (!price) {
      stamped.push({ lookup, error: "no price" });
      continue;
    }
    const prod = typeof price.product === "object" ? price.product : null;
    const prodId = prod && prod.id ? prod.id : typeof price.product === "string" ? price.product : "";
    const current = (prod && prod.tax_code) || null;
    if (!prodId) {
      stamped.push({ lookup, error: "no product" });
      continue;
    }
    if (current === LIGHTS_TAX_CODE) {
      stamped.push({ lookup, product: prodId, tax_code: current, action: "ok" });
      continue;
    }
    const patched = await stripePost(env, "/products/" + prodId, { tax_code: LIGHTS_TAX_CODE }, key);
    stamped.push({
      lookup,
      product: prodId,
      from: current,
      tax_code: patched.tax_code || null,
      action: patched.tax_code === LIGHTS_TAX_CODE ? "stamped" : "fail",
      err: patched.error ? patched.error.message : null,
    });
  }
  return stamped;
}

function qty(v) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function buildLineItems(event, body) {
  const items = [];
  if (event === "murder-mystery") {
    const n = qty(body.tickets || body.adults || body.qty);
    const lookup = murderLookup();
    if (n) items.push({ price: PRICES[lookup], quantity: n, lookup });
  } else if (event === "christmas-lights") {
    const a = qty(body.adults);
    const c = qty(body.children);
    const f = qty(body.family);
    if (a) items.push({ price: PRICES["hsc-lights-adult"], quantity: a, lookup: "hsc-lights-adult" });
    if (c) items.push({ price: PRICES["hsc-lights-child"], quantity: c, lookup: "hsc-lights-child" });
    if (f) items.push({ price: PRICES["hsc-lights-family"], quantity: f, lookup: "hsc-lights-family" });
  } else if (event === "fortune-at-midnight") {
    const n = qty(body.tickets || body.adults || body.qty);
    const lookup = famLookup();
    if (n) items.push({ price: "", quantity: n, lookup });
  } else if (event === "holiday-cocktail-class") {
    const n = qty(body.tickets || body.adults || body.qty);
    if (n) {
      items.push({ price: "", quantity: n, lookup: HCC_TICKET_LOOKUP, kind: "ticket" });
      items.push({ price: "", quantity: n, lookup: HCC_GRAT_LOOKUP, kind: "gratuity" });
    }
  } else if (event === "vintage-1887") {
    const n = qty(body.tickets || body.adults || body.qty);
    if (n) {
      items.push({ price: "", quantity: n, lookup: V1887_TICKET_LOOKUP, kind: "ticket" });
      items.push({ price: "", quantity: n, lookup: V1887_GRAT_LOOKUP, kind: "gratuity" });
    }
  }
  return items;
}

function ordersAuthed(request, env) {
  const key = env.EVENT_ORDERS_KEY;
  if (!key) return false;
  const url = new URL(request.url);
  const sent = request.headers.get("x-event-key") || url.searchParams.get("key") || "";
  return sent === key;
}

async function saveOrder(env, order) {
  const id = order.id;
  await env.PLANNER_DATA.put("events:order:" + id, JSON.stringify(order));
  let index = [];
  try {
    index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
  } catch {
    index = [];
  }
  if (!index.includes(id)) {
    index.unshift(id);
    if (index.length > 2000) index = index.slice(0, 2000);
    await env.PLANNER_DATA.put("events:index", JSON.stringify(index));
  }
}

function orderFromSession(session, extra = {}) {
  const meta = session.metadata || {};
  const customer = session.customer_details || {};
  return {
    id: session.id,
    event: meta.event || extra.event || "",
    eventName: meta.eventName || extra.eventName || "",
    eventDate: meta.eventDate || extra.eventDate || "",
    eventDateIso: meta.eventDateIso || extra.eventDateIso || "",
    theme: meta.theme || extra.theme || "",
    name: meta.name || customer.name || "",
    email: session.customer_email || customer.email || meta.email || "",
    phone: meta.phone || customer.phone || "",
    adults: meta.adults || "0",
    children: meta.children || "0",
    family: meta.family || "0",
    under3: meta.under3 || "0",
    wantRoom: meta.wantRoom || "no",
    notes: meta.notes || "",
    ticketType: meta.ticketType || extra.ticketType || "",
    ticketLookup: meta.ticketLookup || extra.ticketLookup || "",
    entreeTenderloin: meta.entreeTenderloin || extra.entreeTenderloin || "0",
    entreePiccata: meta.entreePiccata || extra.entreePiccata || "0",
    entreeSalmon: meta.entreeSalmon || extra.entreeSalmon || "0",
    entreeVeg: meta.entreeVeg || extra.entreeVeg || "0",
    entreeA: meta.entreeA || extra.entreeA || "0",
    entreeB: meta.entreeB || extra.entreeB || "0",
    amount: extra.taxRefunded
      ? (session.amount_subtotal || extra.subtotal || extra.amount || 0)
      : (session.amount_total || extra.amount || 0),
    subtotal: session.amount_subtotal || extra.subtotal || 0,
    taxOriginal: extra.taxOriginal || (session.total_details && session.total_details.amount_tax) || extra.tax || 0,
    taxRefunded: Number(extra.taxRefunded || 0),
    tax: extra.taxRefunded
      ? Math.max(0, Number(extra.taxOriginal || (session.total_details && session.total_details.amount_tax) || extra.tax || 0) - Number(extra.taxRefunded || 0))
      : ((session.total_details && session.total_details.amount_tax) || extra.tax || 0),
    currency: session.currency || "usd",
    paymentStatus: session.payment_status || "",
    status: extra.status || "new",
    created: session.created ? session.created * 1000 : Date.now(),
    staffNotes: extra.staffNotes || "",
    refundStatus: extra.refundStatus || "",
    refundNotes: extra.refundNotes || "",
    workedBy: extra.workedBy || "",
    activity: Array.isArray(extra.activity) ? extra.activity : [],
    guestEmailId: extra.guestEmailId || "",
    deskEmailId: extra.deskEmailId || "",
    emailError: extra.emailError || "",
    stripeFee: extra.stripeFee || 0,
    net: extra.net || 0,
    feeEstimated: extra.feeEstimated || false,
    ticketCount: extra.ticketCount || 0,
    feePerTicket: extra.feePerTicket || 0,
    netPerTicket: extra.netPerTicket || 0,
  };
}

function paidTicketCount(order) {
  if (order.event === "murder-mystery") return qty(order.adults) || 1;
  if (order.event === "fortune-at-midnight" || order.event === "holiday-cocktail-class" || order.event === "vintage-1887") {
    return qty(order.adults) || qty(order.ticketCount) || 1;
  }
  const n = qty(order.adults) + qty(order.children) + qty(order.family) * 4;
  return n || 1;
}

function orderIsPaid(order) {
  const st = String(order.status || "").toLowerCase();
  if (st === "cancelled" || st === "canceled" || st === "refunded") return false;
  const pay = String(order.paymentStatus || "").toLowerCase();
  if (pay && pay !== "paid" && pay !== "complete") return false;
  return true;
}

async function murderTicketsSold(env) {
  const index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
  let sold = 0;
  for (const id of index.slice(0, 500)) {
    const row = await env.PLANNER_DATA.get("events:order:" + id, { type: "json" });
    if (!row || row.event !== "murder-mystery") continue;
    if (!orderIsPaid(row)) continue;
    sold += qty(row.adults) || qty(row.ticketCount);
  }
  return sold;
}

async function attachStripeFees(env, order) {
  if (order.stripeFee && order.net && !order.feeEstimated) {
    const n = paidTicketCount(order);
    order.ticketCount = n;
    order.feePerTicket = Math.round(order.stripeFee / n);
    order.netPerTicket = Math.round(order.net / n);
    return order;
  }
  try {
    const expanded = await stripeGet(
      env,
      "/checkout/sessions/" + order.id + "?expand[]=payment_intent.latest_charge.balance_transaction",
      stripeKey(env, order.event, order.id)
    );
    const pi = expanded.payment_intent;
    const charge = pi && typeof pi === "object" ? pi.latest_charge : null;
    const bt = charge && typeof charge === "object" ? charge.balance_transaction : null;
    if (bt && typeof bt === "object" && (bt.fee != null || bt.net != null)) {
      order.stripeFee = Number(bt.fee || 0);
      order.net = Number(bt.net != null ? bt.net : order.amount - order.stripeFee);
      order.feeEstimated = false;
    } else {
      order.stripeFee = Math.round(Number(order.amount || 0) * 0.029 + 30);
      order.net = Number(order.amount || 0) - order.stripeFee;
      order.feeEstimated = true;
    }
  } catch {
    order.stripeFee = Math.round(Number(order.amount || 0) * 0.029 + 30);
    order.net = Number(order.amount || 0) - order.stripeFee;
    order.feeEstimated = true;
  }
  const n = paidTicketCount(order);
  order.ticketCount = n;
  order.feePerTicket = Math.round((order.stripeFee || 0) / n);
  order.netPerTicket = Math.round((order.net || 0) / n);
  return order;
}

/** Stripe Tax "Automatic Taxes" product fees. Not card processing. Bank = Net − this. Mystery closed $31.37. */
async function stripeTaxProductFees(env) {
  const key = "events:stripe-tax-fees";
  try {
    const cached = await env.PLANNER_DATA.get(key, { type: "json" });
    if (cached && cached.cents != null && Date.now() - Number(cached.at || 0) < 10 * 60 * 1000) {
      return cached;
    }
  } catch (_) {}
  const secret = env.STRIPE_SECRET_KEY;
  if (!secret || !String(secret).startsWith("sk_live")) {
    return { cents: 0, at: Date.now(), skipped: true };
  }
  let cents = 0;
  let starting = "";
  try {
    for (let i = 0; i < 25; i++) {
      const qs = "/balance_transactions?type=stripe_fee&limit=100" + (starting ? "&starting_after=" + starting : "");
      const data = await stripeGet(env, qs, secret);
      const rows = data.data || [];
      for (const row of rows) {
        const desc = String(row.description || "");
        if (/Automatic Taxes/i.test(desc)) cents += Math.abs(Number(row.amount || 0));
      }
      if (!data.has_more || !rows.length) break;
      starting = rows[rows.length - 1].id;
    }
  } catch (_) {
    try {
      const cached = await env.PLANNER_DATA.get(key, { type: "json" });
      if (cached && cached.cents != null) return cached;
    } catch (__) {}
    return { cents: 0, at: Date.now(), error: true };
  }
  const pack = { cents, at: Date.now() };
  try { await env.PLANNER_DATA.put(key, JSON.stringify(pack)); } catch (_) {}
  return pack;
}

function money(cents) {
  return "$" + (Number(cents || 0) / 100).toFixed(2);
}

function ticketTypeLabel(order) {
  const t = order.ticketType || (order.ticketLookup === "hsc-mm-early" ? "early" : order.ticketLookup === "hsc-mm-regular" ? "regular" : "");
  if (order.event === "fortune-at-midnight") {
    if (order.ticketLookup === "hsc-fam-last-call" || order.ticketType === "last-call") return "Last call $85";
    return "Early bird $75";
  }
  if (order.event === "holiday-cocktail-class") return "$60 plus 20% gratuity";
  if (order.event === "vintage-1887") return "$65 plus 20% gratuity";
  if (t === "early") return "Early bird $99";
  if (t === "regular") return "After Oct 23 $114";
  return t || "Ticket";
}

function menuLine(order) {
  const bits = [];
  const t = qty(order.entreeTenderloin);
  const p = qty(order.entreePiccata);
  const s = qty(order.entreeSalmon);
  const v = qty(order.entreeVeg);
  if (t) bits.push(t + " × " + MM_ENTREES.tenderloin);
  if (p) bits.push(p + " × " + MM_ENTREES.piccata);
  if (s) bits.push(s + " × " + MM_ENTREES.salmon);
  if (v) bits.push(v + " × " + MM_ENTREES.veg);
  if (!bits.length && (qty(order.entreeA) || qty(order.entreeB))) {
    bits.push("A " + (order.entreeA || 0) + " · B " + (order.entreeB || 0));
  }
  return bits.join(" · ") || "none";
}

function ticketLine(order) {
  if (order.event === "murder-mystery") {
    const n = order.adults || 0;
    return `${n} ticket${Number(n) === 1 ? "" : "s"} · ${ticketTypeLabel(order)}`;
  }
  if (order.event === "fortune-at-midnight") {
    const n = order.adults || order.ticketCount || 0;
    return `${n} ticket${Number(n) === 1 ? "" : "s"} · ${ticketTypeLabel(order)}`;
  }
  if (order.event === "holiday-cocktail-class") {
    const n = order.adults || order.ticketCount || 0;
    return `${n} seat${Number(n) === 1 ? "" : "s"} · ${ticketTypeLabel(order)}`;
  }
  if (order.event === "vintage-1887") {
    const n = order.adults || order.ticketCount || 0;
    return `${n} seat${Number(n) === 1 ? "" : "s"} · ${ticketTypeLabel(order)}`;
  }
  return [
    `Adults ${order.adults || 0}`,
    `Children ${order.children || 0}`,
    `Family Packs ${order.family || 0}`,
    `2 and Under ${order.under3 || 0}`,
  ].join("<br>");
}

async function sendResend(env, payload) {
  if (!env.RESEND_API_KEY) return { error: "no RESEND_API_KEY" };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error?.message || data.message || ("Resend " + res.status) };
  return { id: data.id };
}

const FROM_HOTEL = "Hotel St. Cloud <reservations@hotelstcloud.com>";
const DESK = "reservations@hotelstcloud.com";
const HOSPITALITY = "hello@unbridledhospitality.com";

async function sendHotelMail(env, payload) {
  const sent = await sendResend(env, Object.assign({}, payload, { from: FROM_HOTEL }));
  if (sent.id) return Object.assign(sent, { from: FROM_HOTEL });
  return { error: sent.error || "send failed" };
}

function guestConfirmHtml(order) {
  const name = order.name || "there";
  const lights = order.event === "christmas-lights";
  const mm = order.event === "murder-mystery";
  const fam = order.event === "fortune-at-midnight";
  const hcc = order.event === "holiday-cocktail-class";
  if (hcc) {
    const paidH = money(order.amount) + (order.tax ? " (includes " + money(order.tax) + " tax)" : "");
    const nH = order.adults || order.ticketCount || 0;
    const notesH = order.notes
      ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a"><strong>Notes we have:</strong> ${order.notes}</p>` : "";
    return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4eee4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4eee4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#1f2b3f;border-collapse:collapse">
        <tr><td style="padding:22px 24px 12px;text-align:center">
          <img src="https://offers.hotelstcloud.com/assets/murder-mystery/hsc-horizontal-cream.png" alt="Hotel St. Cloud" width="180" style="display:block;margin:0 auto;max-width:180px;height:auto;border:0" />
        </td></tr>
        <tr><td style="padding:18px 24px 28px;text-align:center;color:#eadfc8;font-family:Georgia,'Times New Roman',serif">
          <div style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#ba8032;margin-bottom:8px">You're in</div>
          <div style="font-size:26px;line-height:1.2">Holiday cocktail class</div>
          <div style="margin-top:8px;font-size:14px;font-family:Arial,sans-serif;letter-spacing:.04em">Sunday, December 20, 2026 · 3:00 PM · The War Room</div>
        </td></tr>
      </table>
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fffdf8;border-collapse:collapse">
        <tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;color:#2b323a">
          <p style="margin:0 0 16px;font-size:16px;line-height:1.55">Hi ${name},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55">Thank you for booking. We have your seats for the <strong>holiday cocktail class</strong> in The War Room at Hotel St. Cloud.</p>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.55">${nH} seat${Number(nH) === 1 ? "" : "s"} · $60 plus 20% gratuity<br>Paid ${paidH}.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>3:00 PM</strong> &nbsp; Welcome cocktail</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>About two hours</strong> &nbsp; Bar basics, mix your own, charcuterie</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>To take home</strong> &nbsp; Recipes from the class</td></tr>
          </table>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a"><strong>Guests must be 21 or older. Please bring a valid ID.</strong></p>
          ${notesH}
          <p style="margin:24px 0 6px;font-size:15px;line-height:1.55">We cannot wait to host you.</p>
          <p style="margin:0 0 4px;font-size:15px;line-height:1.55"><strong>Team Hotel St. Cloud</strong></p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:#5c6b73">631 Main Street, Cañon City<br>(719) 602-3469 · reservations@hotelstcloud.com</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }
  if (order.event === "vintage-1887") {
    const paidV = money(order.amount) + (order.tax ? " (includes " + money(order.tax) + " tax)" : "");
    const nV = order.adults || order.ticketCount || 0;
    const nightV = order.eventDate || "your tasting night";
    const notesV = order.notes
      ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a"><strong>Notes we have:</strong> ${order.notes}</p>` : "";
    return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4eee4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4eee4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#191d23;border-collapse:collapse">
        <tr><td style="padding:22px 24px 12px;text-align:center">
          <img src="https://offers.hotelstcloud.com/assets/murder-mystery/hsc-horizontal-cream.png" alt="Hotel St. Cloud" width="180" style="display:block;margin:0 auto;max-width:180px;height:auto;border:0" />
        </td></tr>
        <tr><td style="padding:18px 24px 28px;text-align:center;color:#fff8dd;font-family:Georgia,'Times New Roman',serif">
          <div style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#b79f36;margin-bottom:8px">You're in</div>
          <div style="font-size:26px;line-height:1.2">Vintage 1887</div>
          <div style="margin-top:8px;font-size:14px;font-family:Arial,sans-serif;letter-spacing:.04em">${nightV} · 6:00 to 8:00 PM · 1887 Historic Eatery</div>
        </td></tr>
      </table>
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fffdf8;border-collapse:collapse">
        <tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;color:#2b323a">
          <p style="margin:0 0 16px;font-size:16px;line-height:1.55">Hi ${name},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55">Thank you for booking. We have your seats for <strong>Vintage 1887</strong>, our monthly wine tasting in the 1887 dining room at Hotel St. Cloud.</p>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.55">${nV} seat${Number(nV) === 1 ? "" : "s"} · $65 plus 20% gratuity<br>Paid ${paidV}.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>6:00 PM</strong> &nbsp; Doors · five pours, light to bold</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>Through 8:00 PM</strong> &nbsp; Small plates from the kitchen</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>Where</strong> &nbsp; 1887 Historic Eatery · 631 Main Street</td></tr>
          </table>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a"><strong>Guests must be 21 or older. Please bring a valid ID.</strong></p>
          ${notesV}
          <p style="margin:24px 0 6px;font-size:15px;line-height:1.55">We cannot wait to host you.</p>
          <p style="margin:0 0 4px;font-size:15px;line-height:1.55"><strong>Team Hotel St. Cloud</strong></p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:#5c6b73">631 Main Street, Cañon City<br>(719) 602-3469 · reservations@hotelstcloud.com</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }
  if (fam) {
    const paidF = money(order.amount) + (order.tax ? " (includes " + money(order.tax) + " tax)" : "");
    const nF = order.adults || order.ticketCount || 0;
    const roomF = order.wantRoom === "yes"
      ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a">You asked about a room. Our reservations team will follow up.</p>` : "";
    const notesF = order.notes
      ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a"><strong>Notes we have:</strong> ${order.notes}</p>` : "";
    return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4eee4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4eee4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#1f2b3f;border-collapse:collapse">
        <tr><td style="padding:22px 24px 12px;text-align:center">
          <img src="https://offers.hotelstcloud.com/assets/murder-mystery/hsc-horizontal-cream.png" alt="Hotel St. Cloud" width="180" style="display:block;margin:0 auto;max-width:180px;height:auto;border:0" />
        </td></tr>
        <tr><td>
          <img src="https://offers.hotelstcloud.com/fortune-at-midnight/img/share.jpg" alt="Fortune at Midnight" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0" />
        </td></tr>
        <tr><td style="padding:18px 24px 28px;text-align:center;color:#eadfc8;font-family:Georgia,'Times New Roman',serif">
          <div style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#ba8032;margin-bottom:8px">You're in</div>
          <div style="font-size:26px;line-height:1.2">Fortune at Midnight</div>
          <div style="margin-top:8px;font-size:14px;font-family:Arial,sans-serif;letter-spacing:.04em">Thursday, December 31, 2026 · 7:00 PM to 12:30 AM</div>
        </td></tr>
      </table>
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fffdf8;border-collapse:collapse">
        <tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;color:#2b323a">
          <p style="margin:0 0 16px;font-size:16px;line-height:1.55">Hi ${name},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55">Thank you for booking. We have your tickets for <strong>Fortune at Midnight</strong>, our New Year's Eve celebration in the lobby of Hotel St. Cloud.</p>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.55">${nF} ticket${Number(nF) === 1 ? "" : "s"} · ${ticketTypeLabel(order)}<br>Paid ${paidF}.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>7:00 PM</strong> &nbsp; Doors open · music and grazing stations</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>Midnight</strong> &nbsp; Champagne toast as we welcome 2027</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b323a"><strong>12:30 AM</strong> &nbsp; Last call</td></tr>
          </table>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b323a">A DJ, entertainment, charcuterie and desserts, and drink specials at the cash bar throughout the night. <strong>Guests must be 21 or older — please bring a valid ID.</strong></p>
          ${roomF}
          ${notesF}
          <p style="margin:24px 0 6px;font-size:15px;line-height:1.55">We cannot wait to ring in the new year with you.</p>
          <p style="margin:0 0 4px;font-size:15px;line-height:1.55"><strong>Team Hotel St. Cloud</strong></p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:#5c6b73">631 Main Street, Cañon City<br>(719) 602-3469 · reservations@hotelstcloud.com</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  }
  const hero = lights
    ? "https://offers.hotelstcloud.com/assets/christmas-lights/hero.jpg"
    : "https://offers.hotelstcloud.com/assets/murder-mystery/hero.jpg";
  const logo = lights
    ? "https://offers.hotelstcloud.com/assets/christmas-lights/hsc-horizontal-cream.png"
    : "https://offers.hotelstcloud.com/assets/murder-mystery/hsc-horizontal-cream.png";
  const heroAlt = lights ? "Hotel St. Cloud on Main Street in Christmas lights" : "Murder in Buffalo Chip";
  const paid = money(order.amount) + (order.tax ? " (includes " + money(order.tax) + " tax)" : "");
  const headerBg = lights ? "#121820" : "#140a0a";
  const gold = lights ? "#ba8032" : "#c4a15a";
  const agenda = mm
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">
        <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b1a14"><strong>6:30pm</strong> &nbsp; Cocktail Hour</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b1a14"><strong>7:00pm</strong> &nbsp; Seated & Show Begins</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #e6dcc4;font-size:15px;color:#2b1a14"><strong>7:15pm</strong> &nbsp; Dinner Service</td></tr>
      </table>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b1a14">Each plate comes with a side salad. If you chose a vegetarian or vegan entrée, we will ensure the kitchen is notified.</p>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#2b1a14"><strong>Your menu:</strong> ${menuLine(order)}</p>`
    : lights
    ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#1f2b3f">The bus leaves Hotel St. Cloud at 5:30pm. Please arrive a few minutes early so we can get everyone seated.</p>`
    : "";
  const intro = lights
    ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55">Thank you for booking. We have your seats reserved for <strong>${order.eventName}</strong>${order.eventDate ? " on " + order.eventDate : ""}.</p>`
    : `<p style="margin:0 0 16px;font-size:15px;line-height:1.55">We have your tickets for <strong>${order.eventName}</strong>${order.eventDate ? " on " + order.eventDate : ""}.</p>`;
  const room = order.wantRoom === "yes"
    ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:${lights ? "#1f2b3f" : "#2b1a14"}">You asked about a room. Our reservations team will follow up.</p>`
    : "";
  const notes = order.notes
    ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:${lights ? "#1f2b3f" : "#2b1a14"}"><strong>Notes we have:</strong> ${order.notes}</p>`
    : "";
  const ink = lights ? "#1f2b3f" : "#2b1a14";
  const muted = lights ? "#5c6b73" : "#6b5346";
  return `<div style="margin:0;padding:0;background:#f4eee4">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4eee4;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${headerBg};border-collapse:collapse">
        <tr>
          <td style="padding:22px 24px 12px;text-align:center">
            <img src="${logo}" alt="Hotel St. Cloud" width="180" style="display:block;margin:0 auto;max-width:180px;height:auto;border:0" />
          </td>
        </tr>
        <tr>
          <td>
            <img src="${hero}" alt="${heroAlt}" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0" />
          </td>
        </tr>
        <tr>
          <td style="padding:18px 24px 28px;text-align:center;color:#eadfc8;font-family:Georgia,'Times New Roman',serif">
            <div style="font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:${gold};margin-bottom:8px">${lights ? "Thank you for booking" : "You're in"}</div>
            <div style="font-size:26px;line-height:1.2">${order.eventName}</div>
            ${order.eventDate ? `<div style="margin-top:8px;font-size:14px;font-family:Arial,sans-serif;letter-spacing:.04em">${order.eventDate}${lights ? " · Bus leaves at 5:30pm" : ""}</div>` : ""}
          </td>
        </tr>
      </table>
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fffdf8;border-collapse:collapse">
        <tr>
          <td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;color:${ink}">
            <p style="margin:0 0 16px;font-size:16px;line-height:1.55">Hi ${name},</p>
            ${intro}
            <p style="margin:0 0 18px;font-size:15px;line-height:1.55">${ticketLine(order)}<br>Paid ${paid}.</p>
            ${agenda}
            ${room}
            ${notes}
            <p style="margin:24px 0 6px;font-size:15px;line-height:1.55">${lights ? "We can't wait to see the lights with you," : "We cannot wait to host you."}</p>
            <p style="margin:0 0 4px;font-size:15px;line-height:1.55"><strong>Team Hotel St. Cloud</strong></p>
            <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:${muted}">631 Main Street, Cañon City<br>(719) 602-3469 · reservations@hotelstcloud.com</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</div>`;
}

async function notifyOrder(env, order) {
  const errors = [];
  const lightsGuest = order.event === "christmas-lights";
  if (order.email && !order.guestEmailId) {
    const guest = await sendHotelMail(env, {
      to: [order.email],
      cc: [DESK],
      reply_to: DESK,
      subject: lightsGuest
        ? `Thank you for booking · ${order.eventName}`
        : `You're in · ${order.eventName}`,
      html: guestConfirmHtml(order),
    });
    if (guest.id) order.guestEmailId = guest.id;
    else errors.push("guest: " + (guest.error || "fail"));
  }
  if (!order.deskEmailId) {
    const desk = await sendHotelMail(env, {
      to: [HOSPITALITY, DESK],
      subject: `[Tickets] ${order.eventName} · ${order.name}`,
      html: `<p><strong>${order.name}</strong> (${order.email} / ${order.phone || "no phone"})</p>
<p>${order.eventName} ${order.eventDate || ""}</p>
<p>${ticketLine(order)}</p>
<p>Purchase type: ${ticketTypeLabel(order)}</p>
<p>Menu: ${menuLine(order)}</p>
<p>Want a room: ${order.wantRoom}</p>
<p>Paid ${money(order.amount)}${order.tax ? " · tax " + money(order.tax) : ""}</p>
<p>Notes: ${order.notes || "none"}</p>
<p><a href="https://tools.unbridledhospitality.com/catering/event-tracker/">Open event tracker</a></p>`,
    });
    if (desk.id) order.deskEmailId = desk.id;
    else errors.push("desk: " + (desk.error || "fail"));
  }
  order.emailError = errors.join("; ");
  await saveOrder(env, order);
  return order;
}

function waitlistId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return "wl_" + crypto.randomUUID();
  return "wl_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

async function loadWaitlistIndex(env) {
  try {
    return (await env.PLANNER_DATA.get("events:waitlist-index", { type: "json" })) || [];
  } catch {
    return [];
  }
}

async function saveWaitlist(env, row) {
  await env.PLANNER_DATA.put("events:waitlist:" + row.id, JSON.stringify(row));
  let index = await loadWaitlistIndex(env);
  if (!index.includes(row.id)) {
    index.unshift(row.id);
    if (index.length > 2000) index = index.slice(0, 2000);
    await env.PLANNER_DATA.put("events:waitlist-index", JSON.stringify(index));
  }
}

async function findWaitlistByEmail(env, event, email) {
  const index = await loadWaitlistIndex(env);
  for (const id of index.slice(0, 500)) {
    const row = await env.PLANNER_DATA.get("events:waitlist:" + id, { type: "json" });
    if (!row) continue;
    if (row.event === event && normalizeEmail(row.email) === email) return row;
  }
  return null;
}

function contestId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return "lc_" + crypto.randomUUID();
  return "lc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
}

function contestIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    ""
  )
    .split(",")[0]
    .trim()
    .slice(0, 80);
}

async function loadContestIndex(env) {
  try {
    return (await env.PLANNER_DATA.get("events:lights-contest-index", { type: "json" })) || [];
  } catch {
    return [];
  }
}

async function saveContest(env, row) {
  await env.PLANNER_DATA.put("events:lights-contest:" + row.id, JSON.stringify(row));
  let index = await loadContestIndex(env);
  if (!index.includes(row.id)) {
    index.unshift(row.id);
    if (index.length > 2000) index = index.slice(0, 2000);
    await env.PLANNER_DATA.put("events:lights-contest-index", JSON.stringify(index));
  }
}

async function contestRateLimited(env, ip) {
  if (!ip) return false;
  const key = "events:lights-contest-rl:" + ip;
  const n = Number((await env.PLANNER_DATA.get(key)) || 0);
  if (n >= 8) return true;
  await env.PLANNER_DATA.put(key, String(n + 1), { expirationTtl: 3600 });
  return false;
}

async function notifyLightsContest(env, row) {
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const html = `<p>New house for the Christmas lights route.</p>
<p><b>${esc(row.name)}</b><br>
${esc(row.phone)} · ${esc(row.email)}<br>
${esc(row.address)}</p>
${row.display ? "<p>Display: " + esc(row.display) + "</p>" : ""}
<p>Do not post this address publicly.</p>`;
  return sendHotelMail(env, {
    to: [DESK, HOSPITALITY],
    subject: "Lights contest house: " + row.name,
    html,
  });
}

export async function handleEventCheckout(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/events/availability" && request.method === "GET") {
    const event = url.searchParams.get("event") || "";
    if (event === "fortune-at-midnight") {
      const rem = await famRemaining(env);
      return json({ event, cap: rem.onlineCap, manualSold: rem.manualSold, sold: rem.sold, left: rem.left, soldOut: rem.soldOut });
    }
    if (event === "holiday-cocktail-class") {
      const rem = await hccRemaining(env);
      return json({ event, cap: rem.onlineCap, manualSold: rem.manualSold, sold: rem.sold, held: rem.held, left: rem.left, soldOut: rem.soldOut });
    }
    if (event === "vintage-1887") {
      const iso = (url.searchParams.get("eventDate") || "").slice(0, 10);
      const nights = EVENTS["vintage-1887"].dates || {};
      if (iso) {
        if (!nights[iso]) return json({ error: "That night is no longer available. Please pick another." }, 400);
        const rem = await v1887Remaining(env, iso);
        return json({ event, eventDate: iso, theme: nights[iso].theme, cap: rem.onlineCap, sold: rem.sold, held: rem.held, left: rem.left, soldOut: rem.soldOut || v1887CutoffPassed(iso) });
      }
      const out = [];
      for (const d of Object.keys(nights)) {
        const rem = await v1887Remaining(env, d);
        out.push({ eventDate: d, theme: nights[d].theme, cap: rem.onlineCap, sold: rem.sold, held: rem.held, left: rem.left, soldOut: rem.soldOut || v1887CutoffPassed(d) });
      }
      return json({ event, cap: V1887_DEFAULT_CAP, nights: out });
    }
    if (event !== "murder-mystery") return json({ error: "Unknown event" }, 400);
    const sold = await murderTicketsSold(env);
    const left = Math.max(0, MM_CAP - sold);
    return json({ event, cap: MM_CAP, sold, left, soldOut: left <= 0 });
  }

  // Staff: adjust Fortune at Midnight remaining cap as room packages come over.
  if (path === "/api/events/fam-cap" && (request.method === "PUT" || request.method === "POST")) {
    if (!ordersAuthed(request, env)) return json({ error: "Not authorized" }, 401);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    const cur = await famCapConfig(env);
    const next = {
      onlineCap: Number.isFinite(Number(body.onlineCap)) ? Math.max(0, Math.round(Number(body.onlineCap))) : cur.onlineCap,
      manualSold: Number.isFinite(Number(body.manualSold)) ? Math.max(0, Math.round(Number(body.manualSold))) : cur.manualSold,
      updatedAt: Date.now(),
      by: String(body.by || "").slice(0, 80),
    };
    await env.PLANNER_DATA.put("events:fam-cap", JSON.stringify(next));
    const rem = await famRemaining(env);
    return json({ ok: true, cap: rem.onlineCap, manualSold: rem.manualSold, sold: rem.sold, left: rem.left, soldOut: rem.soldOut });
  }

  if (path === "/api/events/waitlist" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }
    const event = String(body.event || "murder-mystery").trim();
    if (!EVENTS[event]) return json({ error: "Unknown event" }, 400);
    const email = normalizeEmail(body.email);
    const name = String(body.name || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 40);
    if (!email || !email.includes("@") || email.length > 180) {
      return json({ error: "A real email is required." }, 400);
    }
    const existing = await findWaitlistByEmail(env, event, email);
    if (existing) {
      existing.name = name || existing.name;
      existing.phone = phone || existing.phone;
      existing.lastSeen = Date.now();
      await saveWaitlist(env, existing);
      return json({ ok: true, already: true, id: existing.id, optedIn: existing.optedIn });
    }
    const now = Date.now();
    const row = {
      id: waitlistId(),
      kind: "waitlist",
      event,
      eventName: EVENTS[event].name,
      name,
      email,
      phone,
      optedIn: now,
      optedInIso: new Date(now).toISOString(),
      lastSeen: now,
      source: String(body.source || "lander").slice(0, 80),
      status: "waitlist",
    };
    await saveWaitlist(env, row);
    return json({ ok: true, already: false, id: row.id, optedIn: row.optedIn });
  }

  if (path === "/api/events/waitlist" && request.method === "GET") {
    const event = url.searchParams.get("event") || "";
    const index = await loadWaitlistIndex(env);
    const rows = [];
    for (const id of index.slice(0, 500)) {
      const row = await env.PLANNER_DATA.get("events:waitlist:" + id, { type: "json" });
      if (!row) continue;
      if (event && row.event !== event) continue;
      rows.push(row);
    }
    return json({ waitlist: rows });
  }

  if (path === "/api/events/lights-contest" && request.method === "POST") {
    if (await contestRateLimited(env, contestIp(request))) {
      return json({ ok: false, error: "Too many sign-ups from this network. Call (719) 602-3469." }, 429);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "Invalid JSON" }, 400);
    }
    const name = String(body.name || "").trim().slice(0, 120);
    const email = normalizeEmail(body.email).slice(0, 180);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const address = String(body.address || "").trim().slice(0, 240);
    const display = String(body.display || "").trim().slice(0, 500);
    const agree = body.agree === true || body.agree === "true" || body.agree === "on";
    if (!name || !email || !email.includes("@") || !phone || !address || !agree) {
      return json({ ok: false, error: "Name, email, phone, address, and agreement are required." }, 400);
    }
    const now = Date.now();
    const row = {
      id: contestId(),
      kind: "lights-contest",
      event: "christmas-lights-contest",
      name,
      email,
      phone,
      address,
      display,
      agree: true,
      created: now,
      createdIso: new Date(now).toISOString(),
      ip: contestIp(request),
    };
    await saveContest(env, row);
    try {
      await notifyLightsContest(env, row);
    } catch (_) {}
    return json({ ok: true, id: row.id });
  }

  if (!env.STRIPE_SECRET_KEY) {
    return json({ error: "Stripe is not configured on this Worker yet." }, 503);
  }

  if (path === "/api/events/checkout" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }
    const event = body.event;
    if (!EVENTS[event]) return json({ error: "Unknown event" }, 400);
    const key = stripeKey(env, event);
    if (!key) return json({ error: "Stripe is not configured on this Worker yet." }, 503);
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    if (!name || !email) return json({ error: "Name and email are required." }, 400);
    const items = buildLineItems(event, body);
    if (!items.length) return json({ error: "Add at least one ticket." }, 400);
    if (event === "christmas-lights") {
      await ensureLightsNontax(env, key);
    }
    for (const it of items) {
      if (event === "vintage-1887" && it.kind === "ticket") continue;
      if (it.lookup) {
        const resolved = await priceIdForLookup(env, it.lookup, key);
        if (!resolved) {
          return json({ error: "Ticket price is not set up in Stripe yet. Call (719) 602-3469." }, 500);
        }
        it.price = resolved;
      }
      if (!it.price) return json({ error: "Ticket price is not set up in Stripe yet. Call (719) 602-3469." }, 500);
    }
    let tenderloin = 0;
    let piccata = 0;
    let salmon = 0;
    let veg = 0;
    let ticketLookup = "";
    if (event === "fortune-at-midnight") {
      const tickets = qty(body.tickets || body.adults || body.qty);
      if (tickets > FAM_MAX_PER_CHECKOUT) {
        return json({ error: "Ten tickets is the most in one checkout. Call (719) 602-3469 for a larger group." }, 400);
      }
      const rem = await famRemaining(env);
      if (rem.soldOut) {
        return json({ error: "Fortune at Midnight is sold out. Call (719) 602-3469 to check for openings." }, 409);
      }
      if (tickets > rem.left) {
        return json({ error: "Only " + rem.left + " ticket" + (rem.left === 1 ? "" : "s") + " left for Fortune at Midnight." }, 409);
      }
      ticketLookup = items[0] ? items[0].lookup : famLookup();
    }
    if (event === "holiday-cocktail-class") {
      const tickets = qty(body.tickets || body.adults || body.qty);
      if (tickets < 1) return json({ error: "Add at least one seat." }, 400);
      if (tickets > HCC_MAX_PER_CHECKOUT) {
        return json({ error: "Eight seats is the most in one checkout. Call (719) 602-3469 for a larger group." }, 400);
      }
      const rem = await hccRemaining(env);
      if (rem.soldOut) {
        return json({ error: "This class is full. Call (719) 602-3469 to check for openings." }, 409);
      }
      if (tickets > rem.left) {
        return json({ error: "Only " + rem.left + " seat" + (rem.left === 1 ? "" : "s") + " " + (rem.left === 1 ? "is" : "are") + " left." }, 409);
      }
      ticketLookup = HCC_TICKET_LOOKUP;
    }
    let v1887Iso = "";
    if (event === "vintage-1887") {
      const tickets = qty(body.tickets || body.adults || body.qty);
      if (tickets < 1) return json({ error: "Add at least one seat." }, 400);
      if (tickets > V1887_MAX_PER_CHECKOUT) {
        return json({ error: "Eight seats is the most in one checkout. Call (719) 602-3469 for a larger group." }, 400);
      }
      v1887Iso = String(body.eventDate || "").trim().slice(0, 10);
      const night = v1887Night(v1887Iso);
      if (!night) {
        return json({ error: "That night is no longer available. Please pick another." }, 400);
      }
      if (v1887CutoffPassed(v1887Iso)) {
        return json({ error: "That night is no longer available. Please pick another." }, 400);
      }
      const rem = await v1887Remaining(env, v1887Iso);
      if (rem.soldOut || tickets > rem.left) {
        const left = rem.left;
        if (left <= 0) {
          return json({ error: "That night is sold out. Please pick another, or call (719) 602-3469." }, 409);
        }
        return json({ error: "Only " + left + " seat" + (left === 1 ? " is" : "s are") + " left for " + v1887MonthDay(v1887Iso) + "." }, 409);
      }
      ticketLookup = V1887_TICKET_LOOKUP;
    }
    if (event === "murder-mystery") {
      const tickets = qty(body.tickets || body.adults || body.qty);
      if (tickets > 8) return json({ error: "Eight tickets is the most in one checkout. Call us for a larger table." }, 400);
      tenderloin = qty(body.entreeTenderloin);
      piccata = qty(body.entreePiccata);
      salmon = qty(body.entreeSalmon);
      veg = qty(body.entreeVeg);
      if (tenderloin + piccata + salmon + veg !== tickets) {
        return json({ error: "Tenderloin, chicken, salmon, and vegetarian counts need to add up to the number of tickets." }, 400);
      }
      const sold = await murderTicketsSold(env);
      const staffOk = String(body.staffHoldKey || "") === MM_STAFF_HOLD_KEY;
      if (staffOk) {
        const extraLeft = Math.max(0, MM_CAP + MM_STAFF_HOLD - sold);
        if (extraLeft <= 0) {
          return json({ error: "Those two extra seats are already spoken for." }, 409);
        }
        if (tickets > MM_STAFF_HOLD) {
          return json({ error: "This hold is two tickets." }, 400);
        }
        if (tickets > extraLeft) {
          return json({ error: "Only " + extraLeft + " extra seat" + (extraLeft === 1 ? "" : "s") + " left on this hold." }, 409);
        }
      } else {
        const left = MM_CAP - sold;
        if (left <= 0) {
          return json({ error: "The last ticket in Buffalo Chip already got punched. Leave your name if you want the next invitation." }, 409);
        }
        if (tickets > left) {
          return json({ error: "Only " + left + " ticket" + (left === 1 ? "" : "s") + " left for this night." }, 409);
        }
      }
      ticketLookup = items[0] ? items[0].lookup : murderLookup();
    }

    const ev = EVENTS[event];
    let eventDate = String(body.eventDate || ev.date || "").trim();
    if (event === "christmas-lights") {
      const rawDate = String(body.eventDate || "").trim();
      const iso = rawDate.slice(0, 10);
      if (LIGHTS_SOLD_OUT.includes(iso) || /december\s*22/i.test(rawDate)) {
        return json({ error: "Tuesday, December 22 is sold out. Thursday, December 10 still has seats. Call (719) 602-3469 if you already have tickets." }, 409);
      }
      const label = ev.dates && ev.dates[eventDate];
      if (!label) {
        return json({ error: "Please pick Thursday, December 10 or Tuesday, December 22." }, 400);
      }
      eventDate = label;
    }
    if (event === "vintage-1887") {
      const night = v1887Night(v1887Iso);
      eventDate = v1887NightLabel(v1887Iso);
    }
    const origin = originOf(request);
    const params = {
      mode: "payment",
      success_url: origin + ev.successPath + "?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: origin + ev.cancelPath,
      customer_email: email,
      "payment_intent_data[receipt_email]": email,
      billing_address_collection: "required",
      phone_number_collection: { enabled: "true" },
      allow_promotion_codes: "true",
      "metadata[event]": event,
      "metadata[eventName]": ev.name,
      "metadata[eventDate]": eventDate,
      "metadata[name]": name,
      "metadata[email]": email,
      "metadata[phone]": phone,
      "metadata[adults]": String(qty(body.tickets || body.adults || body.qty)),
      "metadata[children]": String(qty(body.children)),
      "metadata[family]": String(qty(body.family)),
      "metadata[under3]": String(qty(body.under3)),
      "metadata[wantRoom]": body.wantRoom === "yes" ? "yes" : "no",
      "metadata[notes]": String(body.notes || "").slice(0, 400),
      "metadata[entreeA]": String(qty(body.entreeA)),
      "metadata[entreeB]": String(qty(body.entreeB)),
      "metadata[entreeTenderloin]": String(tenderloin),
      "metadata[entreePiccata]": String(piccata),
      "metadata[entreeSalmon]": String(salmon),
      "metadata[entreeVeg]": String(veg),
      "metadata[ticketLookup]": ticketLookup,
      "metadata[ticketType]": ticketLookup ? murderTicketType(ticketLookup) : "",
      // Lights bus tickets: CPA 4 Nov 2026, no sales tax. Mystery still exclusive + CO tax.
      "automatic_tax[enabled]": event === "christmas-lights" ? "false" : "true",
    };
    if (event === "holiday-cocktail-class") {
      params["metadata[ticketType]"] = "class";
      params["custom_text[submit][message]"] = "Guests must be 21 or older. Please bring an ID.";
      params["payment_intent_data[description]"] = "Holiday cocktail class, Dec 20. Guests must be 21 or older. Please bring an ID.";
      const label = ev.dateLabel || eventDate || "Sunday, December 20, 2026";
      eventDate = label;
      params["metadata[eventDate]"] = label;
    }
    if (event === "vintage-1887") {
      const night = v1887Night(v1887Iso);
      const stripeName = "Vintage 1887 wine tasting, " + v1887MonthDay(v1887Iso).replace("January","Jan").replace("February","Feb").replace("March","Mar").replace("April","Apr") + ": " + (night ? night.theme : "");
      params["metadata[ticketType]"] = "tasting";
      params["metadata[eventDateIso]"] = v1887Iso;
      params["metadata[theme]"] = night ? night.theme : "";
      params["metadata[eventDate]"] = eventDate;
      params["custom_text[submit][message]"] = "Guests must be 21 or older. Please bring an ID.";
      params["payment_intent_data[description]"] = stripeName + ". Thursday, 6 to 8 PM, in the 1887 dining room at Hotel St. Cloud. Guests must be 21 or older. Please bring an ID.";
    }
    items.forEach((it, i) => {
      if (event === "vintage-1887" && it.kind === "ticket") {
        const night = v1887Night(v1887Iso);
        const short = v1887MonthDay(v1887Iso).replace("January","Jan").replace("February","Feb").replace("March","Mar").replace("April","Apr");
        params[`line_items[${i}][price_data][currency]`] = "usd";
        params[`line_items[${i}][price_data][unit_amount]`] = String(V1887_PRICE_SEED[V1887_TICKET_LOOKUP].cents);
        params[`line_items[${i}][price_data][tax_behavior]`] = "exclusive";
        params[`line_items[${i}][price_data][product_data][name]`] = "Vintage 1887 wine tasting, " + short + ": " + (night ? night.theme : "");
        params[`line_items[${i}][price_data][product_data][metadata][event]`] = "vintage-1887";
        params[`line_items[${i}][quantity]`] = String(it.quantity);
        return;
      }
      params[`line_items[${i}][price]`] = it.price;
      params[`line_items[${i}][quantity]`] = String(it.quantity);
    });
    // Stripe wants phone_number_collection[enabled]=true as form field
    delete params.phone_number_collection;
    params["phone_number_collection[enabled]"] = "true";

    const session = await stripePost(env, "/checkout/sessions", params, key);
    if (!session.id || !session.url) {
      return json({ error: session.error?.message || "Could not start checkout." }, 400);
    }
    if (event === "holiday-cocktail-class") {
      try { await hccSaveHold(env, session.id, qty(body.tickets || body.adults || body.qty)); } catch {}
    }
    if (event === "vintage-1887") {
      try { await v1887SaveHold(env, session.id, qty(body.tickets || body.adults || body.qty), v1887Iso); } catch {}
    }
    return json({ url: session.url, id: session.id });
  }

  if (path === "/api/events/confirm" && request.method === "GET") {
    const sessionId = url.searchParams.get("session_id") || "";
    if (!sessionId.startsWith("cs_")) return json({ error: "Missing session" }, 400);
    const session = await stripeGet(env, "/checkout/sessions/" + sessionId, stripeKey(env, "", sessionId));
    if (!session.id) return json({ error: "Session not found" }, 404);
    if (session.payment_status !== "paid" && session.status !== "complete") {
      return json({ ok: false, paymentStatus: session.payment_status || session.status });
    }
    const existing = await env.PLANNER_DATA.get("events:order:" + session.id, { type: "json" });
    const order = orderFromSession(session, existing || {});
    await attachStripeFees(env, order);
    await saveOrder(env, order);
    if (order.event === "holiday-cocktail-class") {
      try { await hccClearHold(env, session.id); } catch {}
    }
    if (order.event === "vintage-1887") {
      try { await v1887ClearHold(env, session.id); } catch {}
    }
    await notifyOrder(env, order);
    return json({ ok: true, order: { eventName: order.eventName, name: order.name, email: order.email, amount: order.amount, stripeFee: order.stripeFee, net: order.net } });
  }

  if (path === "/api/events/webhook" && request.method === "POST") {
    const raw = await request.text();
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      return json({ error: "bad json" }, 400);
    }
    if (event.type === "checkout.session.completed" || event.type === "charge.refunded") {
      try {
        const { handleGiftCardStripeEvent } = await import("./gift-cards.js");
        const handled = await handleGiftCardStripeEvent(env, event);
        if (handled) return json({ received: true, giftCard: true });
      } catch (_) { /* fall through to event tickets */ }
    }
    if (event.type === "checkout.session.completed") {
      const session = event.data?.object;
      const meta = session?.metadata || {};
      // Main Street meeting rooms use the same Stripe account. Do not send Buffalo Chip / hotel ticket mail.
      if (meta.product === "main-street-meet" || meta.spaceId) {
        return json({ received: true, ignored: "main-street-meet" });
      }
      if (session?.id) {
        const existing = await env.PLANNER_DATA.get("events:order:" + session.id, { type: "json" });
        const order = orderFromSession(session, existing || {});
        if (!EVENTS[order.event]) {
          return json({ received: true, ignored: "not-an-event" });
        }
        await attachStripeFees(env, order);
        await saveOrder(env, order);
        if (order.event === "holiday-cocktail-class") {
          try { await hccClearHold(env, session.id); } catch {}
        }
        if (order.event === "vintage-1887") {
          try { await v1887ClearHold(env, session.id); } catch {}
        }
        await notifyOrder(env, order);
      }
    }
    return json({ received: true });
  }

  if (path === "/api/events/orders" && request.method === "GET") {
    const index = (await env.PLANNER_DATA.get("events:index", { type: "json" })) || [];
    const orders = [];
    for (const id of index.slice(0, 300)) {
      let row = await env.PLANNER_DATA.get("events:order:" + id, { type: "json" });
      if (!row) continue;
      if (!row.stripeFee || !row.net) {
        await attachStripeFees(env, row);
        await saveOrder(env, row);
      }
      orders.push(row);
    }
    const taxFees = await stripeTaxProductFees(env);
    return json({ orders, taxProductFees: taxFees.cents || 0, taxProductFeesAt: taxFees.at || 0 });
  }

  if (path === "/api/events/orders" && request.method === "PUT") {
    const body = await request.json();
    if (!body.id) return json({ error: "id required" }, 400);
    const existing = (await env.PLANNER_DATA.get("events:order:" + body.id, { type: "json" })) || {};
    const next = Object.assign({}, existing, {
      status: body.status != null && body.status !== "" ? body.status : existing.status,
      staffNotes: body.staffNotes != null ? body.staffNotes : existing.staffNotes,
      refundStatus: body.refundStatus != null ? body.refundStatus : existing.refundStatus,
      refundNotes: body.refundNotes != null ? body.refundNotes : existing.refundNotes,
      workedBy: body.workedBy != null ? body.workedBy : existing.workedBy,
    });
    if (body.taxRefunded != null) next.taxRefunded = Number(body.taxRefunded) || 0;
    if (body.taxOriginal != null) next.taxOriginal = Number(body.taxOriginal) || 0;
    if (body.tax != null) next.tax = Number(body.tax);
    if (body.amount != null) next.amount = Number(body.amount);
    if (body.net != null) next.net = Number(body.net);
    const log = Array.isArray(existing.activity) ? existing.activity.slice() : [];
    if (body.activityEntry && typeof body.activityEntry === "object") {
      const entry = {
        at: Number(body.activityEntry.at) || Date.now(),
        initials: String(body.activityEntry.initials || "").trim().slice(0, 12),
        action: String(body.activityEntry.action || "").trim().slice(0, 80),
        note: String(body.activityEntry.note || "").trim().slice(0, 600),
        refundStatus: String(body.activityEntry.refundStatus || "").trim().slice(0, 40),
      };
      if (entry.initials || entry.action || entry.note) {
        log.push(entry);
        if (log.length > 80) log.splice(0, log.length - 80);
      }
    }
    next.activity = log;
    await saveOrder(env, next);
    return json({ ok: true, order: next });
  }

  return null;
}
