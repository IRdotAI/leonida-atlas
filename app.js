/* Leonida Atlas — app logic (no build step, no dependencies besides Leaflet). */
(() => {
  "use strict";

  // ---------------------------------------------------------------- utilities
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const isMobile = () => window.matchMedia("(max-width: 820px)").matches;
  const MAP = window.MAP_INFO, MAP_W = MAP.width, MAP_H = MAP.height;
  const ll = ([x, y]) => L.latLng(-y, x);
  const xy = (latlng) => [Math.round(latlng.lng), Math.round(-latlng.lat)];

  let toastTimer;
  function toast(msg, ms = 2600) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  // ---------------------------------------------------------------- storage (fails soft)
  const STORE_KEY = "leonida-atlas:v1";
  const defaults = () => ({ found: {}, pins: {}, hidden: [], owned: [], custom: [], reveal: false });
  let state = defaults();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) state = Object.assign(defaults(), JSON.parse(raw));
  } catch (_) { /* private mode etc. */ }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {} };

  // ---------------------------------------------------------------- icons
  const ICON = {
    region: '<svg viewBox="0 0 24 24"><path d="M14 6l-1-2H5v17h2v-7h5l1 2h7V6z"/></svg>',
    district: '<svg viewBox="0 0 24 24"><path d="M15 11V5l-3-3-3 3v2H3v14h18V11h-6zm-8 8H5v-2h2v2zm0-4H5v-2h2v2zm0-4H5V9h2v2zm6 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V9h2v2zm0-4h-2V5h2v2zm6 12h-2v-2h2v2zm0-4h-2v-2h2v2z"/></svg>',
    poi: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    custom: '<svg viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>',
    card: '<svg viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 14-4-4 4-6 4 6-4 4z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24"><path d="M2 4.3 3.3 3 21 20.7 19.7 22l-3.1-3.1A11.6 11.6 0 0 1 12 19c-5 0-9.3-3.1-11-7a12.3 12.3 0 0 1 3.9-4.9L2 4.3zM12 5c5 0 9.3 3.1 11 7a12 12 0 0 1-3.2 4.4l-2.9-2.9A4.9 4.9 0 0 0 12 7c-.5 0-1 .1-1.5.2L8.2 4.9C9.4 5.3 10.7 5 12 5z"/></svg>',
    caret: '<svg class="caret" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6z"/></svg>',
    garage: '<svg viewBox="0 0 24 24"><path d="M12 3 2 9v12h4v-8h12v8h4V9L12 3zm-4 12v2h8v-2H8zm0 4v2h8v-2H8z"/></svg>',
  };
  const KIND = {
    regions:   { label: "Regions",                 color: "#ff4f8b", icon: ICON.region },
    counties:       { label: "Counties",                 color: "#a78bfa", icon: ICON.region },
    neighbourhoods: { label: "Vice City neighbourhoods", color: "#4da3ff", icon: ICON.district },
    places:         { label: "Towns & landmarks",        color: "#2de2c9", icon: ICON.poi },
    custom:    { label: "My pins",                 color: "#ffd166", icon: ICON.custom },
  };

  // ---------------------------------------------------------------- data indexes
  const P = window.PLACES;
  const placeById = new Map();
  const regionById = new Map(P.regions.map((r) => [r.id, r]));
  const PLACE_KINDS = ["regions", "counties", "neighbourhoods", "places"];
  for (const kind of PLACE_KINDS) for (const p of P[kind]) placeById.set(p.id, { ...p, kind });

  const SETS = [];
  for (const g of window.COLLECTIBLE_GROUPS) for (const s of g.sets) SETS.push({ ...s, group: g.name, groupId: g.id, spots: s.spots || {} });
  const setById = new Map(SETS.map((s) => [s.id, s]));
  const TOTAL_COLLECTIBLES = SETS.reduce((n, s) => n + s.count, 0);

  // Whitelist-validate any state (from localStorage or an imported file) before use.
  function sanitizeState(raw) {
    const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
    const isXY = (p) => Array.isArray(p) && p.length === 2 && p.every((v) => Number.isFinite(v) && v >= -500 && v <= 2500);
    const ID = /^[a-z0-9-]{1,80}$/;
    const clean = defaults();
    if (!isObj(raw)) return clean;
    if (isObj(raw.found)) for (const [k, v] of Object.entries(raw.found)) {
      if (!setById.has(k) || !Array.isArray(v)) continue;
      const max = setById.get(k).count;
      clean.found[k] = [...new Set(v.filter((n) => Number.isInteger(n) && n >= 1 && n <= max))].sort((a, b) => a - b);
    }
    if (isObj(raw.pins)) for (const [k, v] of Object.entries(raw.pins)) {
      const [setId, n] = k.split(":");
      if (setById.has(setId) && /^\d+$/.test(n || "") && +n >= 1 && +n <= setById.get(setId).count && isXY(v)) clean.pins[k] = v.map(Math.round);
    }
    if (Array.isArray(raw.hidden)) clean.hidden = [...new Set(raw.hidden.filter((k) => typeof k === "string" && ID.test(k)))];
    if (Array.isArray(raw.owned)) clean.owned = [...new Set(raw.owned.filter((k) => typeof k === "string" && ID.test(k)))];
    if (Array.isArray(raw.custom)) {
      const seen = new Set();
      for (const c of raw.custom) {
        if (!isObj(c) || typeof c.id !== "string" || !/^my-[a-z0-9]{1,20}$/.test(c.id) || seen.has(c.id) || typeof c.name !== "string" || !isXY(c.pos)) continue;
        seen.add(c.id);
        clean.custom.push({ id: c.id, name: c.name.slice(0, 60), pos: c.pos.map(Math.round) });
      }
    }
    clean.reveal = raw.reveal === true;
    return clean;
  }
  state = sanitizeState(state);

  const itemKey = (setId, n) => `${setId}:${n}`;
  const isFound = (setId, n) => (state.found[setId] || []).includes(n);
  const dataSpot = (setId, n) => setById.get(setId).spots[n] || null;
  const spotOf = (setId, n) => dataSpot(setId, n)?.pos || state.pins[itemKey(setId, n)] || null;
  const isUserPin = (setId, n) => !setById.get(setId).spots[n] && !!state.pins[itemKey(setId, n)];

  // ---------------------------------------------------------------- map
  const map = L.map("map", {
    crs: L.CRS.Simple, minZoom: -3, maxZoom: 2, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90,
    attributionControl: false, zoomControl: false, maxBoundsViscosity: 0.8,
  });
  const bounds = L.latLngBounds(ll([0, MAP_H]), ll([MAP_W, 0]));
  const [cx0, cy0, cx1, cy1] = MAP.crop || [0, 0, MAP_W, MAP_H];
  L.imageOverlay(MAP.image, L.latLngBounds(ll([cx0, cy1]), ll([cx1, cy0])), { className: "base-map" }).addTo(map);
  L.control.attribution({ position: "bottomleft", prefix: false }).addAttribution(esc(MAP.credit)).addTo(map);
  map.setMaxBounds(bounds.pad(0.15));
  map.fitBounds(bounds, { padding: [10, 10] });
  L.control.zoom({ position: "bottomright" }).addTo(map);

  const coordsEl = $("#coords");
  map.on("mousemove", (e) => { const [x, y] = xy(e.latlng); coordsEl.textContent = `x ${x} · y ${y}`; });

  const layers = {}; // key -> L.LayerGroup
  const markers = new Map(); // id -> marker
  const layerOf = (key) => (layers[key] ||= L.layerGroup());

  function labelMarker(p, cls) {
    return L.marker(ll(p.pos), {
      icon: L.divIcon({ className: cls, html: `<span>${esc(p.name)}</span>`, iconSize: [0, 0] }),
      keyboard: true, title: p.name, riseOnHover: true,
    });
  }
  function pinIcon(color, glyph, extra = "") {
    return L.divIcon({
      className: `pin ${extra}`, html: `<div class="shape" style="--c:${color}"></div><div class="glyph">${glyph}</div>`,
      iconSize: [34, 42], iconAnchor: [17, 40], popupAnchor: [0, -38],
    });
  }

  function placePopup(p) {
    const region = p.region ? regionById.get(p.region) : null;
    return `<div class="pop">
      <div class="meta"><span class="tag official">official map</span>
      <span class="tag approx">${esc(KIND[p.kind].label)}</span>${region ? `<span class="tag approx">${esc(region.name)}</span>` : ""}</div>
      <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
      <div class="actions"><button class="btn small" data-copy="${p.id}">Copy link</button></div></div>`;
  }

  const DOT = { regions: 18, counties: 14, neighbourhoods: 11, places: 11 };
  for (const kind of PLACE_KINDS) for (const p of P[kind]) {
    const size = DOT[kind];
    const m = L.marker(ll(p.pos), {
      icon: L.divIcon({ className: `dot dot-${kind}`, html: `<i style="--c:${KIND[kind].color}"></i>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] }),
      title: p.name, riseOnHover: true, keyboard: true,
    }).bindPopup(placePopup({ ...p, kind })).bindTooltip(esc(p.name), { direction: "top", offset: [0, -size / 2], className: "dot-tip" });
    m.addTo(layerOf(kind)); markers.set(p.id, m);
  }

  // collectible markers
  function collectiblePopup(setId, n) {
    const s = setById.get(setId), found = isFound(setId, n), user = isUserPin(setId, n), d = dataSpot(setId, n);
    const accTag = user ? '<span class="tag approx">your pin</span>' : d?.acc === "exact" ? '<span class="tag seen">exact spot</span>' : '<span class="tag seen">neighbourhood</span>';
    return `<div class="pop">
      <div class="meta"><span class="tag" style="background:color-mix(in srgb, ${s.color} 20%, transparent);color:${s.color}">${esc(s.name)}</span>${accTag}</div>
      <h3>#${n}${d?.name ? " · " + esc(d.name) : ""}</h3>
      ${d ? `<p class="where"><b>${esc(d.area)}</b> — ${esc(d.hint)}</p>` : ""}
      <p>${found ? "Marked as found." : "Not found yet."}${user ? " Drag the pin to adjust it." : ""}</p>
      ${d?.src ? `<p class="src">Source: ${esc(d.src)}</p>` : ""}
      <div class="actions">
        <button class="btn small ${found ? "" : "primary"}" data-toggle-found="${itemKey(setId, n)}">${found ? "Mark not found" : "Mark found"}</button>
        ${user ? `<button class="btn small" data-unpin="${itemKey(setId, n)}">Remove pin</button>` : ""}
      </div></div>`;
  }
  function addCollectibleMarker(setId, n) {
    const key = itemKey(setId, n), pos = spotOf(setId, n);
    const old = markers.get(key);
    if (old) { layerOf(setId).removeLayer(old); markers.delete(key); }
    if (!pos) return;
    const s = setById.get(setId), user = isUserPin(setId, n);
    const m = L.marker(ll(pos), {
      icon: pinIcon(s.color, n, isFound(setId, n) ? "found" : ""), title: `${s.name} #${n}`, draggable: user, riseOnHover: true,
    }).bindPopup(() => collectiblePopup(setId, n));
    if (user) m.on("dragend", () => { state.pins[key] = xy(m.getLatLng()); save(); toast("Pin moved"); });
    m.addTo(layerOf(setId)); markers.set(key, m);
  }
  for (const s of SETS) for (let n = 1; n <= s.count; n++) addCollectibleMarker(s.id, n);

  // custom pins
  function customPopup(c) {
    return `<div class="pop"><div class="meta"><span class="tag approx">my pin</span></div>
      <h3>${esc(c.name)}</h3><p>x ${c.pos[0]} · y ${c.pos[1]} — drag to move.</p>
      <div class="actions"><button class="btn small" data-rename="${esc(c.id)}">Rename</button>
      <button class="btn small" data-del-custom="${esc(c.id)}">Delete</button></div></div>`;
  }
  function addCustomMarker(c) {
    const old = markers.get(c.id);
    if (old) layerOf("custom").removeLayer(old);
    const m = L.marker(ll(c.pos), { icon: pinIcon(KIND.custom.color, ICON.custom), title: c.name, draggable: true, riseOnHover: true })
      .bindPopup(() => customPopup(c));
    m.on("dragend", () => { c.pos = xy(m.getLatLng()); save(); });
    m.addTo(layerOf("custom")); markers.set(c.id, m);
  }
  state.custom.forEach(addCustomMarker);

  // visibility
  const ALL_LAYER_KEYS = () => [...PLACE_KINDS, "custom", ...SETS.map((s) => s.id)];
  function applyVisibility() {
    for (const key of ALL_LAYER_KEYS()) {
      const on = !state.hidden.includes(key);
      const lg = layerOf(key);
      if (on && !map.hasLayer(lg)) lg.addTo(map);
      if (!on && map.hasLayer(lg)) map.removeLayer(lg);
    }
    $$("[data-eye]").forEach((b) => {
      const off = state.hidden.includes(b.dataset.eye);
      b.classList.toggle("off", off);
      b.innerHTML = off ? ICON.eyeOff : ICON.eye;
      b.setAttribute("aria-pressed", String(!off));
      b.setAttribute("aria-label", `${off ? "Show" : "Hide"} ${b.dataset.label} on map`);
    });
  }
  function setVisible(key, on) {
    state.hidden = state.hidden.filter((k) => k !== key);
    if (!on) state.hidden.push(key);
    save(); applyVisibility();
  }

  // declutter labels at low zoom
  const syncZoomClass = () => {
    const z = map.getZoom();
    $("#map").classList.toggle("z-far", z < -1.1);
  };
  map.on("zoomend", syncZoomClass);

  // fly-to
  let pendingMove = null;
  function focusMarker(id, zoom = 0.25) {
    const m = markers.get(id);
    if (!m) return false;
    const layerKey = id.includes(":") ? id.split(":")[0] : (placeById.get(id)?.kind || "custom");
    if (state.hidden.includes(layerKey)) setVisible(layerKey, true);
    const target = m.getLatLng();
    const z = Math.max(map.getZoom(), zoom);
    if (isMobile()) closeSheet();
    if (pendingMove) map.off("moveend", pendingMove);
    pendingMove = () => {
      pendingMove = null;
      m.openPopup();
      const el = m.getElement();
      if (el && el.classList.contains("pin")) { el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }
    };
    map.once("moveend", pendingMove);
    map.flyTo(target, z, { duration: 0.8 });
    if (placeById.has(id)) history.replaceState(null, "", "#/map/" + encodeURIComponent(id));
    $$(".row.active").forEach((r) => r.classList.remove("active"));
    $$(`[data-focus="${CSS.escape(id)}"]`).forEach((r) => r.classList.add("active"));
    return true;
  }

  // ---------------------------------------------------------------- sidebar
  const listEl = $("#layer-list");
  const openSets = new Set();

  function placeRow(p, kind) {
    const region = p.region ? regionById.get(p.region)?.name : kind === "neighbourhoods" ? "Vice City" : kind === "counties" ? "County" : "";
    return `<button class="row" data-focus="${p.id}" data-search="${esc(norm(p.name + " " + p.desc + " " + (region || "")))}" style="--c:${KIND[kind].color}">
      <span class="ico">${KIND[kind].icon}</span>
      <span class="txt"><span class="ttl">${esc(p.name)}</span><span class="sub">${esc(region || p.desc)}</span></span>
      </button>`;
  }
  function sectionHead(key, label, extra = "") {
    return `<div class="section-head"><h2>${esc(label)}</h2>${extra}
      <button class="eye" data-eye="${key}" data-label="${esc(label)}"></button></div>`;
  }
  function foundCount(setId) { return (state.found[setId] || []).length; }

  function setBlock(s) {
    const f = foundCount(s.id), pct = (f / s.count) * 100;
    return `<div class="set ${openSets.has(s.id) ? "open" : ""}" data-set="${s.id}" data-search="${esc(norm(s.name + " " + s.group))}" style="--c:${s.color}">
      <div class="set-row">
        <button class="row" data-expand="${s.id}" aria-expanded="${openSets.has(s.id)}">
          ${ICON.caret}<span class="swatch"></span>
          <span class="txt"><span class="ttl">${esc(s.name)}</span></span>
          <span class="count ${f === s.count ? "done" : ""}" data-count="${s.id}">${f}/${s.count}</span>
        </button>
        <button class="eye" data-eye="${s.id}" data-label="${esc(s.name)}"></button>
      </div>
      <div class="set-bar"><i data-bar="${s.id}" style="width:${pct}%"></i></div>
      <div class="items" data-items="${s.id}">${openSets.has(s.id) ? itemsHtml(s) : ""}</div>
    </div>`;
  }
  function itemHtml(s, n) {
    const found = isFound(s.id, n), spot = spotOf(s.id, n), user = isUserPin(s.id, n), key = itemKey(s.id, n), d = dataSpot(s.id, n);
    return `<div class="item ${found ? "found" : ""}" data-item="${key}">
        <input type="checkbox" ${found ? "checked" : ""} data-check="${key}" aria-label="${esc(s.name)} #${n} found" />
        <button class="lbl" data-go="${key}" title="${d ? esc(d.area + " — " + d.hint) : ""}">#${n}${d?.name ? " " + esc(d.name.replace(/ \(.*\)$/, "")) : ""}<small>${d ? esc(d.area) : spot ? "your pin" : "no spot yet"}</small></button>
        <button class="pin-btn ${spot ? "has" : ""}" data-pin="${key}" title="${spot ? "Show on map" : "Pin where you found it"}">${spot ? "Go" : "Pin"}</button>
      </div>`;
  }
  function itemsHtml(s) {
    let h = "";
    for (let n = 1; n <= s.count; n++) h += itemHtml(s, n);
    return h;
  }

  function renderSidebar() {
    let h = "";
    h += `<div class="section" data-section="regions">${sectionHead("regions", "Regions")}${P.regions.map((p) => placeRow(p, "regions")).join("")}</div>`;
    for (const kind of ["counties", "neighbourhoods", "places"])
      h += `<div class="section" data-section="${kind}">${sectionHead(kind, KIND[kind].label)}${P[kind].map((p) => placeRow(p, kind)).join("")}</div>`;
    for (const g of window.COLLECTIBLE_GROUPS) {
      const total = g.sets.reduce((n, s) => n + s.count, 0), f = g.sets.reduce((n, s) => n + foundCount(s.id), 0);
      h += `<div class="section" data-section="${g.id}"><div class="section-head"><h2>${esc(g.name)}</h2><span class="mini" data-group-count="${g.id}">${f}/${total}</span></div>
        ${g.sets.map(setBlock).join("")}</div>`;
    }
    h += `<div class="section" data-section="custom">${sectionHead("custom", "My pins")}<div data-custom-list>${customListHtml()}</div></div>`;
    h += `<p class="no-results" id="no-results" hidden>Nothing matches your search.</p>`;
    listEl.innerHTML = h;
    applyVisibility();
    applySearch();
  }
  function customListHtml() {
    if (!state.custom.length) return `<p class="no-results" style="padding:10px">Use <b>+ My pin</b> to drop your own markers.</p>`;
    return state.custom.map((c) => `<button class="row" data-focus="${esc(c.id)}" data-search="${esc(norm(c.name))}" style="--c:${KIND.custom.color}">
      <span class="ico">${ICON.custom}</span><span class="txt"><span class="ttl">${esc(c.name)}</span><span class="sub">x ${c.pos[0]} · y ${c.pos[1]}</span></span></button>`).join("");
  }

  function updateCounts(setId) {
    const s = setById.get(setId), f = foundCount(setId);
    const c = $(`[data-count="${setId}"]`); if (c) { c.textContent = `${f}/${s.count}`; c.classList.toggle("done", f === s.count); }
    const b = $(`[data-bar="${setId}"]`); if (b) b.style.width = `${(f / s.count) * 100}%`;
    const g = window.COLLECTIBLE_GROUPS.find((g) => g.id === s.groupId);
    const gc = $(`[data-group-count="${g.id}"]`);
    if (gc) gc.textContent = `${g.sets.reduce((n, x) => n + foundCount(x.id), 0)}/${g.sets.reduce((n, x) => n + x.count, 0)}`;
    updateProgress();
  }
  function updateProgress() {
    const f = SETS.reduce((n, s) => n + foundCount(s.id), 0);
    $("#progress-text").textContent = `${f} / ${TOTAL_COLLECTIBLES}`;
    $("#progress-bar").style.width = `${(f / TOTAL_COLLECTIBLES) * 100}%`;
  }
  function refreshItem(setId, n) {
    const s = setById.get(setId), key = itemKey(setId, n);
    const el = $(`[data-item="${CSS.escape(key)}"]`);
    if (el) {
      const focusAttr = ["data-check", "data-go", "data-pin"].find((k) => document.activeElement?.hasAttribute?.(k) && el.contains(document.activeElement));
      const tmp = document.createElement("div"); tmp.innerHTML = itemHtml(s, n);
      const fresh = tmp.firstElementChild; el.replaceWith(fresh);
      if (focusAttr) fresh.querySelector("[" + focusAttr + "]")?.focus();
    }
    addCollectibleMarker(setId, n);
    updateCounts(setId);
  }

  function toggleFound(setId, n, value) {
    const arr = new Set(state.found[setId] || []);
    const now = value ?? !arr.has(n);
    now ? arr.add(n) : arr.delete(n);
    state.found[setId] = [...arr].sort((a, b) => a - b);
    save();
    refreshItem(setId, n);
    return now;
  }

  // search
  const searchEl = $("#map-search");
  function applySearch() {
    const q = norm(searchEl.value.trim());
    let any = false;
    for (const sec of $$(".section", listEl)) {
      let secAny = false;
      for (const el of $$("[data-search]", sec)) {
        const hit = !q || el.dataset.search.includes(q);
        el.hidden = !hit; if (hit) secAny = true;
      }
      sec.hidden = !!q && !secAny;
      if (!sec.hidden) any = true;
    }
    $("#no-results").hidden = any;
    // dim map markers using the exact same match as their list rows
    for (const row of $$("[data-focus]", listEl)) markers.get(row.dataset.focus)?.setOpacity(!q || !row.hidden ? 1 : 0.25);
    for (const s of SETS) {
      const hit = !q || norm(s.name + " " + s.group).includes(q);
      for (let n = 1; n <= s.count; n++) markers.get(itemKey(s.id, n))?.setOpacity(hit ? 1 : 0.25);
    }
  }
  searchEl.addEventListener("input", applySearch);
  searchEl.addEventListener("focus", () => { if (isMobile()) openSheet(); });
  searchEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = $$("[data-focus]:not([hidden]), .set:not([hidden]) [data-expand]", listEl)[0]; first?.click(); }
  });

  // sidebar clicks
  listEl.addEventListener("click", (e) => {
    const t = e.target.closest("button, input");
    if (!t) return;
    if (t.dataset.eye) return setVisible(t.dataset.eye, state.hidden.includes(t.dataset.eye));
    if (t.dataset.focus) return focusMarker(t.dataset.focus, placeById.get(t.dataset.focus)?.kind === "regions" ? (placeById.get(t.dataset.focus).zoom ?? 0) : 0.25);
    if (t.dataset.expand) {
      const id = t.dataset.expand, box = $(`[data-set="${id}"]`);
      const open = !openSets.has(id);
      open ? openSets.add(id) : openSets.delete(id);
      box.classList.toggle("open", open);
      t.setAttribute("aria-expanded", String(open));
      $(`[data-items="${id}"]`).innerHTML = open ? itemsHtml(setById.get(id)) : "";
      return;
    }
    const key = t.dataset.check || t.dataset.go || t.dataset.pin;
    if (!key) return;
    const [setId, nStr] = key.split(":"), n = +nStr;
    if (t.dataset.check) {
      const now = toggleFound(setId, n, t.checked);
      toast(`${setById.get(setId).name} #${n} ${now ? "found ✓" : "unmarked"}`, 1400);
    } else if (spotOf(setId, n)) {
      focusMarker(key, 0.5);
    } else if (t.dataset.pin) {
      startPinning({ kind: "collectible", setId, n });
    } else {
      toast("No verified spot yet — tap “Pin” to mark where you found it.");
      $(`[data-pin="${CSS.escape(key)}"]`)?.focus();
    }
  });

  // popup action buttons (delegated on map container)
  $("#map").addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.copy) {
      const url = `${location.origin}${location.pathname}#/map/${t.dataset.copy}`;
      (navigator.clipboard?.writeText(url) || Promise.reject()).then(() => toast("Link copied"), () => toast(url, 5000));
    } else if (t.dataset.toggleFound) {
      const [setId, n] = t.dataset.toggleFound.split(":");
      toggleFound(setId, +n); map.closePopup();
    } else if (t.dataset.unpin) {
      delete state.pins[t.dataset.unpin]; save();
      const [setId, n] = t.dataset.unpin.split(":"); map.closePopup(); refreshItem(setId, +n); toast("Pin removed");
    } else if (t.dataset.delCustom) {
      const id = t.dataset.delCustom;
      state.custom = state.custom.filter((c) => c.id !== id); save();
      layerOf("custom").removeLayer(markers.get(id)); markers.delete(id); map.closePopup();
      $("[data-custom-list]").innerHTML = customListHtml(); toast("Pin deleted");
    } else if (t.dataset.rename) {
      const c = state.custom.find((c) => c.id === t.dataset.rename);
      const name = window.prompt("Name this pin", c.name);
      if (name && name.trim()) { c.name = name.trim().slice(0, 60); save(); addCustomMarker(c); $("[data-custom-list]").innerHTML = customListHtml(); }
      map.closePopup();
    }
  });

  // pin mode
  let pinTarget = null;
  function startPinning(target) {
    pinTarget = target;
    map.closePopup();
    $(".map-wrap").classList.add("pinning");
    $("#pin-banner-text").textContent = target.kind === "custom" ? "Tap the map to drop your pin" : `Tap where you found ${setById.get(target.setId).name} #${target.n}`;
    $("#pin-banner").hidden = false;
    if (isMobile()) closeSheet();
  }
  function stopPinning() { pinTarget = null; $(".map-wrap").classList.remove("pinning"); $("#pin-banner").hidden = true; }
  $("#pin-cancel").addEventListener("click", stopPinning);
  map.on("click", (e) => {
    if (!pinTarget) return;
    const pos = xy(e.latlng);
    if (pinTarget.kind === "collectible") {
      const { setId, n } = pinTarget;
      state.pins[itemKey(setId, n)] = pos;
      if (!isFound(setId, n)) { state.found[setId] = [...(state.found[setId] || []), n].sort((a, b) => a - b); }
      save(); refreshItem(setId, n);
      if (state.hidden.includes(setId)) setVisible(setId, true);
      toast(`Pinned ${setById.get(setId).name} #${n} and marked it found`);
    } else {
      const c = { id: "my-" + Date.now().toString(36), name: `My pin ${state.custom.length + 1}`, pos };
      state.custom.push(c); save(); addCustomMarker(c);
      if (state.hidden.includes("custom")) setVisible("custom", true);
      $("[data-custom-list]").innerHTML = customListHtml(); applySearch();
      toast("Pin added — tap it to rename or delete");
    }
    stopPinning();
  });

  $("#add-pin").addEventListener("click", () => startPinning({ kind: "custom" }));
  $("#show-all").addEventListener("click", () => { state.hidden = []; save(); applyVisibility(); });
  $("#hide-all").addEventListener("click", () => { state.hidden = ALL_LAYER_KEYS(); save(); applyVisibility(); });

  // region jump
  const jump = $("#region-jump");
  jump.innerHTML += P.regions.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("") + `<option value="__all">Whole map</option>`;
  jump.addEventListener("change", () => {
    if (jump.value === "__all") map.flyToBounds(bounds, { duration: 0.8 });
    else if (jump.value) focusMarker(jump.value, regionById.get(jump.value).zoom ?? 0);
    jump.value = "";
  });

  // export / import / reset
  $("#export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "leonida-atlas", version: 1, ...state }, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "leonida-atlas-progress.json" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("#import-btn").addEventListener("click", () => $("#import-file").click());
  $("#import-file").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "leonida-atlas") throw new Error();
      state = sanitizeState(data); save(); location.reload();
    } catch { toast("That file doesn't look like a Leonida Atlas export"); }
    e.target.value = "";
  });
  $("#reset-btn").addEventListener("click", () => {
    if (!window.confirm("Reset all collectible progress, pins and your garage? This can't be undone.")) return;
    state = defaults(); save(); location.reload();
  });

  // mobile sheet
  const sidebar = $("#sidebar");
  function openSheet() { sidebar.classList.add("open"); $("#fab-list").setAttribute("aria-expanded", "true"); $("#sheet-handle").setAttribute("aria-expanded", "true"); }
  function closeSheet() { sidebar.classList.remove("open"); $("#fab-list").setAttribute("aria-expanded", "false"); $("#sheet-handle").setAttribute("aria-expanded", "false"); searchEl.blur(); }
  const toggleSheet = () => (sidebar.classList.contains("open") ? closeSheet() : openSheet());
  $("#sheet-handle").addEventListener("click", toggleSheet);
  $("#fab-list").addEventListener("click", toggleSheet);
  // swipe on handle
  let touchY = null;
  $("#sheet-handle").addEventListener("touchstart", (e) => (touchY = e.touches[0].clientY), { passive: true });
  $("#sheet-handle").addEventListener("touchend", (e) => {
    if (touchY == null) return;
    const dy = e.changedTouches[0].clientY - touchY; touchY = null;
    if (dy < -30) openSheet(); else if (dy > 30) closeSheet();
  });

  // ---------------------------------------------------------------- vehicles
  const V = window.VEHICLES;
  const GROUP_COLOR = {
    "Sports & Super": "#ff4f8b", Muscle: "#ff7a45", Everyday: "#4da3ff", "Off-Road": "#a3e635", Bikes: "#facc15",
    Commercial: "#94a3b8", Emergency: "#ef4444", Aircraft: "#38bdf8", Boats: "#2de2c9", Military: "#84cc16", Standout: "#ff9f45",
  };
  const SIL = {
    car: '<svg viewBox="0 0 96 56"><path d="M8 38c0-5 3-8 8-9l12-9c3-2 6-3 10-3h18c4 0 7 1 10 4l8 8 10 2c4 1 6 4 6 8v5H8z"/><circle cx="26" cy="43" r="7" fill="#0b0f1d"/><circle cx="26" cy="43" r="4"/><circle cx="72" cy="43" r="7" fill="#0b0f1d"/><circle cx="72" cy="43" r="4"/></svg>',
    sport: '<svg viewBox="0 0 96 56"><path d="M4 40c0-4 2-6 6-7l18-7c6-3 12-5 20-5h10c6 0 10 2 15 5l12 4c4 1 7 4 7 8v4H4z"/><circle cx="24" cy="43" r="7" fill="#0b0f1d"/><circle cx="24" cy="43" r="4"/><circle cx="74" cy="43" r="7" fill="#0b0f1d"/><circle cx="74" cy="43" r="4"/></svg>',
    suv: '<svg viewBox="0 0 96 56"><path d="M8 40V26c0-3 2-5 5-6l6-7c2-2 4-3 7-3h32c3 0 6 1 8 4l6 8 9 2c3 1 5 3 5 6v10H8z"/><circle cx="26" cy="43" r="8" fill="#0b0f1d"/><circle cx="26" cy="43" r="4.5"/><circle cx="72" cy="43" r="8" fill="#0b0f1d"/><circle cx="72" cy="43" r="4.5"/></svg>',
    pickup: '<svg viewBox="0 0 96 56"><path d="M6 40V28c0-2 1-3 3-3h40V14c0-2 2-4 4-4h16c3 0 5 1 7 4l6 10c3 0 7 2 7 6v10H6z"/><circle cx="24" cy="43" r="8" fill="#0b0f1d"/><circle cx="24" cy="43" r="4.5"/><circle cx="72" cy="43" r="8" fill="#0b0f1d"/><circle cx="72" cy="43" r="4.5"/></svg>',
    van: '<svg viewBox="0 0 96 56"><path d="M8 40V14c0-3 2-5 5-5h52c3 0 5 1 7 3l12 14c2 2 4 5 4 8v6H8z"/><circle cx="26" cy="43" r="7" fill="#0b0f1d"/><circle cx="26" cy="43" r="4"/><circle cx="72" cy="43" r="7" fill="#0b0f1d"/><circle cx="72" cy="43" r="4"/></svg>',
    truck: '<svg viewBox="0 0 96 56"><path d="M4 40V8h56v32H4zm58 0V18h16l10 12v10H62z"/><circle cx="20" cy="44" r="7" fill="#0b0f1d"/><circle cx="20" cy="44" r="4"/><circle cx="44" cy="44" r="7" fill="#0b0f1d"/><circle cx="44" cy="44" r="4"/><circle cx="76" cy="44" r="7" fill="#0b0f1d"/><circle cx="76" cy="44" r="4"/></svg>',
    moto: '<svg viewBox="0 0 96 56"><circle cx="20" cy="40" r="11" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="40" r="11" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 40l14-16h22l8-8h8l-4 6 10 18-4 2-8-14-12 12H34z"/></svg>',
    bicycle: '<svg viewBox="0 0 96 56"><circle cx="22" cy="38" r="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="38" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 38l14-20h26l12 20M36 18l12 20 14-20M58 12h10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plane: '<svg viewBox="0 0 96 56"><path d="M6 30c0-2 2-4 5-4h28L56 6h8L54 26h22l8-10h6l-4 14 4 14h-6l-8-10H54l10 20h-8L39 34H11c-3 0-5-2-5-4z"/></svg>',
    heli: '<svg viewBox="0 0 96 56"><path d="M10 8h64v4H44v6h6c12 0 20 8 20 16v4H40c-8 0-14-6-14-14h-6l-6 8H8l4-12-4-12h6l6 8h6c0-2 2-4 6-4V12H10z"/><path d="M36 42h34v4H36z"/></svg>',
    boat: '<svg viewBox="0 0 96 56"><path d="M4 34h88l-10 14H16L4 34zm22-4 10-16h20l10 16H26z"/></svg>',
    jet: '<svg viewBox="0 0 96 56"><path d="M2 28l14-4h20L60 6h8L56 24h24l10-10h4l-4 14 4 14h-4L80 32H56l12 18h-8L36 32H16z"/></svg>',
  };
  function silFor(cls) {
    const c = cls.toLowerCase();
    if (/super|sports/.test(c)) return SIL.sport;
    if (/muscle|sedan|coupe/.test(c)) return SIL.car;
    if (/suv|off-road/.test(c)) return SIL.suv;
    if (/pickup/.test(c)) return SIL.pickup;
    if (/van|ambulance|police/.test(c)) return SIL.van;
    if (/motorcycle/.test(c)) return SIL.moto;
    if (/bicycle/.test(c)) return SIL.bicycle;
    if (/helicopter/.test(c)) return SIL.heli;
    if (/plane/.test(c)) return SIL.plane;
    if (/jet$/.test(c)) return SIL.jet;
    if (/boat|yacht|jet ski|kayak|airboat/.test(c)) return SIL.boat;
    return SIL.truck;
  }

  const vf = { group: "All", q: "", brand: "", sort: "name", garage: false };
  const revealed = new Set();
  const brands = [...new Set(V.map((v) => v.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  $("#veh-brand").innerHTML += brands.map((b) => `<option>${esc(b)}</option>`).join("");

  function renderChips() {
    const counts = { All: V.length };
    for (const v of V) counts[v.group] = (counts[v.group] || 0) + 1;
    $("#veh-chips").innerHTML = ["All", ...window.VEHICLE_GROUPS].map((g) =>
      `<button class="chip ${g === "Standout" ? "star" : ""}" aria-pressed="${vf.group === g}" data-group="${esc(g)}">${g === "Standout" ? "★ " : ""}${esc(g)} <b>${counts[g]}</b></button>`).join("");
  }
  const sortName = (n) => n.replace(/^Ultimate Edition\s+/, "").replace(/^'\d\d\s+/, "");
  function vehicleCard(v) {
    const owned = state.owned.includes(v.id);
    const veiled = v.standout && !state.reveal && !revealed.has(v.id);
    const yr = (v.name.match(/^'(\d\d)\s/) || [])[1];
    const name = yr ? v.name.slice(4) : v.name;
    const hue = [...(v.brand || v.cls)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
    return `<article class="vcard ${v.standout ? "standout" : ""} ${veiled ? "veiled" : ""}" style="--c:${GROUP_COLOR[v.group]};--art:hsl(${hue} 85% 68%)">
      <div class="art">${silFor(v.cls)}${yr ? `<span class="yr">'${yr}</span>` : ""}</div>
      <button class="garage-btn" data-own="${v.id}" aria-pressed="${owned}" aria-label="${veiled ? "Standout vehicle" : esc(v.name)}: ${owned ? "remove from" : "add to"} my garage" title="${owned ? "In your garage" : "Add to my garage"}">${ICON.garage}</button>
      <div class="meta">
        <div class="name">${veiled ? "Hidden standout" : esc(name)}</div>
        <div class="brand">${veiled ? "Standout" : esc(v.brand || "Generic")}</div>
        <span class="cls">${esc(v.cls)}</span>
      </div>
      ${veiled ? `<button class="reveal-btn" data-reveal="${v.id}" aria-label="Reveal this standout vehicle"><span>Tap to reveal</span></button>` : ""}
    </article>`;
  }
  function renderVehicles() {
    const q = norm(vf.q.trim());
    let list = V.filter((v) =>
      (vf.group === "All" || v.group === vf.group) &&
      (!vf.brand || v.brand === vf.brand) &&
      (!vf.garage || state.owned.includes(v.id)) &&
      (!q || norm(`${v.name} ${v.brand} ${v.cls} ${v.group}`).includes(q) && (!v.standout || state.reveal || revealed.has(v.id) || norm(`${v.cls} ${v.group}`).includes(q))));
    const key = { name: (v) => sortName(v.name), brand: (v) => (v.brand || "~") + sortName(v.name), cls: (v) => v.cls + sortName(v.name) }[vf.sort];
    list.sort((a, b) => key(a).localeCompare(key(b)));

    const order = ["Standout", ...window.VEHICLE_GROUPS.filter((g) => g !== "Standout")];
    let html = "";
    for (const g of order) {
      const items = list.filter((v) => v.group === g);
      if (!items.length) continue;
      if (g === "Standout" && vf.group === "All" && !state.reveal && !q) {
        html += `<div class="standout-banner"><div><strong>★ ${items.length} standout vehicles</strong>
          <span>Special-livery variants, hidden so you can discover them in-game.</span></div>
          <div class="sb-actions"><button class="btn small" data-group-jump="Standout">Peek one by one</button>
          <button class="btn small primary" data-reveal-all>Reveal all</button></div></div>`;
        continue;
      }
      html += `<div class="veh-group-title"><h2>${g === "Standout" ? "★ " : ""}${esc(g)}</h2><span>${items.length}</span></div>
        <div class="veh-grid-inner">${items.map(vehicleCard).join("")}</div>`;
    }
    const hiddenStandouts = q && !state.reveal ? V.filter((v) => v.standout && !revealed.has(v.id) && !list.includes(v) && norm(`${v.name} ${v.brand}`).includes(q) && (vf.group === "All" || vf.group === "Standout")).length : 0;
    if (hiddenStandouts) html += `<div class="standout-banner"><div><strong>★ ${hiddenStandouts} hidden standout${hiddenStandouts > 1 ? "s" : ""} also match${hiddenStandouts > 1 ? "" : "es"}</strong>
      <span>Reveal standouts to see ${hiddenStandouts > 1 ? "them" : "it"}.</span></div><div class="sb-actions"><button class="btn small primary" data-reveal-all>Reveal all</button></div></div>`;
    $("#veh-grid").innerHTML = html;
    $("#veh-empty").hidden = list.length > 0 || hiddenStandouts > 0;
    const folded = vf.group === "All" && !state.reveal && !q ? list.filter((v) => v.standout).length : 0;
    $("#veh-summary").textContent = `Showing ${list.length - folded} of ${V.length} vehicles${folded ? ` (+${folded} hidden standouts)` : ""} · ${state.owned.length} in your garage`;
  }
  $("#veh-chips").addEventListener("click", (e) => {
    const c = e.target.closest("[data-group]"); if (!c) return;
    vf.group = c.dataset.group; renderChips(); renderVehicles();
    history.replaceState(null, "", vf.group === "All" ? "#/vehicles" : `#/vehicles/${encodeURIComponent(vf.group)}`);
  });
  $("#veh-search").addEventListener("input", (e) => { vf.q = e.target.value; renderVehicles(); });
  $("#veh-brand").addEventListener("change", (e) => { vf.brand = e.target.value; renderVehicles(); });
  $("#veh-sort").addEventListener("change", (e) => { vf.sort = e.target.value; renderVehicles(); });
  $("#veh-garage").addEventListener("click", (e) => { vf.garage = !vf.garage; e.currentTarget.setAttribute("aria-pressed", vf.garage); renderVehicles(); });
  const revealBtn = $("#veh-reveal");
  revealBtn.setAttribute("aria-pressed", state.reveal);
  revealBtn.addEventListener("click", () => { state.reveal = !state.reveal; save(); revealBtn.setAttribute("aria-pressed", state.reveal); renderVehicles(); });
  $("#veh-grid").addEventListener("click", (e) => {
    if (e.target.closest("[data-reveal-all]")) return revealBtn.click();
    const gj = e.target.closest("[data-group-jump]");
    if (gj) { location.hash = `#/vehicles/${encodeURIComponent(gj.dataset.groupJump)}`; return; }
    const r = e.target.closest("[data-reveal]");
    if (r) { revealed.add(r.dataset.reveal); renderVehicles(); return; }
    const o = e.target.closest("[data-own]");
    if (o) {
      const id = o.dataset.own, has = state.owned.includes(id);
      state.owned = has ? state.owned.filter((x) => x !== id) : [...state.owned, id]; save();
      if (vf.garage) renderVehicles();
      else { o.setAttribute("aria-pressed", String(!has)); $("#veh-summary").textContent = $("#veh-summary").textContent.replace(/\d+ in your garage/, `${state.owned.length} in your garage`); }
      toast(has ? "Removed from your garage" : "Added to your garage", 1200);
    }
  });

  // ---------------------------------------------------------------- routing
  let current = null;
  function route() {
    const [, view = "map", arg] = (location.hash || "#/map").split("/");
    const v = view === "vehicles" ? "vehicles" : "map";
    if (v !== current) {
      current = v;
      $("#view-map").hidden = v !== "map";
      $("#view-vehicles").hidden = v !== "vehicles";
      $$(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); on ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"); });
      if (v === "map") setTimeout(() => map.invalidateSize(), 0);
      document.title = v === "map" ? "Leonida Atlas — Spoiler-free GTA VI Map & Vehicles" : "Vehicles · Leonida Atlas";
    }
    if (v === "map" && arg) { const id = decodeURIComponent(arg); setTimeout(() => focusMarker(id, placeById.get(id)?.kind === "regions" ? (placeById.get(id).zoom ?? 0) : 0.25), 150); }
    if (v === "vehicles") {
      const g = arg ? decodeURIComponent(arg) : "All";
      if (g === "All" || window.VEHICLE_GROUPS.includes(g)) { vf.group = g; renderChips(); renderVehicles(); }
    }
  }
  window.addEventListener("hashchange", route);

  // ---------------------------------------------------------------- global keys & about
  const about = $("#about");
  $("#about-btn").addEventListener("click", () => about.showModal());
  about.addEventListener("click", (e) => { if (e.target === about) about.close(); });
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
    if (e.key === "Escape") { if (pinTarget) stopPinning(); else if (isMobile()) closeSheet(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); (current === "vehicles" ? $("#veh-search") : searchEl).focus(); }
    else if (e.key.toLowerCase() === "m") location.hash = "#/map";
    else if (e.key.toLowerCase() === "v") location.hash = "#/vehicles";
  });

  if (window.matchMedia("(hover: none), (pointer: coarse)").matches || navigator.maxTouchPoints > 0) $$("input[type=search]").forEach((i) => (i.placeholder = i.placeholder.replace(/\s*\( \/ \)$/, "")));

  if (/[?&]from404\b/.test(location.search)) history.replaceState(null, "", location.pathname + location.hash);

  // ---------------------------------------------------------------- boot
  renderSidebar();
  updateProgress();
  renderChips();
  renderVehicles();
  syncZoomClass();
  route();
})();
