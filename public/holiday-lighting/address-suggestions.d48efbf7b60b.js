const street = document.querySelector("#street");
const panel = document.querySelector("#property-address-suggestions");
const list = document.querySelector("#property-address-options");
const attribution = document.querySelector("#property-address-attribution");
const notice = document.querySelector("#property-address-notice");

if (street && panel?.dataset.mapsBrowserKey && list && notice && attribution) {
  const fields = ["street", "city", "state", "zip"].map(id => document.getElementById(id));
  const step = street.closest("[data-step]");
  const form = street.form;
  let library, session, timer, generation = 0, options = [], highlighted = -1, selecting = false;
  let suggestionsUsed = 0;
  let touch = null;
  const unavailable = "Address suggestions unavailable. You can enter the address manually.";

  function withDeadline(work) {
    let timeout;
    return Promise.race([
      Promise.resolve(work),
      new Promise((_, reject) => { timeout = setTimeout(() => reject(Error("places_timeout")), 4000); }),
    ]).finally(() => clearTimeout(timeout));
  }

  function placesLibrary() {
    if (!library) {
      library = withDeadline(new Promise((resolve, reject) => {
        const initialize = () => Promise.resolve().then(() => globalThis.google.maps.importLibrary("places")).then(resolve, reject);
        if (globalThis.google?.maps?.importLibrary) return initialize();
        const callback = "__wpwLightingPlacesReady";
        const script = document.createElement("script");
        const url = new URL("https://maps.googleapis.com/maps/api/js");
        url.search = new URLSearchParams({key:panel.dataset.mapsBrowserKey, v:"quarterly", loading:"async", auth_referrer_policy:"origin", callback});
        globalThis[callback] = () => { delete globalThis[callback]; initialize(); };
        script.async = true;
        script.referrerPolicy = "origin";
        script.onerror = () => { delete globalThis[callback]; reject(Error("places_load")); };
        script.src = url.href;
        document.head.append(script);
      }));
    }
    return library;
  }

  function dismiss() {
    if (touch) releaseTouch(touch, true);
    list.replaceChildren(); list.hidden = true; attribution.hidden = true;
    street.setAttribute("aria-expanded", "false");
    street.removeAttribute("aria-activedescendant");
    options = []; highlighted = -1;
  }
  function invalidate() {
    clearTimeout(timer); timer = null; selecting = false;
    return ++generation;
  }
  function resetSession() { session = undefined; suggestionsUsed = 0; }
  function say(text) { notice.textContent = text; }
  function mark(index) {
    highlighted = index;
    [...list.children].forEach((item, i) => item.setAttribute("aria-selected", String(i === index)));
    street.setAttribute("aria-activedescendant", list.children[index].id);
    list.children[index].scrollIntoView({block:"nearest"});
  }

  // Never replace a unit the customer typed, or send it in the suggestion query.
  const unitPattern = /(?:\s*,?\s+)(?:(?:apt(?:artment)?|suite|ste|unit|lot|floor|fl)\.?\s+|#\s*)([0-9A-Za-z][0-9A-Za-z -]{0,23})\s*$/i;
  const unitMarker = /\s(?:apt(?:artment)?|suite|ste|unit|lot|floor|fl)\.?(?:\s|$)|\s#/i;
  function toAddress(components, originalStreet) {
    const get = (types, short = false) => {
      if (!Array.isArray(components)) return "";
      for (const type of types) {
        for (const component of components) {
          if (!component?.types?.includes(type)) continue;
          const value = short ? component.shortText : component.longText;
          if (typeof value === "string" && value.trim()) return value.trim();
        }
      }
      return "";
    };
    const number = get(["street_number"]), route = get(["route"]);
    const suppliedUnit = originalStreet.match(unitPattern)?.[0]?.trim().replace(/^,\s*/, "");
    if (!suppliedUnit && unitMarker.test(originalStreet)) throw Error("address_unparsed_unit");
    const googleUnit = get(["subpremise"]);
    const line = [number, route, suppliedUnit || (googleUnit ? "#" + googleUnit : "")].filter(Boolean).join(" ");
    const city = get(["locality", "postal_town", "sublocality_level_1"]);
    const state = get(["administrative_area_level_1"], true);
    const baseZip = get(["postal_code"]), zipSuffix = get(["postal_code_suffix"]);
    const zip = baseZip + (/^\d{4}$/.test(zipSuffix) && /^\d{5}$/.test(baseZip) ? "-" + zipSuffix : "");
    if (get(["country"], true) !== "US" || !number || !route || line.length > 160 ||
        !city || city.length > 120 || !/^[A-Z]{2}$/.test(state) || !/^\d{5}(?:-\d{4})?$/.test(zip))
      throw Error("address_incomplete");
    return [line, city, state, zip];
  }

  async function choose(option) {
    const captured = fields.map(field => field.value);
    const nonce = invalidate(); selecting = true; dismiss(); say("");
    // Details terminates Google's session; any subsequent query needs a new token.
    resetSession();
    try {
      const place = option.prediction.toPlace();
      await withDeadline(place.fetchFields({fields:["addressComponents"]}));
      if (nonce !== generation || step?.hidden || fields.some((field, i) => field.value !== captured[i])) return;
      const address = toAddress(place.addressComponents, captured[0]);
      fields.forEach((field, i) => { field.value = address[i]; });
      say("Address filled. You can edit any field.");
    } catch (_) {
      if (nonce === generation) say("Couldn’t fill this address. Please enter it manually.");
    } finally {
      if (nonce === generation) selecting = false;
    }
  }

  async function suggest(input, nonce) {
    try {
      const {AutocompleteSuggestion, AutocompleteSessionToken} = await placesLibrary();
      if (nonce !== generation || step?.hidden || document.activeElement !== street) return;
      session ||= new AutocompleteSessionToken();
      // A short typing session has a soft request ceiling; project quotas are separate.
      if (suggestionsUsed >= 12) { say("You can finish entering the address manually."); return; }
      suggestionsUsed += 1;
      const result = await withDeadline(AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input, sessionToken:session, includedRegionCodes:["us"], region:"us", language:"en-US",
        locationBias:{center:{lat:35.7796,lng:-78.6382}, radius:50000},
      }));
      if (nonce !== generation || step?.hidden || document.activeElement !== street) return;
      options = (result?.suggestions ?? []).map(s => ({prediction:s.placePrediction,label:s.placePrediction?.text?.toString()}))
        .filter(o => typeof o.prediction?.toPlace === "function" && typeof o.label === "string" && o.label.length >= 1 && o.label.length <= 240)
        .slice(0,5);
      if (!options.length) { say("No suggestions found. You can enter the address manually."); return; }
      options.forEach((option, i) => {
        const item = document.createElement("li");
        item.setAttribute("role","option"); item.setAttribute("aria-selected","false");
        item.id = "property-address-option-" + i; item.textContent = option.label;
        item.addEventListener("pointerdown", event => event.preventDefault());
        // Mobile browsers can blur the input before delivering the synthetic click.
        // Keep the option alive for the gesture and commit only a stationary tap.
        item.addEventListener("touchstart", event => {
          if (event.touches.length !== 1 || !options.includes(option)) return;
          const point = event.changedTouches[0];
          if (!point) return;
          if (touch) releaseTouch(touch, true);
          const pending = {id:point.identifier, x:point.clientX, y:point.clientY, item, blurred:false, moved:false};
          touch = pending;
          pending.timer = setTimeout(() => releaseTouch(pending), 1200);
        }, {passive:true});
        item.addEventListener("touchmove", event => {
          const pending = touch;
          const point = pending && Array.from(event.changedTouches).find(p => p.identifier === pending.id);
          if (pending?.item === item && point && Math.hypot(point.clientX - pending.x, point.clientY - pending.y) > 12)
            pending.moved = true;
        }, {passive:true});
        item.addEventListener("touchcancel", () => { if (touch?.item === item) releaseTouch(touch); }, {passive:true});
        item.addEventListener("touchend", event => {
          const pending = touch;
          if (pending?.item !== item) return;
          const point = Array.from(event.changedTouches).find(p => p.identifier === pending.id);
          if (!point) return;
          const tap = !pending.moved && !event.touches.length &&
            Math.hypot(point.clientX - pending.x, point.clientY - pending.y) <= 12;
          releaseTouch(pending, tap);
          if (!tap || !options.includes(option)) return;
          if (event.cancelable) event.preventDefault();
          choose(option);
        }, {passive:false});
        item.addEventListener("click", () => { if (options.includes(option)) choose(option); });
        list.append(item);
      });
      list.hidden = false; attribution.hidden = false;
      street.setAttribute("aria-expanded","true");
      say(options.length + " address suggestions available.");
    } catch (_) {
      if (nonce === generation) say(unavailable);
    }
  }

  street.setAttribute("role","combobox"); street.setAttribute("aria-autocomplete","list");
  street.setAttribute("aria-controls", list.id); street.setAttribute("aria-expanded","false");
  street.setAttribute("autocomplete","off"); panel.hidden = false;
  street.addEventListener("input", () => {
    const nonce = invalidate(); dismiss(); say("");
    const original = street.value.trim();
    const input = original.replace(unitPattern, "").trim();
    if (!input) resetSession();
    if (input.length >= 5 && input.length <= 120) timer = setTimeout(() => { timer = null; suggest(input, nonce); }, 425);
  });
  street.addEventListener("keydown", event => {
    if (event.key === "Escape") { invalidate(); dismiss(); say(""); return; }
    if (!options.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      mark((highlighted < 0 ? (delta > 0 ? 0 : options.length - 1) : (highlighted + delta + options.length) % options.length));
    } else if (event.key === "Enter" && highlighted >= 0) {
      event.preventDefault(); choose(options[highlighted]);
    }
  });
  function cleanBlur() {
    if (!selecting) { invalidate(); dismiss(); say(""); resetSession(); }
  }
  function releaseTouch(pending, accepting = false) {
    if (touch !== pending) return;
    clearTimeout(pending.timer);
    touch = null;
    if (!accepting && pending.blurred) cleanBlur();
  }
  street.addEventListener("blur", () => {
    if (touch) { touch.blurred = true; return; }
    cleanBlur();
  });
  // address selection only fills untouched inputs, never manual entry in progress.
  fields.slice(1).forEach(field => field.addEventListener("input", () => { invalidate(); dismiss(); say(""); resetSession(); }));
  document.querySelectorAll('[data-step="property"] [data-next], [data-step="property"] [data-back]').forEach(button =>
    button.addEventListener("click", () => { invalidate(); dismiss(); say(""); resetSession(); }));
  form?.addEventListener("reset", () => { invalidate(); dismiss(); say(""); resetSession(); });
}



