import { expectedLightingStyles } from "/holiday-lighting/style-contract.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const API = "https://pay.wolfpackwashnc.com/api/public/holiday-lighting";
const STORAGE = "swell-lighting-public-session-v1";
const stepNames = ["House photo", "Lighting direction", "Property", "Contact & reveal"];
let config;
let step = 0;
let photoData = "";
let publicSession = null;
let chosenStyle = "";
let lightingInterest = "";
let activeRequest = null;
let previewActive = false;
let estimateInFlight = false;
let submissionKey = crypto.randomUUID();

function showUnknownOutcome() {
  $("#recovery").hidden = false;
  $("#wizard").hidden = true;
  $("#results").hidden = true;
  $("#start").disabled = true;
  $("#recovery-status").textContent = "Your details and photo were saved, but we cannot confirm the preview result. No estimate was scheduled. Contact our team before starting another preview; it will not be retried automatically.";
  $("#recovery").scrollIntoView({ behavior: "smooth" });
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
async function api(url, options = {}) { const response = await fetch(url, { ...options, credentials: "include" }); const body = await response.json().catch(() => ({})); if (!response.ok) throw Object.assign(new Error(body.error || "request_failed"), { status: response.status, body }); return { response, body }; }
function authHeaders() { return { authorization: `Bearer ${publicSession.capability}` }; }
function saveSession() { if (publicSession?.capability) sessionStorage.setItem(STORAGE, JSON.stringify({ publicSession, chosenStyle, lightingInterest })); }
function clearSession() { sessionStorage.removeItem(STORAGE); publicSession = null; chosenStyle = ""; lightingInterest = ""; }
function inferLightingInterest(assets = []) {
  const styles = new Set(assets.filter((asset) => asset.kind === "generated_preview").map((asset) => asset.style));
  for (const interest of ["seasonal", "permanent", "both"]) {
    const expected = expectedLightingStyles(interest);
    if (styles.size === expected.length && expected.every((style) => styles.has(style))) return interest;
  }
  return "";
}
function attribution() { const query = new URLSearchParams(location.search); const allowed = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]; return Object.fromEntries(allowed.flatMap((key) => query.get(key) ? [[key, query.get(key).slice(0, 300)]] : [])); }
function intakeBody() {
  return {
    idempotencyKey: submissionKey,
    photo: { dataUrl: photoData },
    answers: { lighting_interest: $("input[name=interest]:checked")?.value || "", property_address: $("#street").value },
    contact: { name: $("#name").value, phone: $("#phone").value, email: $("#email").value },
    address: { street: $("#street").value, city: $("#city").value, state: $("#state").value, zip: $("#zip").value },
    consent: { marketingGranted: $("#consent").checked, copyVersion: config.consent.copyVersion, text: config.consent.text },
    attribution: attribution(),
  };
}
async function createOrPollSession(body) {
  // A saved in-flight capability resumes with GET only, including after reload.
  const created = publicSession?.capability && ["pending", "unknown"].includes(publicSession.generationStatus)
    ? { body: publicSession }
    : await api(`${API}/sessions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: activeRequest.signal });
  let result = created.body;
  if (result.sessionId && result.capability) { publicSession = result; saveSession(); }
  // Recovery polls read the existing session, never resubmit a paid-generation POST.
  for (let attempt = 0; attempt < 300; attempt += 1) {
    if (result.generationStatus === "succeeded") return result;
    if (result.generationStatus === "unknown") throw Object.assign(new Error("generation_outcome_unknown"), { body: result });
    if (result.generationStatus === "failed") throw Object.assign(new Error("lighting_generation_failed"), { body: result });
    if (!publicSession?.capability) throw new Error("session_recovery_unavailable");
    $("#status").textContent = "Your preview is still being prepared…";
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
function applyEstimateState() {
  const booked = publicSession?.booking;
  const requested = validReceipt(publicSession?.estimateRequest);
  const enabled = config?.estimateRequestOnly === true;
  $("#estimate-yes").disabled = !enabled || estimateInFlight || Boolean(booked) || Boolean(requested);
  $$(".concept").forEach((control) => { control.disabled = estimateInFlight || Boolean(booked) || Boolean(requested) || publicSession?.requestStyle !== undefined; });
  if (booked || requested) {
    $("#result-status").className = "success";
    if (booked) {
      const visit = [booked.scheduledDate, booked.arrivalWindow].filter(Boolean).join(" · ");
      $("#result-status").textContent = [booked.message || "Previously booked estimate visit.", visit].filter(Boolean).join(" ");
    } else {
      $("#result-status").textContent = "Your estimate request was received. We’ll review it and contact you. No appointment is booked.";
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
async function init() {
  const { body } = await api(`${API}/config`); config = body;
  document.title = `${config.tenant.name} Lighting Preview`;
  if (config.tenant.logoUrl) {
    const logo = new Image(); logo.alt = config.tenant.name; logo.className = "brand-logo";
    logo.onload = () => $("#brand-mark").replaceChildren(logo);
    logo.src = config.tenant.logoUrl;
  }
  $("#brand-name").textContent = config.tenant.name.toUpperCase(); $("#footer-brand").textContent = config.tenant.name; $("#consent-copy").textContent = config.consent.text;
  document.documentElement.style.setProperty("--brand", config.tenant.brandColor || "#b52127"); document.documentElement.style.setProperty("--accent", config.tenant.accentColor || "#d1a840");
  if (config.generationMode === "synthetic-review") { $("#environment-note").hidden = false; $("#results-mode-note").hidden = false; $("#demo").hidden = false; }
  if (!config.generationAvailable) { $("#start").disabled = true; $("#start").textContent = "Preview temporarily unavailable"; }
  const saved = JSON.parse(sessionStorage.getItem(STORAGE) || "null");
  if (saved?.publicSession?.capability) {
    publicSession = saved.publicSession; chosenStyle = saved.chosenStyle || ""; lightingInterest = saved.lightingInterest || inferLightingInterest(saved.publicSession.assets);
    const interestControl = document.querySelector(`input[name="interest"][value="${CSS.escape(lightingInterest)}"]`);
    if (interestControl) interestControl.checked = true;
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
  }
}

$("#start").onclick = () => { previewActive = true; $("#wizard").hidden = false; $("#wizard").scrollIntoView({ behavior: "smooth" }); showStep(0); };
$("#demo").onclick = async () => { const button = $("#demo"); button.disabled = true; try { const response = await fetch("/holiday-lighting/demo-home.png"); if (!response.ok) throw new Error("sample_unavailable"); await readPhoto(await response.blob()); $("#status").textContent = "Synthetic sample ready. Review results are a simulation, not a real AI edit."; $("#status").className = "success"; } catch { setError("The synthetic sample could not be loaded. Choose a photo instead."); } finally { button.disabled = false; } };
$("#photo").onchange = (event) => { const file = event.target.files[0]; if (!file || file.size > 8 * 1024 * 1024) return setError("Choose a JPG, PNG, or WebP no larger than 8 MB."); readPhoto(file).catch(() => setError("That photo could not be read.")); };
$$('[data-next]').forEach((button) => { button.onclick = () => { if (step === 0 && !photoData) return setError("Choose a house photo to continue."); if (step === 1 && !$("input[name=interest]:checked")) return setError("Choose a lighting direction to continue."); if (step === 2 && !["street", "city", "state", "zip"].every((id) => $(`#${id}`).checkValidity())) return setError("Complete the property address to continue."); showStep(step + 1); }; });
$$('[data-back]').forEach((button) => { button.onclick = () => showStep(step - 1); });
$("#form").onsubmit = async (event) => { event.preventDefault(); if (!$("#name").value.trim() || !$("#phone").value.trim()) return setError("Add your name and mobile phone."); lightingInterest = $("input[name=interest]:checked")?.value || ""; const button = $("#submit"); button.disabled = true; button.textContent = "Preparing your previews…"; activeRequest = new AbortController(); try { publicSession = await createOrPollSession(intakeBody()); saveSession(); await renderResults(); } catch (error) { if (error.name !== "AbortError") { if (["generation_outcome_unknown", "preview_still_processing"].includes(error.message)) { saveSession(); if (error.message === "generation_outcome_unknown") showUnknownOutcome(); else setError("Your preview is still pending. Your details are saved. Reload to check again; no new generation will be submitted."); } else if (error.body?.sessionId) { publicSession = { ...error.body, capability: error.body.capability || publicSession?.capability || null }; saveSession(); submissionKey = crypto.randomUUID(); setError("Your contact details, answers, and private photo were saved, but image generation did not finish. No estimate was scheduled. You can try a new preview later."); } else setError("We couldn’t save and prepare your preview. Your answers remain in this tab—please try again."); } } finally { activeRequest = null; button.disabled = false; button.textContent = "Generate my images"; } };
$("#estimate-yes").onclick = requestEstimate;
$("#estimate-no").onclick = () => { if (!estimateInFlight && config?.estimateRequestOnly === true && !publicSession?.booking && !validReceipt(publicSession?.estimateRequest)) $("#result-status").textContent = "No estimate requested. Your private preview is still available in this tab."; };
function cancelPreview() { if (estimateInFlight) return; if (!confirm("Cancel this preview? A preview already submitted may remain privately saved, and any submitted estimate request will remain on file.")) return; activeRequest?.abort(); activeRequest = null; clearSession(); previewActive = false; photoData = ""; submissionKey = crypto.randomUUID(); $("#form").reset(); $("#photo-preview").removeAttribute("src"); $("#wizard").hidden = true; $("#results").hidden = true; }
$("#cancel-preview").onclick = cancelPreview; $("#start-over").onclick = cancelPreview;
window.addEventListener("beforeunload", (event) => { if (!previewActive && !activeRequest) return; event.preventDefault(); event.returnValue = ""; });
init().catch(() => { document.body.innerHTML = '<main><section class="card"><h1>Preview unavailable</h1><p>Please try again later.</p></section></main>'; });
