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
let submissionKey = crypto.randomUUID();
let recoveryCapability = "";
function showRecovery(title, message, retry = false) {
  $("#recovery-title").textContent = title; $("#recovery-status").textContent = message;
  $("#check-preview").hidden = !retry; $("#recovery").hidden = false;
  $("#wizard").hidden = true; $("#results").hidden = true; $("#start").disabled = true;
  $("#recovery").scrollIntoView({ behavior: "smooth" });
}

function showUnknownOutcome() {
  showRecovery("We couldn’t confirm your preview result", "Your details were saved, but we cannot confirm the preview result. No estimate was requested. Contact our team before starting another preview.");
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
function saveSession() { if (publicSession?.capability) sessionStorage.setItem(STORAGE, JSON.stringify({ publicSession, chosenStyle, lightingInterest })); }
function clearSession() { estimateSmsDraft = false; addOnDraft.clear(); $("#add-ons-status").textContent = ""; sessionStorage.removeItem(STORAGE); publicSession = null; chosenStyle = ""; lightingInterest = ""; }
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
  // A saved in-flight capability resumes with GET only, including after reload.
  const created = !body && publicSession?.capability ? { body: publicSession }
    : await api(`${API}/sessions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: activeRequest.signal });
  let result = created.body;
  if (recoveryCapability && result.sessionId === submissionKey) result.capability = recoveryCapability;
  if (result.sessionId && result.capability) { publicSession = result; saveSession(); }
  // Recovery polls read the existing session, never resubmit a paid-generation POST.
  for (let attempt = 0; attempt < 300; attempt += 1) {
    if (result.generationStatus === "succeeded") return result;
    if (result.generationStatus === "unknown") throw Object.assign(new Error("generation_outcome_unknown"), { body: result });
    if (result.generationStatus === "failed") throw Object.assign(new Error("lighting_generation_failed"), { body: result });
    if (!publicSession?.capability) throw new Error("session_recovery_unavailable");
    previewActive = false;
    if ($("#recovery").hidden) showRecovery("We’re preparing your lighting previews", "Your details are saved. Keep this tab open and your previews will appear when they’re ready.");
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const poll = await api(`${API}/sessions/${publicSession.sessionId}`, { headers: authHeaders(), signal: activeRequest.signal });
    result = { ...publicSession, ...poll.body };
    publicSession = result; saveSession();
  }
  throw Object.assign(new Error("preview_still_processing"), { body: publicSession });
}
async function assetUrl(assetId) { const response = await fetch(`${API}/sessions/${publicSession.sessionId}/assets/${assetId}`, { headers: authHeaders(), credentials: "include" }); if (!response.ok) throw Object.assign(new Error("preview_unavailable"), { status: response.status }); return URL.createObjectURL(await response.blob()); }
async function refreshSession() {
  const { body } = await api(`${API}/sessions/${publicSession.sessionId}`, { headers: authHeaders() });
  publicSession = { ...publicSession, ...body, booking: body.booking || publicSession.booking || null, estimateRequest: validReceipt(body.estimateRequest) ? body.estimateRequest : publicSession.estimateRequest || null };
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
  if (typeof item?.copyVersion !== "string" || typeof item.checkboxLabel !== "string" ||
      typeof item.helper !== "string" || typeof item.disclosure !== "string" || item.termsUrl !== "https://www.wolfpackwashnc.com/terms-of-service" ||
      item.privacyUrl !== "https://www.wolfpackwashnc.com/privacy-policy") return null;
  return item;
}
function syncPreferenceButton() {
  $("#add-ons-submit").disabled = addOnsInFlight || (!addOnDraft.size && !(estimateSmsDraft && estimateSmsOption()));
}
function renderEstimateSms() {
  const already = publicSession?.estimateRequest?.estimateSmsOptedIn === true;
  const option = estimateSmsOption();
  $("#estimate-sms-choice").hidden = !option && !already;
  $("#estimate-sms-saved").hidden = !already;
  $("#estimate-sms").closest("label").hidden = already || !option;
  $("#estimate-sms-helper").hidden = already || !option;
  $("#estimate-sms-disclosure").hidden = already || !option;
  $("#estimate-sms-terms").parentElement.hidden = already || !option;
  $("#estimate-sms-email").hidden = already || !option;
  if (already || !option) { estimateSmsDraft = false; return; }
  $("#estimate-sms-label").textContent = option.checkboxLabel;
  $("#estimate-sms-helper").textContent = option.helper;
  $("#estimate-sms-disclosure").textContent = option.disclosure;
  $("#estimate-sms-terms").href = option.termsUrl;
  $("#estimate-sms-privacy").href = option.privacyUrl;
  $("#estimate-sms").checked = estimateSmsDraft;
  $("#estimate-sms").disabled = addOnsInFlight;
}
function renderAddOns(visible) {

  const box = $("#estimate-add-ons"), group = $("#add-ons-options");
  const options = addOnOptions();
  box.hidden = !visible || options.length === 0;
  if (box.hidden) { addOnDraft.clear(); estimateSmsDraft = false; $("#add-ons-status").textContent = ""; return; }
  renderEstimateSms();
  const saved = savedAddOns();
  group.replaceChildren();
  for (const {id,label} of options) {
    if (saved.has(id)) addOnDraft.delete(id);
    const row = document.createElement("label"), checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.value = id; checkbox.checked = saved.has(id) || addOnDraft.has(id);
    checkbox.disabled = saved.has(id) || addOnsInFlight;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) addOnDraft.add(id); else addOnDraft.delete(id);
      syncPreferenceButton();
    });
    row.append(checkbox, document.createTextNode(saved.has(id) ? label + " (added)" : label)); group.append(row);
  }
  syncPreferenceButton();
}
async function submitAddOns() {
  const receipt = publicSession?.estimateRequest;
  const option = estimateSmsOption();
  const sms = estimateSmsDraft && option && receipt?.estimateSmsOptedIn !== true
    ? { granted: true, copyVersion: option.copyVersion } : undefined;
  if (addOnsInFlight || !validReceipt(receipt) || !publicSession?.capability || (!addOnDraft.size && !sms)) return;
  const session = publicSession.sessionId, services = [...addOnDraft];
  const status = $("#add-ons-status");
  addOnsInFlight = true; renderAddOns(true);
  status.textContent = "Saving preferences…";
  try {
    const {body} = await api(`${API}/sessions/${encodeURIComponent(session)}/estimate-request/preferences`, {
      method: "POST", headers: {"content-type":"application/json", ...authHeaders()},
      body: JSON.stringify({requestId: receipt.requestId,services,...(sms ? {estimateSms:sms} : {})}),
    });
    if (publicSession?.sessionId !== session) return;
    if (!validReceipt(body.estimateRequest) || body.estimateRequest.requestId !== receipt.requestId ||
        !services.every(id => body.estimateRequest.addOnServices?.includes(id)) || (sms && body.estimateRequest.estimateSmsOptedIn !== true)) throw new Error("add_ons_unconfirmed");
    publicSession.estimateRequest = body.estimateRequest;
    saveSession();
    status.textContent = "Preferences saved to your estimate request.";
  } catch (error) {
    if (publicSession?.sessionId !== session) return;
    try { await refreshSession(); } catch { /* Explicit retry remains safe; never create another estimate. */ }
    if (publicSession?.sessionId !== session) return;
    status.textContent = services.every(id => savedAddOns().has(id)) && (!sms || publicSession.estimateRequest?.estimateSmsOptedIn === true)
      ? "Preferences saved to your estimate request."
      : error.message === "estimate_request_not_pending"
        ? "The office is already reviewing your estimate. Your lighting request is unchanged."
          : error.message === "estimate_sms_copy_changed"
          ? "Your lighting request is saved. Refresh to review the updated text permission, or uncheck it to save services only."
          : "We couldn’t confirm these preferences. Your lighting request is saved. You can try saving again.";
  } finally {
    addOnsInFlight = false;
    if (publicSession?.sessionId === session) applyEstimateState();
  }
}
function applyEstimateState() {

  const booked = publicSession?.booking;
  const requested = validReceipt(publicSession?.estimateRequest);
  const enabled = config?.estimateRequestOnly === true;
  $("#estimate-decision").hidden = Boolean(booked || requested);
  renderAddOns(enabled && Boolean(requested) && !booked);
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
  } else if (!enabled) {
    setError("Estimate requests are temporarily unavailable. No appointment is booked.", "#result-status");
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
  $("#wizard").hidden = true; $("#results").hidden = false; $("#results").scrollIntoView({ behavior: "smooth" }); previewActive = true; applyEstimateState();
}
async function requestEstimate() {
  if (estimateInFlight || config?.estimateRequestOnly !== true || !publicSession?.capability ||
      publicSession.generationStatus !== "succeeded" || publicSession.booking || validReceipt(publicSession.estimateRequest)) return;
  const sessionId = publicSession.sessionId;
  estimateInFlight = true;
  publicSession.requestStyle = publicSession.requestStyle !== undefined ? publicSession.requestStyle : chosenStyle || null;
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
    publicSession.estimateRequest = body.estimateRequest;
    saveSession();
  } catch (error) {
    if (sessionId !== publicSession?.sessionId) return;
    try { await refreshSession(); } catch { /* Preserve the user's preview; no automatic repost. */ }
    if (sessionId !== publicSession?.sessionId) return;
    if (!validReceipt(publicSession.estimateRequest)) setError(error.message === "lighting_out_of_service_area"
      ? "This address is outside our service area. No estimate request or appointment was made."
      : "We couldn’t confirm your estimate request. Your preview is still here. Try Request an estimate again to check.", "#result-status");
  } finally {
    estimateInFlight = false;
    if (sessionId === publicSession?.sessionId) applyEstimateState();
  }
}
async function resumePreview() {
  if (activeRequest || (!publicSession?.capability && !recoveryCapability)) return;
  activeRequest = new AbortController();
  showRecovery("Checking your lighting preview", "We’re checking the original request. This will not start another preview.");
  try {
    if (!publicSession?.capability) {
      const { body } = await api(`${API}/sessions/${submissionKey}`, { headers: { authorization: `Bearer ${recoveryCapability}` }, signal: activeRequest.signal });
      publicSession = { ...body, capability: recoveryCapability };
      saveSession();
    } else await refreshSession();
    if (publicSession.generationStatus === "pending") showRecovery("We’re preparing your lighting previews", "Your details are saved. Your previews will appear when they’re ready.");
    publicSession = await createOrPollSession(null);
    await renderResults();
    $("#recovery").hidden = true;
  } catch (error) {
    if (error.message === "generation_outcome_unknown") showUnknownOutcome();
    else if (error.message === "lighting_generation_failed") showRecovery("Your preview couldn’t be generated", "Your details were saved, but your preview did not finish. No estimate was requested.");
    else showRecovery("Your preview isn’t ready yet", "We couldn’t confirm the result. Check again here without submitting a duplicate request.", true);
  } finally { activeRequest = null; }
}
$("#check-preview").onclick = resumePreview;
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
        publicSession = await createOrPollSession(null);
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
    publicSession = await createOrPollSession(intakeBody(contact));
    saveSession(); await renderResults(); $("#recovery").hidden = true;
  } catch (error) {
    if (error.message === "generation_outcome_unknown") showUnknownOutcome();
    else if (error.message === "lighting_generation_failed") showRecovery("Your preview couldn’t be generated", "Your details were saved, but your images did not finish. No estimate was requested.");
    else if (recoveryCapability && !(error.status >= 400 && error.status < 500 && error.status !== 409)) {
      showRecovery("We’re checking your preview request", "The connection was interrupted. Check the original request without submitting it again.", true);
    } else {
      sessionStorage.removeItem(RECOVERY); recoveryCapability = ""; submissionKey = crypto.randomUUID();
      setError(error.message === "invalid_contact" ? "Check your name, phone, and email and try again." : "We couldn’t confirm your preview. Check your details and try again.");
    }
  } finally { activeRequest = null; button.disabled = false; button.textContent = "Generate my images"; }
};
$("#estimate-yes").onclick = requestEstimate;
$("#add-ons-submit").onclick = submitAddOns;
$("#estimate-sms").addEventListener("change",event => { estimateSmsDraft=event.target.checked; syncPreferenceButton(); });
$("#estimate-no").onclick = () => { if (!estimateInFlight && config?.estimateRequestOnly === true && !publicSession?.booking && !validReceipt(publicSession?.estimateRequest)) $("#result-status").textContent = "No estimate requested. Your private preview is still available in this tab."; };
function cancelPreview() { if (estimateInFlight) return; if (!confirm("Cancel this preview? A preview already submitted may remain privately saved, and any submitted estimate request will remain on file.")) return; activeRequest?.abort(); activeRequest = null; clearSession(); sessionStorage.removeItem(RECOVERY); recoveryCapability = ""; previewActive = false; ++photoRevision; photoData = ""; submissionKey = crypto.randomUUID(); $("#form").reset(); $("#photo-preview").removeAttribute("src"); $("#wizard").hidden = true; $("#results").hidden = true; }
$("#cancel-preview").onclick = cancelPreview; $("#start-over").onclick = cancelPreview;
window.addEventListener("beforeunload", (event) => { if (recoveryCapability || (!previewActive && !activeRequest)) return; event.preventDefault(); event.returnValue = ""; });
init().catch(() => { document.body.innerHTML = '<main><section class="card"><h1>Preview unavailable</h1><p>Please try again later.</p></section></main>'; });
