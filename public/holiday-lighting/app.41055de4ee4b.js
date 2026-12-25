import { expectedLightingStyles } from "/holiday-lighting/style-contract.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const API = "https://pay.wolfpackwashnc.com/api/public/holiday-lighting";
const RECOVERY = "swell-lighting-pending-key-v1";
const STORAGE = "swell-lighting-public-session-v1";
const stepNames = ["House photo", "Lighting direction", "Property", "Contact & reveal"];
let config;
let step = 0;
let photoData = "";
let photoRevision = 0;
const MAX_UPLOAD_BYTES = 600 * 1024;
let publicSession = null;
let chosenStyle = "";
let lightingInterest = "";
let activeRequest = null;
let previewActive = false;
let estimateInFlight = false;
let addOnsInFlight = false;
const addOnDraft = new Set();
let estimateSmsDraft = false;
let estimateSmsInFlight = false;
let estimateSmsEvidence = null;
let queuedEstimateAddOns = [];
let automaticAddOnAttempted = false;
let addOnRenderKey = "";
const WAIT_LIMIT_MS = 9 * 60 * 1000;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const WAIT_PHASES = ["Analyzing the layout", "Finding the roof and gutter lines", "Planning the light placement", "Adding holiday cheer"];
let waitingPhaseTimer = null;
let waitingPhase = 0;
let wakePendingPoll = null;
function stopWaitingAnimation() {
  if (waitingPhaseTimer !== null) clearInterval(waitingPhaseTimer);
  waitingPhaseTimer = null;
  $("#waiting-illustration").hidden = true;
}
function startWaitingAnimation() {
  if (!$("#waiting-illustration").hidden) return;
  $("#waiting-illustration").hidden = false;
  waitingPhase = 0;
  $("#waiting-phase").textContent = reducedMotion.matches ? "Preparing your lighting preview" : WAIT_PHASES[0];
  if (!reducedMotion.matches) waitingPhaseTimer = setInterval(() => {
    if (document.hidden) return;
    if (reducedMotion.matches) { clearInterval(waitingPhaseTimer); waitingPhaseTimer = null; $("#waiting-phase").textContent = "Preparing your lighting preview"; return; }
    waitingPhase = (waitingPhase + 1) % WAIT_PHASES.length;
    $("#waiting-phase").textContent = WAIT_PHASES[waitingPhase];
  }, 4500);
}
function showWaiting() {
  if ($("#recovery").hidden || $("#waiting-illustration").hidden) {
    showRecovery("We’re preparing your lighting previews", "Your details are saved. Previews can take several minutes. You can request your estimate while you wait.", true, true);
  }
}
function previewTerminalMessage() {
  return validReceipt(publicSession?.estimateRequest)
    ? "Your lighting estimate request is still saved below."
    : canRequestEstimate()
      ? "Your details are saved. You can still request a lighting estimate below."
      : "Check again here without submitting a duplicate request.";
}
function waitToPoll(ms, signal) {
  return new Promise(resolve => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      if (wakePendingPoll === finish) wakePendingPoll = null;
      document.removeEventListener("visibilitychange", wakeVisible);
      signal?.removeEventListener("abort", finish);
      resolve();
    };
    const wakeVisible = () => { if (!document.hidden) finish(); };
    if (signal?.aborted) return finish();
    wakePendingPoll = finish;
    timer = setTimeout(finish, document.hidden ? Math.max(ms, 15000) : ms);
    document.addEventListener("visibilitychange", wakeVisible);
    signal?.addEventListener("abort", finish, { once: true });
  });
}
let submissionKey = crypto.randomUUID();
let recoveryCapability = "";
function showRecovery(title, message, retry = false, waiting = false, outcome = "checking") {
  $("#recovery").dataset.outcome = waiting ? "working" : outcome;
  $("#recovery-title").textContent = title; $("#recovery-status").textContent = message;
  $("#check-preview").textContent = waiting ? "Check now" : "Check my preview";
  $("#check-preview").hidden = !retry; $("#recovery").hidden = false;
  $("#wizard").hidden = true; $("#results").hidden = true; $("#start").disabled = true;
  if (waiting) startWaitingAnimation(); else stopWaitingAnimation();
  if (!$("#estimate-panel").contains(document.activeElement)) $("#recovery").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
  applyEstimateState();
}

function showUnknownOutcome() {
  showRecovery("We couldn’t confirm your preview result", previewTerminalMessage(), true, false, "uncertain");
}
function showStep(next) {
  if (publicSession?.generationStatus === "unknown") return showUnknownOutcome();
  step = next;
  $$('[data-step]').forEach((panel, index) => { panel.hidden = index !== next; });
  $("#progress").style.width = `${(next + 1) * 25}%`;
  $("#step-label").textContent = `Step ${next + 1} of 4 · ${stepNames[next]}`;
  $("#status").textContent = "";
  $("#status").className = "";
}
function setError(message, target = "#status") { $(target).textContent = message; $(target).className = "error"; }
function setPhoto(data) { photoData = data; $("#photo-preview").src = data; }
function readPhoto(blob) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => { setPhoto(String(reader.result)); resolve(); }; reader.onerror = () => reject(new Error("photo_read_failed")); reader.readAsDataURL(blob); }); }
async function withNetworkTimeout(work, parent, ms = 20000) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const deadline = setTimeout(cancel, ms);
  if (parent?.aborted) cancel();
  parent?.addEventListener("abort", cancel, { once: true });
  try { return await work(controller.signal); }
  finally { clearTimeout(deadline); parent?.removeEventListener("abort", cancel); }
}
async function api(url, options = {}) {
  return withNetworkTimeout(async (signal) => {
    const response = await fetch(url, { ...options, signal, credentials: "include" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(body.error || "request_failed"), { status: response.status, body });
    return { response, body };
  }, options.signal, options.method === "POST" ? 30000 : 12000);
}
async function preparePhoto(file) {
  if (!/^image\/(?:jpeg|png|webp)$/.test(file.type)) throw new Error("unsupported_photo");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight) throw new Error("invalid_photo");
    for (const [max, quality] of [[1536,.82],[1280,.73],[1024,.65],[800,.58]]) {
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) throw new Error("photo_canvas_unavailable");
      ctx.fillStyle = "#fff"; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve,"image/jpeg",quality));
      canvas.width = canvas.height = 1;
      if (blob?.type === "image/jpeg" && blob.size <= MAX_UPLOAD_BYTES) return blob;
    }
    throw new Error("photo_too_large_to_upload");
  } finally { URL.revokeObjectURL(url); }
}
function authHeaders() { return { authorization: `Bearer ${publicSession.capability}` }; }
function saveSession() {
  if (!publicSession?.capability) return;
  const { sessionId, capability, expiresAt, generationStatus, requestStyle } = publicSession;
  const assets = Array.isArray(publicSession.assets) ? publicSession.assets.map(({id,kind,style}) => ({id,kind,style})) : [];
  const receipt = publicSession.estimateRequest;
  const estimateRequest = validReceipt(receipt) ? {
    requestId: receipt.requestId, state: receipt.state, addOnServices: [...savedAddOns()],
  } : null;
  const allowed = new Set(addOnOptions().map(option => option.id));
  sessionStorage.setItem(STORAGE, JSON.stringify({
    publicSession: { sessionId, capability, expiresAt, generationStatus, assets, estimateRequest, requestStyle },
    chosenStyle, lightingInterest, addOnDraft: [...addOnDraft].filter(id => allowed.has(id)),
    queuedAddOns: queuedEstimateAddOns.filter(id => allowed.has(id)),
  }));
}
function clearSession() { estimateSmsDraft = false; estimateSmsEvidence = null; $("#estimate-sms-status").textContent = ""; queuedEstimateAddOns = []; automaticAddOnAttempted = false; addOnRenderKey = ""; addOnDraft.clear(); $("#add-ons-status").textContent = ""; sessionStorage.removeItem(STORAGE); publicSession = null; chosenStyle = ""; lightingInterest = ""; }
function inferLightingInterest(assets = []) {
  const styles = new Set(assets.filter((asset) => asset.kind === "generated_preview").map((asset) => asset.style));
  for (const interest of ["seasonal", "permanent", "both"]) {
    const expected = expectedLightingStyles(interest);
    if (styles.size === expected.length && expected.every((style) => styles.has(style))) return interest;
  }
  return "";
}
function attribution() { const query = new URLSearchParams(location.search); const allowed = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]; return Object.fromEntries(allowed.flatMap((key) => query.get(key) ? [[key, query.get(key).slice(0, 300)]] : [])); }
function validateContact() {
  const first = $("#first-name"), last = $("#last-name"), phone = $("#phone"), email = $("#email");
  const firstName = first.value.trim().replace(/\s+/g, " "), lastName = last.value.trim().replace(/\s+/g, " ");
  const rawPhone = phone.value.trim();
  let digits = rawPhone.replace(/[^0-9]/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  first.setCustomValidity(/\p{L}/u.test(firstName) ? "" : "Enter your first name.");
  last.setCustomValidity(/\p{L}/u.test(lastName) ? "" : "Enter your last name.");
  phone.setCustomValidity(/^(?:\+?1[ .-]*)?[0-9(). -]+$/.test(rawPhone) && /^[2-9]\d{2}[2-9]\d{6}$/.test(digits)
    ? "" : "Enter a valid 10-digit US phone number.");
  email.setCustomValidity(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.value.trim()) ? "" : "Enter a valid email address.");
  for (const el of [first, last, phone, email]) if (!el.reportValidity()) return null;
  return {firstName, lastName, name: firstName + " " + lastName, phone: "+1" + digits, email: email.value.trim()};
}
for (const id of ["first-name","last-name","phone","email"]) {
  const input = document.getElementById(id);
  input.addEventListener("input", () => input.setCustomValidity(""));
}
function intakeBody(contact) {
  return {
    idempotencyKey: submissionKey,
    ...(recoveryCapability ? { recoveryCapability } : {}),
    photo: { dataUrl: photoData },
    answers: { lighting_interest: $("input[name=interest]:checked")?.value || "", property_address: $("#street").value },
    contact,
    address: { street: $("#street").value, city: $("#city").value, state: $("#state").value, zip: $("#zip").value },
    consent: { marketingGranted: $("#consent").checked, copyVersion: config.consent.copyVersion, text: config.consent.text },
    attribution: attribution(),
  };
}
async function createOrPollSession(body) {
  const signal = activeRequest.signal;
  const created = !body && publicSession?.capability ? { body: publicSession }
    : await api(`${API}/sessions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  const first = created.body;
  if (recoveryCapability && first.sessionId === submissionKey) first.capability = recoveryCapability;
  if (first.sessionId && first.capability) { mergeSession(first); saveSession(); }
  const deadline = Date.now() + WAIT_LIMIT_MS;
  let attempts = 0, transientErrors = 0;
  // Poll the same session only; do not rerun image generation on errors or reload.
  while (!signal.aborted) {
    const state = publicSession?.generationStatus;
    if (state === "succeeded") return;
    if (state === "unknown") throw new Error("generation_outcome_unknown");
    if (state === "failed") throw new Error("lighting_generation_failed");
    if (!publicSession?.capability) throw new Error("session_recovery_unavailable");
    previewActive = false;
    showWaiting();
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const interval = attempts < 6 ? 2000 : attempts < 18 ? 5000 : 9000;
    await waitToPoll(Math.min(remaining, Math.min(15000, interval * Math.max(1, transientErrors))), signal);
    if (signal.aborted || Date.now() >= deadline) break;
    const sessionId = publicSession.sessionId;
    try {
      const poll = await api(`${API}/sessions/${sessionId}`, { headers: authHeaders(), signal });
      if (signal.aborted || sessionId !== publicSession?.sessionId) return;
      transientErrors = 0;
      const before = validReceipt(publicSession.estimateRequest);
      mergeSession(poll.body); saveSession();
      if (!before && validReceipt(publicSession.estimateRequest)) { applyEstimateState(); void commitQueuedAddOns(); }
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && ![408,425,429].includes(error.status)) throw error;
      transientErrors++;
    }
    attempts++;
  }
  if (signal.aborted) throw new DOMException("Aborted","AbortError");
  throw new Error("preview_still_processing");
}
function mergeSession(fresh) {
  if (publicSession?.sessionId && fresh.sessionId && publicSession.sessionId !== fresh.sessionId) throw new Error("session_recovery_mismatch");
  const old = publicSession?.estimateRequest;
  const next = fresh.estimateRequest;
  if (validReceipt(old) && validReceipt(next) && old.requestId !== next.requestId) throw new Error("estimate_receipt_mismatch");
  if (fresh.ok === true && validReceipt(next)) setEstimateSmsEvidence(next);
  let settled = validReceipt(next) ? next : validReceipt(old) ? old : null;
  if (validReceipt(old) && validReceipt(next) && old.requestId === next.requestId) {
    settled = {
      ...old, ...next,
      addOnServices: [...new Set([...(old.addOnServices || []), ...(next.addOnServices || [])])],
    };
  }
  publicSession = { ...publicSession, ...fresh, booking: fresh.booking || publicSession?.booking || null, estimateRequest: settled };
}
async function assetUrl(assetId) { const response = await fetch(`${API}/sessions/${publicSession.sessionId}/assets/${assetId}`, { headers: authHeaders(), credentials: "include" }); if (!response.ok) throw Object.assign(new Error("preview_unavailable"), { status: response.status }); return URL.createObjectURL(await response.blob()); }
async function refreshSession() {
  const { body } = await api(`${API}/sessions/${publicSession.sessionId}`, { headers: authHeaders() });
  mergeSession(body);
  if (body.chosenStyle) chosenStyle = body.chosenStyle;
  saveSession();
  return body;
}
function validReceipt(receipt) {
  return receipt && typeof receipt.requestId === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(receipt.requestId) &&
    receipt.state === "pending";
}
function addOnOptions() {
  return Array.isArray(config?.estimateAddOns) ? config.estimateAddOns.filter((item) =>
    typeof item?.id === "string" && /^[a-z-]{1,35}$/.test(item.id) && typeof item?.label === "string") : [];
}
function savedAddOns() {
  return new Set(Array.isArray(publicSession?.estimateRequest?.addOnServices) ? publicSession.estimateRequest.addOnServices : []);
}
function estimateSmsOption() {
  const item = config?.estimateSmsOption;
  if (item?.copyVersion !== "wpw-lighting-estimate-sms-2026-11-27.v3" || item.checkboxLabel !== "Text me about my free lighting estimate" ||
      item.helper !== "Wolf Pack Wash can text me about this estimate and scheduling. No marketing." ||
      typeof item.disclosure !== "string" || !["frequency", "rates", "STOP", "HELP"].every(word => item.disclosure.includes(word)) ||
      item.termsUrl !== "https://www.wolfpackwashnc.com/terms-of-service" ||
      item.privacyUrl !== "https://www.wolfpackwashnc.com/privacy-policy") return null;
  return item;
}
function setEstimateSmsEvidence(receipt) {
  if (!validReceipt(receipt)) return;
  const deliveryMarked = receipt.estimateSmsDispatchReady === true;
  // Never hydrate a saved grant or delivery state from tab storage.
  // Same-request permission can be written just once; older polls cannot erase it.
  const prior = estimateSmsEvidence?.requestId === receipt.requestId ? estimateSmsEvidence : null;
  estimateSmsEvidence = {
    requestId: receipt.requestId,
    saved: receipt.estimateSmsOptedIn === true || prior?.saved === true,
    deliveryMarked: receipt.estimateSmsOptedIn === true && deliveryMarked,
  };
}
function confirmedEstimateSms() {
  const receipt = publicSession?.estimateRequest;
  return validReceipt(receipt) && estimateSmsEvidence?.requestId === receipt.requestId ? estimateSmsEvidence : null;
}
function syncPreferenceButton() {
  $("#add-ons-submit").disabled = estimateSmsInFlight || addOnsInFlight || !addOnDraft.size;
  $("#estimate-sms-submit").disabled = estimateSmsInFlight || addOnsInFlight || !estimateSmsDraft ||
    !estimateSmsOption() || !confirmedEstimateSms() || confirmedEstimateSms()?.saved === true;
}
function renderEstimateSms(mayOffer) {
  const evidence = confirmedEstimateSms();
  const already = evidence?.saved === true;
  const option = estimateSmsOption();
  const choice = $("#estimate-sms-choice");
  choice.hidden = !mayOffer || !evidence || (!option && !already);
  if (choice.hidden) { estimateSmsDraft = false; syncPreferenceButton(); return; }
  $("#estimate-sms-saved").hidden = !already;
  $("#estimate-sms-saved").textContent = config?.estimateSmsDeliveryAvailable === true && evidence.deliveryMarked === true
    ? "Luna will text you about this estimate."
    : "Text preference saved. The Wolf Pack Wash team will follow up about your estimate.";
  $("#estimate-sms-controls").hidden = already || !option;
  $("#estimate-sms-email").hidden = already;
  if (already || !option) {
    estimateSmsDraft = false;
    $("#estimate-sms-status").textContent = "";
    syncPreferenceButton();
    return;
  }
  $("#estimate-sms-label").textContent = option.checkboxLabel;
  $("#estimate-sms-helper").textContent = option.helper;
  $("#estimate-sms-disclosure").textContent = option.disclosure;
  $("#estimate-sms-terms").href = option.termsUrl;
  $("#estimate-sms-privacy").href = option.privacyUrl;
  $("#estimate-sms").checked = estimateSmsDraft;
  $("#estimate-sms").disabled = estimateSmsInFlight || addOnsInFlight;
  syncPreferenceButton();
}
async function submitEstimateSms() {
  const receipt = publicSession?.estimateRequest, option = estimateSmsOption(), evidence = confirmedEstimateSms();
  if (estimateSmsInFlight || addOnsInFlight || !estimateSmsDraft || !option || !validReceipt(receipt) ||
      !publicSession?.capability || !evidence || evidence.saved) return;
  const session = publicSession.sessionId;
  const status = $("#estimate-sms-status");
  estimateSmsInFlight = true; renderEstimateSms(true);
  status.textContent = "Saving your text preference…";
  try {
    const {body} = await api(`${API}/sessions/${encodeURIComponent(session)}/estimate-request/preferences`, {
      method: "POST", headers: {"content-type":"application/json", ...authHeaders()},
      body: JSON.stringify({requestId: receipt.requestId, estimateSms:{granted:true,copyVersion:option.copyVersion}}),
    });
    if (publicSession?.sessionId !== session) return;
    if (body.ok !== true || !validReceipt(body.estimateRequest) || body.estimateRequest.requestId !== receipt.requestId ||
        body.estimateRequest.estimateSmsOptedIn !== true) throw new Error("estimate_sms_unconfirmed");
    mergeSession({estimateRequest: body.estimateRequest, ok: body.ok});
    saveSession();
  } catch (error) {
    if (publicSession?.sessionId !== session) return;
    // Read-only evidence lookup; never silently retry the opt-in or rebook.
    try { await refreshSession(); } catch { /* No confirmed permission yet. */ }
    if (publicSession?.sessionId !== session) return;
    if (confirmedEstimateSms()?.saved !== true) {
      estimateSmsDraft = false;
      status.textContent = error.message === "estimate_sms_copy_changed"
        ? "We couldn’t confirm your text preference. Refresh to see the updated wording. Your estimate request is still saved."
        : "We couldn’t confirm your text preference. Your estimate request is still saved. We can follow up by email.";
    }
  } finally {
    estimateSmsInFlight = false;
    if (publicSession?.sessionId === session) applyEstimateState();
  }
}
function renderAddOns(visible, confirmed) {

  const box = $("#estimate-add-ons"), group = $("#add-ons-options");
  const options = addOnOptions();
  box.hidden = !visible || options.length === 0;
  if (box.hidden) return;
  $("#add-ons-intro").textContent = confirmed
    ? "Pick any additional services you’d like us to quote."
    : "Pick any services to include when you request your estimate.";
  $("#add-ons-submit").hidden = !confirmed;
  const saved = savedAddOns();
  const key = JSON.stringify([options, [...saved], addOnsInFlight, estimateInFlight]);
  if (addOnRenderKey === key) { syncPreferenceButton(); return; }
  addOnRenderKey = key;
  const focusId = group.contains(document.activeElement) ? document.activeElement.value : null;
  group.replaceChildren();
  for (const {id,label} of options) {
    if (saved.has(id)) addOnDraft.delete(id);
    const row = document.createElement("label"), checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.value = id; checkbox.checked = saved.has(id) || addOnDraft.has(id);
    checkbox.disabled = saved.has(id) || addOnsInFlight || estimateInFlight;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) addOnDraft.add(id); else addOnDraft.delete(id);
      saveSession(); syncPreferenceButton();
    });
    row.append(checkbox, document.createTextNode(saved.has(id) ? label + " (added)" : label)); group.append(row);
    if (focusId === id && !checkbox.disabled) checkbox.focus({ preventScroll: true });
  }
  syncPreferenceButton();
}
async function submitAddOns(onlyQueued = false) {
  const receipt = publicSession?.estimateRequest;
  const saved = savedAddOns();
  const services = [...(onlyQueued ? queuedEstimateAddOns : addOnDraft)].filter(id => !saved.has(id));
  if (estimateSmsInFlight || addOnsInFlight || !validReceipt(receipt) || !publicSession?.capability || !services.length) return;
  const session = publicSession.sessionId;
  const status = $("#add-ons-status");
  addOnsInFlight = true; renderAddOns(true, true); renderEstimateSms(true);
  status.textContent = "Saving preferences…";
  try {
    const {body} = await api(`${API}/sessions/${encodeURIComponent(session)}/estimate-request/preferences`, {
      method: "POST", headers: {"content-type":"application/json", ...authHeaders()},
      body: JSON.stringify({requestId: receipt.requestId,services}),
    });
    if (publicSession?.sessionId !== session) return;
    if (!validReceipt(body.estimateRequest) || body.estimateRequest.requestId !== receipt.requestId ||
        !services.every(id => body.estimateRequest.addOnServices?.includes(id))) throw new Error("add_ons_unconfirmed");
    mergeSession({estimateRequest: body.estimateRequest, ok: body.ok});
    saveSession();
    status.textContent = "Preferences saved to your estimate request.";
  } catch (error) {
    if (publicSession?.sessionId !== session) return;
    try { await refreshSession(); } catch { /* Explicit retry remains safe; never create another estimate. */ }
    if (publicSession?.sessionId !== session) return;
    status.textContent = services.every(id => savedAddOns().has(id))
      ? "Preferences saved to your estimate request."
      : error.message === "estimate_request_not_pending"
        ? "The office is already reviewing your estimate. Your lighting request is unchanged."
          : "We couldn’t confirm the additional services. Your lighting request is saved. You can try saving again.";
  } finally {
    addOnsInFlight = false;
    if (publicSession?.sessionId === session) {
      const savedNow = savedAddOns();
      queuedEstimateAddOns = queuedEstimateAddOns.filter(id => !savedNow.has(id));
      saveSession(); applyEstimateState();
    }
  }
}
async function commitQueuedAddOns() {
  if (automaticAddOnAttempted || !validReceipt(publicSession?.estimateRequest) || !queuedEstimateAddOns.length) return;
  automaticAddOnAttempted = true;
  await submitAddOns(true);
}
function canRequestEstimate() {
  return config?.estimateRequestOnly === true && Boolean(publicSession?.sessionId && publicSession.capability) &&
    ["pending","succeeded","unknown","failed"].includes(publicSession.generationStatus);
}
function applyEstimateState() {

  const booked = publicSession?.booking;
  const requested = validReceipt(publicSession?.estimateRequest);
  const enabled = canRequestEstimate();
  $("#estimate-panel").hidden = !enabled && !booked && !requested;
  $("#estimate-decision").hidden = Boolean(booked || requested);
  $("#add-ons-quicklink").hidden = !enabled || !addOnOptions().length;
  renderAddOns(enabled && !booked, Boolean(requested));
  renderEstimateSms(Boolean(requested) && enabled && !booked);
  $("#results-intro").textContent = requested
    ? "Your estimate is already saved. Here are your lighting ideas for reference."
    : "Choose a favorite, then request a free on-site estimate. Final placement and pricing are confirmed in person.";
  $("#estimate-yes").disabled = !enabled || estimateInFlight || Boolean(booked) || Boolean(requested);
  $$(".concept").forEach((control) => { control.disabled = estimateInFlight || Boolean(booked) || Boolean(requested) || publicSession?.requestStyle !== undefined; });
  if (booked || requested) {
    $("#result-status").className = "success";
    if (booked) {
      const visit = [booked.scheduledDate, booked.arrivalWindow].filter(Boolean).join(" · ");
      $("#result-status").textContent = [booked.message || "Previously booked estimate visit.", visit].filter(Boolean).join(" ");
    } else {
      $("#result-status").textContent = "Estimate request received. The Wolf Pack Wash team will be in touch soon to go over your lighting options and find a time that works for you.";
    }
    previewActive = false;
  }
}
async function renderResults() {
  const grid = $("#concepts"); grid.replaceChildren();
  const previews = publicSession.assets.filter((asset) => asset.kind === "generated_preview");
  const expectedStyles = expectedLightingStyles(lightingInterest);
  const previewsByStyle = new Map(previews.map((preview) => [preview.style, preview]));
  if (previews.length !== expectedStyles.length || previewsByStyle.size !== previews.length ||
      expectedStyles.some((style) => !previewsByStyle.has(style))) throw new Error("preview_incomplete");
  for (const preview of expectedStyles.map((style) => previewsByStyle.get(style))) {
    const button = document.createElement("button"); button.type = "button"; button.className = "concept"; button.dataset.style = preview.style; button.setAttribute("aria-pressed", String(chosenStyle === preview.style));
    const image = document.createElement("img"); image.alt = `${preview.style.replaceAll("-", " ")} lighting preview`; image.src = await assetUrl(preview.id); button.append(image);
    const copy = document.createElement("span"), title = document.createElement("b"), note = document.createElement("small"); title.textContent = preview.style.replaceAll("-", " "); note.textContent = "Choose this look"; copy.append(title, note); button.append(copy);
    button.onclick = () => { if (publicSession?.booking || validReceipt(publicSession?.estimateRequest) || publicSession?.requestStyle !== undefined || estimateInFlight) return; chosenStyle = preview.style; $$(".concept").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.style === chosenStyle))); $("#result-status").textContent = `${chosenStyle.replaceAll("-", " ")} selected. You can include it with your estimate request.`; saveSession(); };
    grid.append(button);
  }
  const keepEstimateFocus = $("#estimate-panel").contains(document.activeElement) || addOnDraft.size > 0 || estimateSmsDraft || estimateInFlight || addOnsInFlight || estimateSmsInFlight;
  $("#wizard").hidden = true; $("#results").hidden = false; $("#recovery").hidden = true; stopWaitingAnimation();
  if (!keepEstimateFocus) $("#results").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
  previewActive = true; applyEstimateState(); void commitQueuedAddOns();
}
async function requestEstimate() {
  if (estimateInFlight || !canRequestEstimate() || publicSession.booking || validReceipt(publicSession.estimateRequest)) return;
  const sessionId = publicSession.sessionId;
  estimateInFlight = true;
  publicSession.requestStyle = publicSession.requestStyle !== undefined ? publicSession.requestStyle : $("#results").hidden ? null : chosenStyle || null;
  queuedEstimateAddOns = [...addOnDraft];
  automaticAddOnAttempted = false;
  $("#result-status").textContent = "Saving your estimate request…";
  applyEstimateState();
  try {
    saveSession();
    const { body } = await api(`${API}/sessions/${encodeURIComponent(sessionId)}/estimate-request`, {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeaders() },
      body: JSON.stringify({ chosenStyle: publicSession.requestStyle }),
    });
    if (sessionId !== publicSession?.sessionId) return;
    if (!validReceipt(body.estimateRequest)) throw new Error("request_receipt_unconfirmed");
    mergeSession({estimateRequest: body.estimateRequest, ok: body.ok});
    saveSession();
    // Only a successful explicit estimate request can qualify as a conversion.
    try { if (body.ok === true) window.WPWMetaPixel?.recordEstimate(body.estimateRequest.metaEventId); } catch { /* Noncritical analytics. */ }
  } catch (error) {
    if (sessionId !== publicSession?.sessionId) return;
    try { await refreshSession(); } catch { /* Preserve the user's preview; no automatic repost. */ }
    if (sessionId !== publicSession?.sessionId) return;
    if (!validReceipt(publicSession.estimateRequest)) setError(error.message === "lighting_out_of_service_area"
      ? "This address is outside our service area. No estimate request or appointment was made."
      : error.message === "lighting_identity_not_ready" ? "We’re still saving your contact details. Your choices are kept; tap Request an estimate again in a moment."
      : "We couldn’t confirm your estimate request. Your choices are kept; tap Request an estimate again to retry safely.", "#result-status");
  } finally {
    estimateInFlight = false;
    if (sessionId === publicSession?.sessionId) { applyEstimateState(); void commitQueuedAddOns(); }
  }
}
async function resumePreview() {
  if (activeRequest || (!publicSession?.capability && !recoveryCapability)) return;
  activeRequest = new AbortController();
  showRecovery("Checking your lighting preview", "We’re checking the original request. This will not start another preview.");
  try {
    if (!publicSession?.capability) {
      const { body } = await api(`${API}/sessions/${submissionKey}`, { headers: { authorization: `Bearer ${recoveryCapability}` }, signal: activeRequest.signal });
      mergeSession({ ...body, capability: recoveryCapability });
      saveSession();
    } else await refreshSession();
    if (publicSession.generationStatus === "pending") showWaiting();
    applyEstimateState(); void commitQueuedAddOns();
    await createOrPollSession(null);
    await renderResults();
    $("#recovery").hidden = true;
  } catch (error) {
    if (error.message === "generation_outcome_unknown") showUnknownOutcome();
    else if (error.message === "lighting_generation_failed") showRecovery("Your preview couldn’t be generated", previewTerminalMessage(), false, false, "failed");
    else if (error.message === "preview_still_processing") showRecovery("Your previews are taking a little longer", "They may still finish. Check again without starting over. " + (validReceipt(publicSession?.estimateRequest) ? "Your estimate is saved." : "You can still request an estimate below."), true, false, "slow");
    else showRecovery("Your preview isn’t ready yet", previewTerminalMessage(), true, false, "uncertain");
  } finally { activeRequest = null; }
}
$("#check-preview").onclick = () => {
  if (activeRequest) { wakePendingPoll?.(); return; }
  void resumePreview();
};
window.addEventListener("pageshow", event => {
  if (event.persisted && activeRequest && !document.hidden) wakePendingPoll?.();
});
async function init() {
  const { body } = await api(`${API}/config?consentLayout=v4`); config = body;
  document.title = `${config.tenant.name} Lighting Preview`;
  if (config.tenant.logoUrl) {
    const logo = new Image(); logo.alt = config.tenant.name; logo.className = "brand-logo";
    logo.onload = () => $("#brand-mark").replaceChildren(logo);
    logo.src = config.tenant.logoUrl;
  }
  $("#brand-name").textContent = config.tenant.name.toUpperCase(); $("#footer-brand").textContent = config.tenant.name; const display = config.consent.display;
  const splitCopy = display && typeof display.checkboxLabel === "string" && typeof display.helper === "string" &&
    typeof display.disclosure === "string" && display.termsUrl === "https://www.wolfpackwashnc.com/terms-of-service" &&
    display.privacyUrl === "https://www.wolfpackwashnc.com/privacy-policy";
  $("#consent-copy").textContent = splitCopy ? display.checkboxLabel : config.consent.text;
  $("#marketing-consent-support").hidden = !splitCopy;
  if (splitCopy) {
    $("#marketing-sms-helper").textContent = display.helper;
    $("#marketing-sms-disclosure").textContent = display.disclosure;
    $("#marketing-sms-terms").href = display.termsUrl;
    $("#marketing-sms-privacy").href = display.privacyUrl;
  }
  document.documentElement.style.setProperty("--brand", config.tenant.brandColor || "#b52127"); document.documentElement.style.setProperty("--accent", config.tenant.accentColor || "#d1a840");
  if (config.generationMode === "synthetic-review") { $("#environment-note").hidden = false; $("#results-mode-note").hidden = false; $("#demo").hidden = false; }
  if (!config.generationAvailable) { $("#start").disabled = true; $("#start").textContent = "Preview temporarily unavailable"; }
  const pending = JSON.parse(sessionStorage.getItem(RECOVERY) || "null");
  if (pending?.key && pending?.capability && config.resumeOnConnectionLoss === true) {
    submissionKey = pending.key; recoveryCapability = pending.capability; lightingInterest = pending.interest || "";
  }
  const saved = JSON.parse(sessionStorage.getItem(STORAGE) || "null");
  if (saved?.publicSession?.capability) {
    publicSession = saved.publicSession; chosenStyle = saved.chosenStyle || ""; lightingInterest = saved.lightingInterest || inferLightingInterest(saved.publicSession.assets);
    const allowed = new Set(addOnOptions().map(option => option.id));
    for (const id of Array.isArray(saved.addOnDraft) ? saved.addOnDraft : []) if (allowed.has(id)) addOnDraft.add(id);
    queuedEstimateAddOns = (Array.isArray(saved.queuedAddOns) ? saved.queuedAddOns : []).filter(id => allowed.has(id));
    const interestControl = document.querySelector(`input[name="interest"][value="${CSS.escape(lightingInterest)}"]`);
    if (interestControl) interestControl.checked = true;
    if (config.resumeOnConnectionLoss === true) return resumePreview();
    try {
      await refreshSession();
      if (publicSession.generationStatus === "unknown") throw new Error("generation_outcome_unknown");
      if (publicSession.generationStatus === "pending") {
        activeRequest = new AbortController();
        $("#wizard").hidden = false;
        $("#submit").disabled = true;
        await createOrPollSession(null);
      }
      await renderResults();
    }
    catch (error) {
      if (error?.status === 404) clearSession();
      else { saveSession(); if (error.message === "generation_outcome_unknown") showUnknownOutcome(); else setError("Your saved preview is not ready yet. No new generation was submitted. Reload to check it again."); }
    } finally { activeRequest = null; $("#submit").disabled = false; }
  } else if (recoveryCapability) await resumePreview();
}

$("#start").onclick = () => { previewActive = true; $("#wizard").hidden = false; $("#wizard").scrollIntoView({ behavior: "smooth" }); showStep(0); };
$("#demo").onclick = async () => { const button = $("#demo"); button.disabled = true; try { const response = await fetch("/holiday-lighting/demo-home.png"); if (!response.ok) throw new Error("sample_unavailable"); await readPhoto(await response.blob()); $("#status").textContent = "Synthetic sample ready. Review results are a simulation, not a real AI edit."; $("#status").className = "success"; } catch { setError("The synthetic sample could not be loaded. Choose a photo instead."); } finally { button.disabled = false; } };
$("#photo").onchange = async (event) => {
  const revision = ++photoRevision;
  photoData = ""; $("#photo-preview").removeAttribute("src");
  const file = event.target.files[0];
  if (!file || file.size > 20 * 1024 * 1024) return setError("Choose a JPG, PNG, or WebP no larger than 20 MB.");
  $("#status").textContent = "Getting your photo ready to upload…"; $("#status").className = "";
  try {
    const blob = await preparePhoto(file);
    const data = await new Promise((resolve,reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject; reader.readAsDataURL(blob);
    });
    if (revision !== photoRevision) return;
    setPhoto(data); $("#status").textContent = "Photo ready.";
  } catch {
    if (revision === photoRevision) setError("That photo couldn’t be prepared. Try another JPG, PNG, or WebP.");
  }
};
$$('[data-next]').forEach((button) => { button.onclick = () => { if (step === 0 && !photoData) return setError("Choose a house photo to continue."); if (step === 1 && !$("input[name=interest]:checked")) return setError("Choose a lighting direction to continue."); if (step === 2 && !["street", "city", "state", "zip"].every((id) => $(`#${id}`).checkValidity())) return setError("Complete the property address to continue."); showStep(step + 1); }; });
$$('[data-back]').forEach((button) => { button.onclick = () => showStep(step - 1); });
$("#form").onsubmit = async (event) => {
  event.preventDefault();
  if (activeRequest || recoveryCapability) return;
  const contact = validateContact();
  if (!contact) return;
  lightingInterest = $("input[name=interest]:checked")?.value || "";
  const button = $("#submit");
  button.disabled = true; button.textContent = "Preparing your previews…";
  try {
    if (config.resumeOnConnectionLoss === true) {
      const key = [...crypto.getRandomValues(new Uint8Array(32))].map((byte) => byte.toString(16).padStart(2,"0")).join("");
      sessionStorage.setItem(RECOVERY, JSON.stringify({ key: submissionKey, capability: key, interest: lightingInterest }));
      recoveryCapability = key;
    }
    activeRequest = new AbortController();
    $("#status").textContent = "Uploading your photo…";
    await createOrPollSession(intakeBody(contact));
    saveSession(); await renderResults(); $("#recovery").hidden = true;
  } catch (error) {
    if (error.message === "generation_outcome_unknown") showUnknownOutcome();
    else if (error.message === "lighting_generation_failed") showRecovery("Your preview couldn’t be generated", previewTerminalMessage(), false, false, "failed");
    else if (error.message === "preview_still_processing") showRecovery("Your previews are taking a little longer", "They may still finish. Check again without starting over. " + (validReceipt(publicSession?.estimateRequest) ? "Your estimate is saved." : "You can still request an estimate below."), true, false, "slow");
    else if (recoveryCapability && !(error.status >= 400 && error.status < 500 && error.status !== 409)) {
      showRecovery("We’re checking your preview request", "The connection was interrupted. Check the original request without submitting it again.", true);
    } else {
      sessionStorage.removeItem(RECOVERY); recoveryCapability = ""; submissionKey = crypto.randomUUID();
      setError(error.message === "invalid_contact" ? "Check your name, phone, and email and try again." : "We couldn’t confirm your preview. Check your details and try again.");
    }
  } finally { activeRequest = null; button.disabled = false; button.textContent = "Generate my images"; }
};
$("#estimate-yes").onclick = requestEstimate;
$("#add-ons-submit").onclick = () => submitAddOns();
$("#add-ons-quicklink").onclick = event => {
  event.preventDefault();
  const panel = $("#estimate-add-ons");
  if (panel.hidden) return;
  panel.focus({preventScroll:true});
  panel.scrollIntoView({block:"start", behavior:reducedMotion.matches ? "instant" : "smooth"});
};
$("#estimate-sms").addEventListener("change",event => {
  estimateSmsDraft=event.target.checked;
  $("#estimate-sms-status").textContent = "";
  syncPreferenceButton();
});
$("#estimate-sms-submit").onclick = submitEstimateSms;
$("#estimate-no").onclick = () => { if (!estimateInFlight && config?.estimateRequestOnly === true && !publicSession?.booking && !validReceipt(publicSession?.estimateRequest)) $("#result-status").textContent = "No estimate requested. You can come back to it while this tab is open."; };
function cancelPreview() { if (estimateInFlight || addOnsInFlight || estimateSmsInFlight) return; if (!confirm("Cancel this preview? A preview already submitted may remain privately saved, and any submitted estimate request will remain on file.")) return; activeRequest?.abort(); activeRequest = null; clearSession(); sessionStorage.removeItem(RECOVERY); recoveryCapability = ""; previewActive = false; ++photoRevision; photoData = ""; submissionKey = crypto.randomUUID(); $("#form").reset(); $("#photo-preview").removeAttribute("src"); $("#wizard").hidden = true; $("#results").hidden = true; $("#recovery").hidden = true; stopWaitingAnimation(); applyEstimateState(); }
$("#cancel-preview").onclick = cancelPreview; $("#start-over").onclick = cancelPreview;
window.addEventListener("beforeunload", (event) => { if (recoveryCapability || (!previewActive && !activeRequest)) return; event.preventDefault(); event.returnValue = ""; });
init().catch(() => { document.body.innerHTML = '<main><section class="card"><h1>Preview unavailable</h1><p>Please try again later.</p></section></main>'; });
