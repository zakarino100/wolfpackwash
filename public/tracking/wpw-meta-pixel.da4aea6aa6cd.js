(() => {
  "use strict";
  const PIXEL = "738171941965940";
  const CHOICE = "wpw:ads-measurement:v1";
  const LEADS = "wpw:ads-estimates:v1";
  const EVENT = /^wpw_lighting_estimate_[0-9a-f]{64}$/;
  const PUBLIC_PATHS = new Set(["/", "/about-us", "/blog", "/commercial", "/concrete-pressure-washing", "/contact",
    "/deck-pressure-washing", "/driveway-pressure-washing", "/exterior-painting", "/fence-deck-cleaning",
    "/fence-pressure-washing", "/gallery", "/gutter-cleaning", "/holiday-lights-installation", "/house-washing",
    "/lighting", "/maintenance-plan", "/permanent-lighting", "/podcast", "/privacy-policy", "/residential", "/reviews",
    "/roof-washing", "/services", "/sidewalk-pressure-washing", "/soft-washing", "/terms-of-service",
    "/window-cleaning", "/wolfpack-training-academy"]);
  const HOSTS = new Set(["wolfpackwashnc.com", "www.wolfpackwashnc.com"]);
  if (window.WPWMetaPixel || !HOSTS.has(location.hostname) || location.protocol !== "https:") return;
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  let choice = read(CHOICE), sdk, sdkLoaded = false, sdkFailed = false, granted = false, initialized = false;
  let lastPath, control, status, allowed, denied, pending = new Set(), emitted = new Set();
  try {
    for (const id of JSON.parse(sessionStorage.getItem(LEADS) || "[]").slice(-100)) {
      if (typeof id === "string" && EVENT.test(id)) emitted.add(id);
    }
  } catch { /* Storage blocked or corrupt. Document dedup still works. */ }
  const blocked = () => navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some((v) => v === "1" || v === "yes");
  const pathOf = (u) => u.pathname.replace(/\/$/, "") || "/";
  // The vendor can see the real browser URL. Only verified non-sensitive advertising parameters may accompany it.
  // Free-text UTMs, duplicate params, tokenized URLs, and fragments intentionally suppress all analytics.
  function safeQuery(u) {
    const seen = new Set();
    for (const [name, value] of u.searchParams) {
      if (seen.has(name)) return false;
      seen.add(name);
      if (name === "fbclid" && /^[A-Za-z0-9_-]{40,280}$/.test(value)) continue;
      if (name === "utm_source" && /^(facebook|instagram|meta|fb|ig|ads)$/i.test(value)) continue;
      if (name === "utm_medium" && /^(paid|social|paid_social|paid-social|cpc|ppc)$/i.test(value)) continue;
      return false;
    }
    return true;
  }
  function safeReferrer() {
    if (!document.referrer) return true;
    try {
      const r = new URL(document.referrer);
      if (r.protocol !== "https:" || r.username || r.password || r.hash) return false;
      return HOSTS.has(r.hostname)
        ? PUBLIC_PATHS.has(pathOf(r)) && safeQuery(r)
        : r.pathname === "/" && !r.search;
    } catch { return false; }
  }
  function eligiblePath() {
    const u = new URL(location.href);
    const path = pathOf(u);
    return !u.username && !u.password && !u.hash && PUBLIC_PATHS.has(path) && safeQuery(u) && safeReferrer()
      ? path : null;
  }
  function setGranted(state) {
    if (sdkLoaded && state !== granted) {
      sdk("consent", state ? "grant" : "revoke");
      granted = state;
    }
  }
  function startVendor() {
    if (sdk || sdkFailed) return;
    // Coexist with no other client pixels: an unexpected global is fail-closed, not adopted.
    if (window.fbq || window._fbq) { sdkFailed = true; return; }
    const queue = function () {
      if (queue.callMethod) queue.callMethod.apply(queue, arguments);
      else queue.queue.push(arguments);
    };
    queue.push = queue; queue.loaded = true; queue.version = "2.0"; queue.queue = [];
    sdk = window.fbq = window._fbq = queue;
    const tag = document.createElement("script");
    tag.async = true;
    tag.referrerPolicy = "no-referrer";
    tag.src = "https://connect.facebook.net/en_US/fbevents.js";
    tag.onload = () => {
      if (typeof queue.callMethod !== "function") { sdkFailed = true; pending.clear(); return; }
      sdkLoaded = true;
      update();
    };
    tag.onerror = () => { sdkFailed = true; pending.clear(); };
    document.head.appendChild(tag);
  }
  function fireLead(id) {
    if (emitted.has(id)) return;
    sdk("trackSingle", PIXEL, "Lead", {}, { eventID: id });
    emitted.add(id);
    try { sessionStorage.setItem(LEADS, JSON.stringify([...emitted].slice(-100))); } catch { /* Local dedup only. */ }
  }
  function update() {
    const path = eligiblePath();
    if (control) {
      control.hidden = path === null;
      const signal = blocked();
      allowed.disabled = signal || choice === "allow";
      denied.disabled = signal || choice === "deny";
      status.textContent = signal ? "Off (browser privacy preference)" : choice === "allow" ? "On" : "Off";
    }
    if (!path || blocked() || choice !== "allow") {
      lastPath = undefined;
      pending.clear();
      setGranted(false);
      return;
    }
    if (!sdkLoaded) { startVendor(); return; }
    setGranted(true);
    if (!initialized) {
      sdk("set", "autoConfig", false, PIXEL);
      sdk("init", PIXEL);
      initialized = true;
    }
    if (lastPath !== path) {
      sdk("trackSingle", PIXEL, "PageView");
      if (path === "/lighting") sdk("trackSingle", PIXEL, "ViewContent");
      lastPath = path;
    }
    if (path === "/lighting") for (const id of pending) fireLead(id);
    pending.clear();
  }
  function setChoice(value) {
    if (!eligiblePath() || blocked()) return;
    choice = value;
    try { localStorage.setItem(CHOICE, value); } catch { /* In-memory only for blocked storage. */ }
    update();
  }
  function mountChoice() {
    if (control) return;
    // Standard visible privacy UI. It has no relationship to SMS; no action or browsing counts as consent.
    control = document.createElement("details");
    control.id = "wpw-ad-measurement";
    const summary = document.createElement("summary");
    summary.textContent = "Privacy choices";
    const explanation = document.createElement("p");
    explanation.textContent = "Optional: allow Meta to measure page visits and completed estimate requests. Your choice does not affect the site, your estimate, or text message preferences.";
    control.append(summary, explanation);
    allowed = document.createElement("button");
    allowed.type = "button"; allowed.textContent = "Allow ad measurement"; allowed.onclick = () => setChoice("allow");
    denied = document.createElement("button");
    denied.type = "button"; denied.textContent = "Do not allow"; denied.onclick = () => setChoice("deny");
    status = document.createElement("span");
    status.setAttribute("role", "status");
    const policy = document.createElement("a");
    policy.href = "/privacy-policy"; policy.textContent = "Privacy policy";
    control.append(allowed, denied, status, policy);
    document.body.appendChild(control);
    update();
  }
  window.WPWMetaPixel = Object.freeze({
    recordEstimate(id) {
      if (eligiblePath() !== "/lighting" || choice !== "allow" || blocked() ||
          typeof id !== "string" || !EVENT.test(id) || emitted.has(id)) return;
      if (pending.size < 5) pending.add(id);
      update();
    },
  });
  for (const method of ["pushState", "replaceState"]) {
    const run = history[method];
    history[method] = function (...args) {
      const value = run.apply(this, args);
      update();
      return value;
    };
  }
  for (const event of ["popstate", "hashchange", "pageshow"]) window.addEventListener(event, update);
  window.addEventListener("storage", (event) => {
    if (event.key === CHOICE || event.key === null) { choice = read(CHOICE); update(); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountChoice, { once: true });
  else mountChoice();
  update();
})();
