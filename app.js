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
  // v2: AHOL Street Art (photo-only, neighbourhood-level pins) is hidden by default — also for returning visitors
  // whose saved state predates that default; they can switch it back on and it then stays on.
  const STATE_V = 2;
  const defaults = () => ({ v: STATE_V, found: {}, pins: {}, hidden: ["ahol-street-art"], owned: [], custom: [], reveal: false, hideFound: false, collapsed: ["regions", "counties", "neighbourhoods", "places"], updatedAt: 0, syncedUid: "" });
  let state = defaults();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) state = JSON.parse(raw); // sanitizeState() below fills in defaults and migrates old saves
  } catch (_) { /* private mode etc. */ }
  // Every change is written to this browser straight away, so progress survives closing the tab — signed in or not.
  // When signed in, the same state is also pushed to the cloud a moment later (see "accounts" near the end).
  let cloudPush = () => {};
  const save = () => { state.updatedAt = Date.now(); try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {} cloudPush(); };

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
    list: '<svg viewBox="0 0 24 24"><path d="M4 6h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9.5 16.2L5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/></svg>',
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

  // "Near <place>" for the player's own pins, instead of raw grid coordinates.
  const NEAR_KINDS = ["neighbourhoods", "places", "regions"];
  const nearestPlace = (pos) => { let best = null, bd = Infinity;
    for (const k of NEAR_KINDS) for (const p of P[k]) { const d = Math.hypot(p.pos[0] - pos[0], p.pos[1] - pos[1]); if (d < bd) { bd = d; best = p; } }
    return best ? best.name : "Leonida"; };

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
    const v = Number.isInteger(raw.v) ? raw.v : 1;
    if (v < 2 && !clean.hidden.includes("ahol-street-art")) clean.hidden.push("ahol-street-art");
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
    clean.hideFound = raw.hideFound === true;
    if (Number.isFinite(raw.updatedAt) && raw.updatedAt > 0) clean.updatedAt = Math.min(raw.updatedAt, Date.now() + 864e5);
    if (typeof raw.syncedUid === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(raw.syncedUid)) clean.syncedUid = raw.syncedUid;
    if (Array.isArray(raw.collapsed)) clean.collapsed = [...new Set(raw.collapsed.filter((k) => typeof k === "string" && ID.test(k)))];
    return clean;
  }
  state = sanitizeState(state);

  const itemKey = (setId, n) => `${setId}:${n}`;
  const isFound = (setId, n) => (state.found[setId] || []).includes(n);
  const dataSpot = (setId, n) => setById.get(setId).spots[n] || null;
  const spotOf = (setId, n) => dataSpot(setId, n)?.pos || state.pins[itemKey(setId, n)] || null;
  const isUserPin = (setId, n) => !setById.get(setId).spots[n] && !!state.pins[itemKey(setId, n)];

  // ---------------------------------------------------------------- map
  // Every position in data/ is on one 1460 × 2000 grid (originally measured on Rockstar's printed map). The custom CRS turns grid units into in-game metres with the coastline fit in
  // MAP.world2grid, so GTADB's in-game tiles (in metres) line up — and exact spots land on their real spot.
  const [[ga, gb, gc], [gd, ge, gf]] = MAP.world2grid, gdet = ga * ge - gb * gd;
  const GridProjection = {
    project: (latlng) => { const X = latlng.lng - gc, Y = -latlng.lat - gf; return L.point((ge * X - gb * Y) / gdet, (ga * Y - gd * X) / gdet); },
    unproject: (pt) => L.latLng(-(gd * pt.x + ge * pt.y + gf), ga * pt.x + gb * pt.y + gc),
    bounds: L.bounds([-16384, -16384], [16384, 16384]),
  };
  // At tile level z one map pixel is 32 / 2^z metres; the tile grid starts at (-16384, +16384) m.
  const CRS = L.extend({}, L.CRS.Simple, { projection: GridProjection, transformation: new L.Transformation(1 / 32, 512, -1 / 32, 512) });
  // Zoom numbers were tuned on the old image-only map; ZO shifts them to the same on-screen scale on this CRS.
  const ZO = 1.5;
  const MAX_Z = 7; // tiles go to 2 px/m (z6), one step of overzoom on top
  const map = L.map("map", {
    crs: CRS, minZoom: -2 + ZO, maxZoom: MAX_Z, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90,
    attributionControl: false, zoomControl: false, maxBoundsViscosity: 0.8,
  });
  const bounds = L.latLngBounds(ll([0, MAP_H]), ll([MAP_W, 0]));
  // Keep markers hidden behind a loading state until the base map has actually drawn,
  // so the first paint is never a half-drawn strip with pins floating in the sea.
  const mapWrap = $(".map-wrap");
  mapWrap.classList.add("loading");
  const mapReady = () => mapWrap.classList.remove("loading");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  setTimeout(mapReady, 6000); // last-resort fallback on very slow connections

  // In-game map: GTADB tiles (CC BY 4.0), self-hosted. TILE_INDEX says which tiles exist, so open sea
  // outside the captured area is just the background colour instead of a burst of 404s.
  const TI = window.TILE_INDEX || {};
  const TI_BITS = Object.fromEntries(Object.entries(TI).map(([z, t]) => [z, Uint8Array.from(atob(t.bits), (c) => c.charCodeAt(0))]));
  const hasTile = ({ x, y, z }) => {
    const t = TI[z]; if (!t) return false;
    const i = (y - t.y0) * t.w + (x - t.x0);
    return x >= t.x0 && y >= t.y0 && x < t.x0 + t.w && y < t.y0 + t.h && !!(TI_BITS[z][i >> 3] & (1 << (i & 7)));
  };
  const IngameTiles = L.TileLayer.extend({
    createTile(coords, done) {
      if (hasTile(coords)) return L.TileLayer.prototype.createTile.call(this, coords, done);
      const el = document.createElement("div"); setTimeout(() => done(null, el), 0); return el;
    },
  });
  const tileZooms = Object.keys(TI).map(Number);
  const ingameLayer = new IngameTiles(MAP.tiles, {
    minNativeZoom: Math.min(...tileZooms), maxNativeZoom: Math.max(...tileZooms), minZoom: -3 + ZO, maxZoom: MAX_Z, // minZoom: keep drawing (scaled-down level-0 tiles) when zoomed right out
    tileSize: 256, noWrap: true, keepBuffer: 3, className: "base-map ingame", attribution: MAP.tilesCredit,
  });
  ingameLayer.on("load", mapReady);

  const attribution = L.control.attribution({ position: "bottomleft", prefix: false }).addTo(map);
  ingameLayer.addTo(map);
  $("#map").classList.add("base-ingame");
  map.setMaxBounds(bounds.pad(0.15));
  map.fitBounds(bounds, { padding: [10, 10] });
  L.control.zoom({ position: "bottomright" }).addTo(map);

  const layers = {}; // key -> L.LayerGroup
  const markers = new Map(); // id -> marker
  // marker key -> { at, off } from the last area-grid layout (kept when a marker is rebuilt). Grid badges sit *on*
  // the place's own point and are shifted by a fixed pixel offset, so they stay glued to the name while zooming.
  const gridPos = new Map();
  const layerOf = (key) => (layers[key] ||= L.layerGroup());

  function labelMarker(p, cls) {
    return L.marker(ll(p.pos), {
      icon: L.divIcon({ className: cls, html: `<span>${esc(p.name)}</span>`, iconSize: [0, 0] }),
      keyboard: true, title: p.name, riseOnHover: true,
    });
  }
  // Map symbols, drawn for this site (24×24, white on the pin's colour). One per kind of thing a pin marks.
  const svgG = (inner) => `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const GLYPH = {
    flamingo: svgG('<ellipse cx="8.5" cy="11.5" rx="6" ry="3.6" transform="rotate(-14 8.5 11.5)"/><path d="M13.6 9.6c2.6-1.1 3.1-3.6 1.8-5.5" fill="none" stroke-width="2.3"/><circle cx="16.4" cy="4" r="2.1"/><path d="M18.2 3.3l3.3 1.9-3 1.1z"/><path d="M9 14.6V22M9 18.4l3.2-2.2" fill="none" stroke-width="1.7"/>'),
    manatee: svgG('<path d="M2.5 13c0-3.4 3.3-5.6 7.8-5.6 4.4 0 6.8 1.8 8.7 3.8l2.6-2.3v7.6l-2.6-2.1c-2 2.2-5 3.8-8.9 3.8-4.4 0-7.6-1.9-7.6-5.2z"/><path d="M8 16.5l-1.5 3.2" fill="none" stroke-width="2"/>'),
    ball: svgG('<circle cx="12" cy="12" r="8.6" fill="none" stroke-width="2.2"/><path d="M12 7.4l4.1 3-1.6 4.8h-5L7.9 10.4z"/>'),
    card: svgG('<rect x="5" y="2.8" width="14" height="18.4" rx="2.2" fill="none" stroke-width="2.2"/><path d="M12 7.6l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z"/>'),
    trophy: svgG('<path d="M7 3h10v4.5a5 5 0 0 1-10 0z"/><path d="M7 5H4.2v1.2A3.3 3.3 0 0 0 7.5 9.5M17 5h2.8v1.2a3.3 3.3 0 0 1-3.3 3.3M12 12.5v4" fill="none" stroke-width="1.9"/><path d="M7.5 21.5h9l-1.2-4.2H8.7z"/>'),
    sparkle: svgG('<path d="M12 2l2.5 6.6L21 11l-6.5 2.4L12 20l-2.5-6.6L3 11l6.5-2.4z"/><circle cx="19.5" cy="19" r="1.6"/>'),
    heart: svgG('<path d="M12 20.8s-8.2-5.2-8.2-11.1A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.2 2.9c0 5.9-8.2 11.1-8.2 11.1z"/>'),
    comic: svgG('<path d="M4 3.5h16a1.3 1.3 0 0 1 1.3 1.3v10.4A1.3 1.3 0 0 1 20 16.5h-8.6L6 20.8v-4.3H4a1.3 1.3 0 0 1-1.3-1.3V4.8A1.3 1.3 0 0 1 4 3.5z"/>'),
    rat: svgG('<circle cx="6.6" cy="7" r="3.6"/><circle cx="17.4" cy="7" r="3.6"/><path d="M12 6.4c4.2 0 6.6 3.1 6.6 6.4 0 3.3-3.5 6.3-6.6 8.8-3.1-2.5-6.6-5.5-6.6-8.8 0-3.3 2.4-6.4 6.6-6.4z"/><circle cx="9.6" cy="12" r="1.15" fill="rgba(0,0,0,.5)"/><circle cx="14.4" cy="12" r="1.15" fill="rgba(0,0,0,.5)"/><circle cx="12" cy="18.6" r="1.2" fill="rgba(0,0,0,.5)"/>'),
    shield: svgG('<path d="M12 2.2l8 3v6.2c0 5-3.4 8.8-8 10.4-4.6-1.6-8-5.4-8-10.4V5.2z"/>'),
    camera: svgG('<path fill-rule="evenodd" d="M4 7h3l1.9-2.5h6.2L17 7h3a1.3 1.3 0 0 1 1.3 1.3v10A1.3 1.3 0 0 1 20 19.6H4a1.3 1.3 0 0 1-1.3-1.3v-10A1.3 1.3 0 0 1 4 7zm8 2.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/>'),
    eye: svgG('<path fill-rule="evenodd" d="M12 5C6.6 5 2.8 9.2 2 12c.8 2.8 4.6 7 10 7s9.2-4.2 10-7c-.8-2.8-4.6-7-10-7zm0 3.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2z"/>'),
    statue: svgG('<circle cx="12" cy="5.8" r="3.3"/><path d="M6.4 16.2c0-3.4 2.5-5.7 5.6-5.7s5.6 2.3 5.6 5.7z"/><rect x="4.8" y="17.6" width="14.4" height="4" rx="1"/>'),
    billboard: svgG('<rect x="2.8" y="3.5" width="18.4" height="10.6" rx="1.3"/><path d="M8 14v7.5M16 14v7.5" fill="none" stroke-width="2.2"/>'),
    spray: svgG('<rect x="6.8" y="9" width="10" height="13" rx="2"/><rect x="9.3" y="5.4" width="5" height="3.6" rx=".8"/><path d="M15.4 3.8h1.8M19 2.6v.01M20 5.6v.01M18.4 7.2v.01" fill="none" stroke-width="1.9"/>'),
    frame: svgG('<path fill-rule="evenodd" d="M4.3 3.5h15.4a1.8 1.8 0 0 1 1.8 1.8v13.4a1.8 1.8 0 0 1-1.8 1.8H4.3a1.8 1.8 0 0 1-1.8-1.8V5.3a1.8 1.8 0 0 1 1.8-1.8zM5 17.5h14l-4-5.4-2.9 3.6-2.2-2.5z"/>'),
    chest: svgG('<path d="M3 10.5C3 7.5 5 5.5 8 5.5h8c3 0 5 2 5 5V12H3z"/><path fill-rule="evenodd" d="M3 13.3h18v6.5a1.3 1.3 0 0 1-1.3 1.3H4.3A1.3 1.3 0 0 1 3 19.8zm7.4 0v3.6h3.2v-3.6z"/>'),
    anchor: svgG('<circle cx="12" cy="4.8" r="2.2" fill="none" stroke-width="2.1"/><path d="M12 7v14M8 10.8h8M4.6 13.6a7.4 7 0 0 0 14.8 0" fill="none" stroke-width="2.1"/>'),
    pistol: svgG('<path d="M2.5 5.5h18v4.6h-6.8l-1.1 2.3h-2.2l-1.4 7.8a1 1 0 0 1-1 .8H4.7a1 1 0 0 1-1-1.2L5.6 10H2.5z"/><path d="M11.4 12.4c0 1.6-1 2.6-2.4 2.6" fill="none" stroke-width="1.6"/>'),
    car: svgG('<path fill-rule="evenodd" d="M5.2 10.6l1.5-4a2 2 0 0 1 1.9-1.3h6.8a2 2 0 0 1 1.9 1.3l1.5 4A2.2 2.2 0 0 1 21 12.8v4.3h-2.1a2.4 2.4 0 0 0-4.8 0H9.9a2.4 2.4 0 0 0-4.8 0H3v-4.3a2.2 2.2 0 0 1 2.2-2.2zm2.3 0h9l-1-2.9a.7.7 0 0 0-.6-.4H9.1a.7.7 0 0 0-.6.4z"/><circle cx="7.5" cy="17.4" r="1.9"/><circle cx="16.5" cy="17.4" r="1.9"/>'),
    compass: svgG('<circle cx="12" cy="12" r="8.6" fill="none" stroke-width="2.2"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z"/>'),
  };
  // which symbol each collectible set uses (sports-team cards share the card symbol)
  const SET_GLYPH = {
    "vc-flamingos": "flamingo", "vc-manatees": "manatee", "vc-cdf": "ball", "backyard-wrestling": "trophy",
    "delights-dancers": "sparkle", "nine1nine": "sparkle", "jack-of-hearts": "heart", "ed-comics": "comic",
    "legends-ratface": "rat", "right-wing": "shield",
    "waink-landmarks": "camera", "waink-curiosities": "eye", "waink-sculptures": "statue", "peewees-billboards": "billboard",
    "no-flusher-tags": "spray", "kentons-treasures": "chest", "underwater": "anchor", "ahol-street-art": "frame", "unique-weapons": "pistol",
  };
  const GROUP_GLYPH = { cards: "card", waink: "camera", exploration: "compass", weapons: "pistol" };
  const setGlyph = (setId) => GLYPH[SET_GLYPH[setId] || "card"];

  // Pins are 26×32 with the tip at the bottom; popups open well above the head so the pin (and the spot it marks) stay visible.
  function pinIcon(color, glyph, extra = "") {
    return L.divIcon({
      className: `pin ${extra}`, html: `<div class="shape" style="--c:${color}"></div><div class="glyph">${glyph}</div>`,
      iconSize: [26, 32], iconAnchor: [13, 31], popupAnchor: [0, -36], tooltipAnchor: [0, -30],
    });
  }
  // Small teardrop pins. Area-level ones hang in a grid *below* their place name (anchor at the top edge), so
  // they never reach up over the letters; the number inside only shows once zoomed in.
  // Each pin carries a white symbol for what it marks; the item number rides on a small tag once zoomed in.
  const miniPin = (color, n, glyph) => `<i style="--c:${color}"></i>${glyph ? `<u>${glyph}</u>` : ""}${glyph && n === "★" ? "" : `<b style="--c:${color}">${n}</b>`}`;
  function badgeIcon(color, n, extra = "", [dx, dy] = [0, 0], glyph = "") {
    return L.divIcon({ className: `pin badge ${glyph ? "has-glyph" : ""} ${extra}`, html: miniPin(color, n, glyph), iconSize: [22, 27], iconAnchor: [11 - dx, -dy], popupAnchor: [dx, dy - 2] });
  }
  // Exact / on-feature spots: the pin's tip sits on the spot itself.
  function spotIcon(color, n, extra = "", _off, glyph = "") {
    return L.divIcon({ className: `pin badge spot ${glyph ? "has-glyph" : ""} ${extra}`, html: miniPin(color, n, glyph), iconSize: [22, 27], iconAnchor: [11, 26], popupAnchor: [0, -27] });
  }
  const POPUP_OPTS = { autoPanPaddingTopLeft: [20, 90], autoPanPaddingBottomRight: [20, 40], maxWidth: 300 };

  function placePopup(p) {
    const region = p.region ? regionById.get(p.region) : null;
    return `<div class="pop">
      <div class="meta"><span class="tag approx">${esc(KIND[p.kind].label)}</span>${region ? `<span class="tag approx">${esc(region.name)}</span>` : ""}</div>
      <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
      <div class="actions"><button class="btn small" data-copy="${p.id}">Copy link</button></div></div>`;
  }

  // Our own place names for the in-game map. They sit above the pins but ignore the mouse, so a pin can
  // never hide a name and every pin under a name stays clickable.
  map.createPane("labels").style.zIndex = 620;
  const labelLayer = L.layerGroup().addTo(map);
  const labelMarkers = []; // in priority order: regions, counties, neighbourhoods, towns
  for (const kind of PLACE_KINDS) for (const p of P[kind]) {
    labelMarkers.push(L.marker(ll(p.pos), { pane: "labels", interactive: false, keyboard: false,
      icon: L.divIcon({ className: `plabel plabel-${kind}`, html: `<span>${esc(p.name.replace(/\s*\(.*\)$/, ""))}</span>`, iconSize: [0, 0] }),
    }).addTo(labelLayer));
  }
  // Names never overlap: a name that would collide with a more important one, run under a map control
  // or get cut off at the map's edge is left out until you zoom or pan to where it fits.
  const overlaps = (a, b, pad = 5) => a.left < b.right + pad && b.left < a.right + pad && a.top < b.bottom + pad && b.top < a.bottom + pad;
  function declutterLabels() {
    const box = map.getContainer().getBoundingClientRect();
    if (!box.width) return;
    const taken = $$(".leaflet-control, .region-jump, aside").map((el) => el.getBoundingClientRect()).filter((r) => r.width);
    // every pin's whole drawn shape counts (not just its head), plus a 3px margin, so no pin even touches a name
    const pins = $$(".leaflet-marker-pane .leaflet-marker-icon").map((el) => el.getBoundingClientRect()).filter((r) => r.width);
    const covers = (r) => pins.reduce((n, p) => n + overlaps(r, p, 3), 0);
    // the biggest share of any one pin the name would hide (0 = none, 1 = a whole pin)
    const worstHide = (r) => pins.reduce((w, p) => {
      const ox = Math.min(r.right, p.right) - Math.max(r.left, p.left), oy = Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top);
      return ox > 0 && oy > 0 ? Math.max(w, (ox * oy) / (p.width * p.height)) : w;
    }, 0);
    for (const m of labelMarkers) {
      const el = m._icon; if (!el) continue;
      const span = el.firstElementChild; span.style.translate = "";
      const r0 = span.getBoundingClientRect();
      if (!r0.width) { el.classList.remove("clash"); continue; } // this kind is hidden at this zoom
      const dy = r0.height + 4, dx = r0.width * 0.4;
      let best = null;
      for (const [x, y] of [[0, 0], [0, -dy], [0, dy], [-dx, 0], [dx, 0], [-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy], [0, -2 * dy], [0, 2 * dy], [-2 * dx, 0], [2 * dx, 0], [-dx, -2 * dy], [dx, -2 * dy], [-dx, 2 * dy], [dx, 2 * dy]]) {
        const r = { left: r0.left + x, right: r0.right + x, top: r0.top + y, bottom: r0.bottom + y };
        if (r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom || taken.some((t) => overlaps(r, t))) continue;
        const n = covers(r) + (worstHide(r) > 1 / 3 ? 100 : 0); // a spot that hides most of a pin ranks last
        if (!best || n < best.n) best = { x, y, r, n };
        if (n === 0) break;
      }
      // Region and county names always show (in their least-crowded spot). A neighbourhood or town name
      // only shows where it at most grazes a pin (every pin stays two-thirds visible); otherwise it waits
      // until you zoom in and the pins spread out.
      const always = el.classList.contains("plabel-regions") || el.classList.contains("plabel-counties");
      if (best?.n && !always && worstHide(best.r) > 1 / 3) best = null;
      el.classList.toggle("clash", !best);
      if (!best) continue;
      if (best.x || best.y) span.style.translate = `${best.x}px ${best.y}px`;
      taken.push(best.r); shownLabels.push({ el, r: best.r });
    }
  }
  const shownLabels = []; // { el, r } of the names on screen, for the hover peek below
  // Never measure mid-pan or mid-zoom (names would be placed for a half-animated map); a run asked for
  // while the map moves waits for the move to end.
  let mapMoving = false;
  const declutterSoon = () => setTimeout(() => { if (mapMoving) return; shownLabels.length = 0; declutterLabels(); }, 0);
  map.on("movestart zoomstart", () => { mapMoving = true; });
  map.on("moveend", () => { mapMoving = false; declutterSoon(); });
  map.on("resize", declutterSoon);
  // The web fonts arrive after the first layout: names measured with the fallback font grow once the
  // real one loads, so measure again when it does (and once more after load, as a safety net).
  document.fonts?.addEventListener?.("loadingdone", declutterSoon);
  document.fonts?.ready.then(declutterSoon);
  addEventListener("load", () => { declutterSoon(); setTimeout(declutterSoon, 1500); });
  // Names are solid so pins never show through them; pointing at a name fades it, so any pin under it
  // shows (and stays clickable: names never catch the mouse).
  let peek = null;
  const setPeek = (el) => { if (peek === el) return; peek?.classList.remove("peek"); peek = el; el?.classList.add("peek"); };
  map.getContainer().addEventListener("mousemove", (e) => {
    const hit = shownLabels.find(({ r }) => e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4);
    setPeek(hit?.el || null);
  });
  map.getContainer().addEventListener("mouseleave", () => setPeek(null));
  map.on("movestart zoomstart", () => setPeek(null));

  // Place dots are small hollow rings, so the printed name underneath stays readable; their popups open
  // ~2 label-heights above the dot instead of sitting on top of the name.
  // Each dot hangs just *below* its printed label (DROP map units under the label's centre, plus a 2px gap),
  // so it never sits on top of the letters it marks at any zoom.
  const DOT = { regions: 14, counties: 12, neighbourhoods: 10, places: 10 };
  const DROP = { regions: 14, counties: 14, neighbourhoods: 7, places: 7 }; // px below the name's centre
  for (const kind of PLACE_KINDS) for (const p of P[kind]) {
    const size = DOT[kind];
    const drop = DROP[kind] + 2;
    // An invisible anchor: the place's popup opens from the sidebar, search or Jump to region, while a
    // click on the name itself always goes to the pin underneath.
    const m = L.marker(ll(p.pos), {
      icon: L.divIcon({ className: `dot-anchor dot-${kind}`, html: "", iconSize: [0, 0], iconAnchor: [0, -drop], popupAnchor: [0, drop - (kind === "regions" || kind === "counties" ? 24 : 14)] }),
      interactive: false, keyboard: false,
    }).bindPopup(placePopup({ ...p, kind }), POPUP_OPTS);
    m.addTo(layerOf(kind)); markers.set(p.id, m);
  }

  // collectible markers
  const ACC = {
    exact: ["exact", "exact spot", "Placed from published in-game coordinates — the pin marks the actual spot."],
    feature: ["seen", "on map feature", "Pinned on the landmark the guide names."],
    area: ["seen", "in this area", "Pinned in the town or neighbourhood the guide names — the hint gives the exact spot."],
    approx: ["approx", "approximate", "This place has no name on the map, so the pin is our best estimate."],
  };
  // In-game photos (GTADB, CC BY 4.0, hand-checked). A pin on an exact spot shows the closest photo within ~45 m.
  const PHOTOS = window.PHOTOS || [];
  const M_PER_UNIT = 1 / MAP.world2grid[0][0]; // ≈ 10.5 in-game metres per grid unit
  const PHOTO_CREDIT = "Photo: GTADB (CC BY 4.0)";
  function nearestPhoto(pos, maxM = 45) {
    let best = null, bd = maxM / M_PER_UNIT;
    for (const ph of PHOTOS) { const dd = Math.hypot(ph[2][0] - pos[0], ph[2][1] - pos[1]); if (dd < bd) { bd = dd; best = ph; } }
    return best && { ph: best, m: Math.round(bd * M_PER_UNIT) };
  }
  // GTADB names read "Landmark, Area[, Region]"; "?" as the landmark means an unnamed building in that area.
  const phName = (ph) => { const n = ph[1].split(",")[0].trim(); return n === "?" ? "" : n; };
  const phArea = (ph) => ph[1].split(",").slice(1).join(",").trim();
  const photoFig = (ph, caption) => `<figure class="pop-photo"><img src="assets/photos/${esc(ph[0])}.jpg" alt="${esc(phName(ph) || "Street view in " + phArea(ph))}, in-game" loading="lazy" decoding="async" /><figcaption>${caption} · ${PHOTO_CREDIT}</figcaption></figure>`;
  function nearPhotoHtml(pos, acc) {
    if (!pos || !["exact", "feature"].includes(acc)) return "";
    const n = nearestPhoto(pos); if (!n) return "";
    const where = esc(phName(n.ph) || "In-game view");
    return photoFig(n.ph, n.m <= 15 ? `${where} — right at this spot` : `${where}, about ${n.m} m from the spot`);
  }
  const accTagHtml = (acc) => { const [cls, label, tip] = ACC[acc] || ACC.area; return `<span class="tag ${cls}" title="${esc(tip)}">${label}</span>`; };
  function collectiblePopup(setId, n) {
    const s = setById.get(setId), found = isFound(setId, n), user = isUserPin(setId, n), d = dataSpot(setId, n);
    const accTag = user ? '<span class="tag approx">your pin</span>' : accTagHtml(d?.acc);
    return `<div class="pop">
      <div class="meta"><span class="tag" style="background:color-mix(in srgb, ${s.color} 20%, transparent);color:${s.color}"><span class="tag-ico">${setGlyph(setId)}</span>${esc(s.name)}</span>${accTag}</div>
      <h3>#${n}${d?.name ? " · " + esc(d.name) : ""}</h3>
      ${d?.img ? `<figure class="pop-car pop-weapon" style="--art:${s.color}"><img src="${esc(d.img)}" alt="${esc(d.name)}" decoding="async" /></figure>` : ""}
      ${d ? `<p class="where"><b>${esc(d.area)}</b>${d.hint ? " — " + esc(d.hint) : ""}</p>` : ""}
      ${user ? "" : nearPhotoHtml(d?.pos, d?.acc)}
      <p class="state">${found ? "✓ Marked as found." : "Not found yet."}${user ? " Drag the pin to adjust it." : ""}</p>
      <div class="actions">
        <button class="btn small ${found ? "" : "primary"}" data-toggle-found="${itemKey(setId, n)}">${found ? "Mark not found" : "Mark found"}</button>
        ${user ? `<button class="btn small" data-unpin="${itemKey(setId, n)}">Remove pin</button>` : ""}
      </div></div>`;
  }
  function addCollectibleMarker(setId, n) {
    const key = itemKey(setId, n), pos = spotOf(setId, n);
    const old = markers.get(key), wasOpen = !!old?.isPopupOpen();
    if (old) { layerOf(setId).removeLayer(old); markers.delete(key); }
    if (!pos) return;
    const s = setById.get(setId), user = isUserPin(setId, n);
    const d = dataSpot(setId, n);
    const g = d?.cluster && !user ? gridPos.get(key) : null;
    const m = L.marker(g ? g.at : ll(pos), {
      icon: (user || !d ? pinIcon : d.cluster ? badgeIcon : spotIcon)(s.color, n, isFound(setId, n) ? "found" : "", g?.off, setGlyph(setId)), title: `${s.name} #${n}${d?.name ? " · " + d.name : ""}${d?.area ? " — " + d.area : ""}`, draggable: user, riseOnHover: true,
    }).bindPopup(() => collectiblePopup(setId, n), { ...POPUP_OPTS, minWidth: 260 });
    if (user) m.on("dragend", () => { state.pins[key] = xy(m.getLatLng()); save(); toast("Pin moved"); });
    m.addTo(layerOf(setId)); markers.set(key, m);
    if (wasOpen && map.hasLayer(layerOf(setId))) setTimeout(() => m.openPopup(), 0); // keep the popup open after "Mark found"
  }
  for (const s of SETS) for (let n = 1; n <= s.count; n++) addCollectibleMarker(s.id, n);

  // Area grids: laid out from the *visible* layers only (so hiding a set closes the gaps), 10 per row,
  // under the label. Zoomed out, each grid collapses into a single count bubble in the same spot.
  // Members are { layer, key, color, done() } so collectibles and area-level standout vehicles share a grid.
  const CLUSTERS = new Map(); // "x,y" -> { at, area, members: [] }

  const joinCluster = (ckey, at, area, member) => {
    if (!CLUSTERS.has(ckey)) CLUSTERS.set(ckey, { at, anchor: ckey.split(",").map(Number), area, members: [] });
    CLUSTERS.get(ckey).members.push(member);
  };
  for (const s of SETS) for (const [n, d] of Object.entries(s.spots)) if (d.cluster)
    joinCluster(d.cluster, d.clusterAt, d.area, { layer: s.id, key: itemKey(s.id, +n), color: s.color, done: () => isFound(s.id, +n), user: () => isUserPin(s.id, +n),
      icon: (off) => badgeIcon(s.color, +n, isFound(s.id, +n) ? "found" : "", off, setGlyph(s.id)) });
  const clusterLayer = L.layerGroup().addTo(map);
  const GRID_COLS = 10, GRID_SX = 25, GRID_SY = 27, GAP_PX = 1.2; // px; GAP_PX scales the data's label gap (map units at the old base zoom)
  function layoutClusters() {
    clusterLayer.clearLayers();
    for (const c of CLUSTERS.values()) {
      const at = ll(c.anchor), gap = (c.at[1] - c.anchor[1]) * GAP_PX;
      const vis = c.members.filter((mb) => !state.hidden.includes(mb.layer) && !mb.user?.() && markers.has(mb.key));
      const rows = Math.ceil(vis.length / GRID_COLS);
      vis.forEach((mb, i) => {
        const row = Math.floor(i / GRID_COLS), inRow = row === rows - 1 ? vis.length - row * GRID_COLS : GRID_COLS, col = i % GRID_COLS;
        const off = [(col - (inRow - 1) / 2) * GRID_SX, gap + row * GRID_SY], mk = markers.get(mb.key);
        gridPos.set(mb.key, { at, off }); mk.setLatLng(at); mk.setIcon(mb.icon(off));
      });
      if (vis.length < 2) continue;
      const left = vis.filter((mb) => !mb.done()).length;
      const colors = [...new Set(vis.map((mb) => mb.color))].slice(0, 4);
      const label = `${c.area}: ${vis.length} markers${left < vis.length ? `, ${left} still to find` : ""} — zoom in to see them`;
      L.marker(at, {
        icon: L.divIcon({ className: "cluster" + (left ? "" : " done"), iconSize: [0, 0], iconAnchor: [0, -gap],
          html: `<span style="--c:${colors[0]}"><i></i><b>${left ? left : "✓"}</b></span>` }),
        title: label, keyboard: true,
      }).on("click", (e) => { map.flyTo(e.target.getLatLng(), Math.max(map.getZoom(), Z_NEAR + 0.5), { duration: 0.6 }); })
        .addTo(clusterLayer);
    }
  }

  // standout vehicle markers — names stay veiled until the player reveals standouts
  const VINFO = window.VEHICLE_INFO;
  const STANDOUTS = window.VEHICLES.filter((v) => v.standout);
  const isRevealed = (v) => state.reveal || revealed.has(v.id);
  const revealed = new Set();
  const standoutIndex = (v) => STANDOUTS.indexOf(v) + 1;
  const standoutTitle = (v) => (isRevealed(v) ? v.name : `Standout vehicle #${standoutIndex(v)}`);
  function standoutPopup(v) {
    const info = VINFO[v.name], sp = info.spot, shown = isRevealed(v), owned = state.owned.includes(v.id);
    return `<div class="pop">
      <div class="meta"><span class="tag" style="background:color-mix(in srgb, #ff9f45 20%, transparent);color:#ff9f45"><span class="tag-ico">${GLYPH.car}</span>Standout vehicle</span>${accTagHtml(!shown && standoutInGrid.has(v.id) ? "area" : sp.acc)}</div>
      <h3>${esc(standoutTitle(v))}</h3>
      ${shown && hasCarImg.has(v.id) ? `<figure class="pop-car" style="--art:hsl(${hueOf(v)} 85% 68%)">${brandLogo(v)}<img src="assets/vehicles/${v.id}.webp" alt="${esc(v.name)}" decoding="async" /></figure>` : ""}
      ${shown ? `<p class="where"><b>${esc(sp.area)}</b> — ${esc(info.where)}</p><p>${esc(info.desc)}</p>${nearPhotoHtml(sp.pos, sp.acc)}`
              : `<p class="where"><b>${esc(standoutPlace.get(v.id) || sp.area)}</b> — a one-off vehicle is parked ${sp.acc === "exact" ? "right here" : "around here"}.</p><p class="state">The name is hidden so you can discover it yourself.</p>`}
      <div class="actions">${shown ? `<button class="btn small" data-veh-open="${v.id}">Vehicle details</button><button class="btn small ${owned ? "" : "primary"}" data-own-pop="${v.id}">${owned ? "In my garage ✓" : "Add to garage"}</button>`
                                    : `<button class="btn small primary" data-reveal-one="${v.id}">Reveal this one</button>`}</div></div>`;
  }
  const standoutKey = (v) => "standouts:" + v.id;
  function addStandoutMarker(v) {
    const sp = VINFO[v.name].spot; if (!sp) return;
    const key = standoutKey(v), old = markers.get(key);
    if (old) layerOf("standouts").removeLayer(old);
    const inGrid = standoutInGrid.has(v.id);
    const g = inGrid ? gridPos.get(key) : null;
    const m = L.marker(g ? g.at : ll(sp.pos), { icon: (inGrid ? badgeIcon : spotIcon)("#ff9f45", "★", "standout-pin" + (state.owned.includes(v.id) ? " found" : ""), g?.off, GLYPH.car), title: `${standoutTitle(v)} — ${isRevealed(v) ? sp.area : standoutPlace.get(v.id) || sp.area}`, riseOnHover: true })
      .bindPopup(() => standoutPopup(v), POPUP_OPTS);
    m.addTo(layerOf("standouts")); markers.set(key, m);
  }
  // Standouts whose spot is only "somewhere in <town>" join that town's badge grid instead of sitting on its name.
  // Ones with an exact spot always sit on it; only the name stays hidden until revealed.
  const GAP = { regions: 30, counties: 30, neighbourhoods: 16, places: 16 };
  const placeByName = new Map([...placeById.values()].map((p) => [p.name.toLowerCase(), p]));
  const standoutInGrid = new Set(), standoutPlace = new Map(); // id -> town whose grid a hidden standout waits in
  for (const v of STANDOUTS) {
    const sp = VINFO[v.name].spot;
    const p = sp && sp.acc !== "feature" && sp.acc !== "exact" && placeByName.get(sp.area.toLowerCase());
    if (!p) continue;
    standoutInGrid.add(v.id); standoutPlace.set(v.id, p.name);
    joinCluster(p.pos.join(","), [p.pos[0], p.pos[1] + GAP[p.kind]], p.name, { layer: "standouts", key: standoutKey(v), color: "#ff9f45", done: () => state.owned.includes(v.id), icon: (off) => badgeIcon("#ff9f45", "★", "standout-pin" + (state.owned.includes(v.id) ? " found" : ""), off, GLYPH.car) });
  }
  STANDOUTS.forEach(addStandoutMarker);

  // custom pins
  function customPopup(c) {
    return `<div class="pop"><div class="meta"><span class="tag approx">my pin</span></div>
      <h3>${esc(c.name)}</h3><p>Near ${esc(nearestPlace(c.pos))} — drag the pin to move it.</p>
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
  const ALL_LAYER_KEYS = () => [...PLACE_KINDS, "custom", "standouts", ...SETS.map((s) => s.id)];
  function applyVisibility() {
    layoutClusters(); declutterSoon();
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
    $$("[data-tile]").forEach((t) => {
      const id = t.dataset.tile, off = state.hidden.includes(id), s = setById.get(id);
      t.classList.toggle("off", off);
      const b = t.querySelector("[data-toggle]");
      b.setAttribute("aria-pressed", String(!off));
      b.setAttribute("aria-label", `${s.name}: ${off ? "hidden on the map, tap to show" : "shown on the map, tap to hide"}`);
      const where = off ? "Hidden on map" : spotCount(s) < s.count ? `${spotCount(s)} on map` : "";
      t.querySelector("[data-cat-sub]").textContent = [off ? "" : tileCity(s), where].filter(Boolean).join(" · ") || "On map";
    });
    $("#map").classList.toggle("hide-found", !!state.hideFound);
  }
  function setVisible(key, on) {
    state.hidden = state.hidden.filter((k) => k !== key);
    if (!on) state.hidden.push(key);
    save(); applyVisibility();
  }

  // declutter labels at low zoom; area badges only show from Z_NEAR in (count bubbles below that)
  const Z_NEAR = 0.25 + ZO;
  const syncZoomClass = () => {
    const z = map.getZoom(), el = $("#map");
    el.classList.toggle("z-far", z < -1.1 + ZO);
    el.classList.toggle("z-mid", z >= -1.1 + ZO && z < -0.25 + ZO);
    el.classList.toggle("z-near", z >= Z_NEAR);
    // our in-game labels: big names zoomed out, small ones zoomed in
    el.classList.toggle("hide-counties", z >= 3);
    el.classList.toggle("hide-regions", z >= 4.5);
    el.classList.toggle("hide-places", z < 0.25);
    el.classList.toggle("hide-neighbourhoods", z < 1.5);
    declutterSoon();
  };
  map.on("zoomend", syncZoomClass);
  syncZoomClass();

  // Pins stacked on (almost) the same spot: clicking the stack fans its pins out in a ring, with a thin
  // line back to the spot, so every one of them can be clicked. Zooming or clicking the map folds them back.
  const fanLines = L.layerGroup().addTo(map);
  let fan = null; // [{ m, home, moved }]
  // Fanned pins move to their own pane above the place names, so names never need to fade.
  map.createPane("fan").style.zIndex = 640;
  const fanRenderer = L.svg({ pane: "fan" });
  function unfan() {
    if (!fan) return;
    for (const f of fan) {
      f.m.setZIndexOffset(f.z);
      if (f.m._icon) { f.m._icon.classList.remove("fan-pin"); if (f.m._icon.parentNode === map.getPane("fan")) map.getPane("markerPane").appendChild(f.m._icon); }
      if (f.m.getLatLng().equals(f.moved)) f.m.setLatLng(f.home);
    }
    fan = null; fanLines.clearLayers(); $("#map").classList.remove("fanned");
  }
  const iconCentre = (el) => { const r = el.getBoundingClientRect(), b = map.getContainer().getBoundingClientRect(); return L.point(r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top); };
  map.getPane("markerPane").addEventListener("click", (e) => {
    const el = e.target.closest(".leaflet-marker-icon");
    if (!el || el.classList.contains("cluster") || fan?.some((f) => f.m._icon === el)) return;
    // Every pin whose drawn shape touches the clicked one (a pin partly or wholly hidden under it) joins the fan.
    const c = iconCentre(el), a = el.getBoundingClientRect(), stack = [];
    map.eachLayer((l) => {
      if (!(l instanceof L.Marker) || !l._icon || !l.getPopup() || l.options.pane !== "markerPane" || l.options.opacity < 1) return;
      const b = l._icon.getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w >= 3 && h >= 3) stack.push(l);
    });
    if (stack.length < 2) return; // a lone pin: let its popup open as usual
    e.stopPropagation(); e.preventDefault();
    unfan(); map.closePopup();
    const r = Math.max(30, stack.length * 7);
    fan = stack.map((m, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / stack.length, d = L.point(Math.cos(a) * r, Math.sin(a) * r);
      const home = m.getLatLng(), moved = map.containerPointToLatLng(map.latLngToContainerPoint(home).add(d));
      const z = m.options.zIndexOffset || 0;
      m.setLatLng(moved); m.setZIndexOffset(20000); m._icon.classList.add("fan-pin"); map.getPane("fan").appendChild(m._icon);
      L.polyline([map.containerPointToLatLng(c), map.containerPointToLatLng(c.add(d))], { interactive: false, renderer: fanRenderer, weight: 1.5, color: "#fff", opacity: 0.9, dashArray: "3 3" }).addTo(fanLines);
      return { m, home, moved, z };
    });
    $("#map").classList.add("fanned");
  }, true);
  map.on("zoomstart click", unfan);

  // Switch to the map view (if needed) and run fn once the map is visible and has a real size.
  function whenMapShown(fn) {
    map.closePopup();
    if (location.hash !== "#/map" && !location.hash.startsWith("#/map/")) location.hash = "#/map";
    const t0 = Date.now();
    const tick = () => {
      const el = map.getContainer();
      if ((!$("#view-map").hidden && el.clientWidth > 0 && el.clientHeight > 0) || Date.now() - t0 > 2000) { map.invalidateSize({ pan: false }); fn(); }
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // fly-to
  let pendingMove = null;
  // Regions/counties fly to their own framing zoom (in or out); everything else zooms in to at least `zoom`.
  const zoomFor = (id) => { const p = placeById.get(id); return (p?.zoom ?? (p?.kind === "counties" ? -0.5 : p ? 0.5 : 0.75)) + ZO; };
  function focusMarker(id, zoom = zoomFor(id)) {
    const m = markers.get(id);
    if (!m) return false;
    map.invalidateSize({ pan: false }); // the map may have just been un-hidden (coming from the Vehicles view)
    const layerKey = id.includes(":") ? id.split(":")[0] : (placeById.get(id)?.kind || "custom");
    if (state.hidden.includes(layerKey)) setVisible(layerKey, true);
    const target = m.getLatLng();
    const framed = ["regions", "counties"].includes(placeById.get(id)?.kind);
    const z = framed ? zoom : Math.max(map.getZoom(), zoom);
    map.closePopup();
    if (isMobile()) closeSheet();
    if (pendingMove) map.off("moveend", pendingMove);
    // Open the popup once the flight ends. Look the marker up again (it may have been rebuilt), wait for the
    // base map if it's still loading, and re-check a moment later in case an autopan or a late moveend closed it.
    const openIt = () => {
      const mk = markers.get(id); if (!mk) return;
      if (mapWrap.classList.contains("loading")) { setTimeout(openIt, 150); return; }
      if (map._popup && map._popup !== mk.getPopup()) map.closePopup(); // never leave another marker's popup showing
      if (!mk.isPopupOpen()) mk.openPopup();
      const el = mk.getElement();
      if (el && el.classList.contains("pin")) { el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }
    };
    const run = pendingMove = () => {
      if (pendingMove !== run) return;
      pendingMove = null;
      openIt();
      setTimeout(() => { if (!pendingMove && markers.get(id) && !markers.get(id).isPopupOpen()) openIt(); }, 350);
    };
    const here = map.latLngToContainerPoint(target).distanceTo(map.getSize().divideBy(2)) < 4 && Math.abs(map.getZoom() - z) < 0.01;
    if (here) run();
    else {
      map.stop(); // end any running pan/zoom first, so its moveend can't fire our handler before the flight starts
      map.flyTo(target, z, { duration: 0.8 });
      map.once("moveend", run);
      setTimeout(() => { if (pendingMove === run) { map.off("moveend", run); run(); } }, 1600); // safety net if no moveend fires
    }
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
  // Every sidebar section folds: its heading is a button (caret + name + how many entries), the eye stays separate.
  const isCollapsed = (id) => state.collapsed.includes(id);
  const secOpen = (id) => `<div class="section${isCollapsed(id) ? " collapsed" : ""}" data-section="${id}">`;
  const secTitle = (id, label, n = "") => `<h2><button class="sec-toggle" data-collapse="${id}" aria-expanded="${!isCollapsed(id)}">${ICON.caret}<span>${esc(label)}</span>${n !== "" ? `<span class="sec-n">${n}</span>` : ""}</button></h2>`;
  function sectionHead(key, label, extra = "", n = "") {
    return `<div class="section-head">${secTitle(key, label, n)}${extra}
      <button class="eye" data-eye="${key}" data-label="${esc(label)}"></button></div>`;
  }
  function foundCount(setId) { return (state.found[setId] || []).length; }

  const spotCount = (s) => Object.keys(s.spots).length;
  function setSub(s) {
    const k = spotCount(s);
    if (k === s.count) return `All ${s.count} on the map`;
    if (k) return `${k} of ${s.count} on the map · rest not published yet`;
    return s.county ? `${s.county} · exact spots not published` : "Spots not published yet";
  }
  function setBlock(s) {
    const f = foundCount(s.id), pct = (f / s.count) * 100;
    return `<div class="set ${openSets.has(s.id) ? "open" : ""}" data-set="${s.id}" data-search="${esc(norm(s.name + " " + s.group))}" style="--c:${s.color}">
      <div class="set-row">
        <button class="row" data-expand="${s.id}" aria-expanded="${openSets.has(s.id)}">
          ${ICON.caret}<span class="swatch"></span>
          <span class="txt"><span class="ttl">${esc(s.name)}</span><span class="sub">${esc(setSub(s))}</span></span>
          <span class="count ${f === s.count ? "done" : ""}" data-count="${s.id}">${f}/${s.count}</span>
        </button>
        <button class="eye" data-eye="${s.id}" data-label="${esc(s.name)}"></button>
      </div>
      <div class="set-bar"><i data-bar="${s.id}" style="width:${pct}%"></i></div>
      <div class="items" data-items="${s.id}">${openSets.has(s.id) ? itemsHtml(s) : ""}</div>
    </div>`;
  }
  function itemHtml(s, n) {
    const found = isFound(s.id, n), spot = spotOf(s.id, n), key = itemKey(s.id, n), d = dataSpot(s.id, n);
    const sub = d ? (d.acc === "approx" ? `${d.area} · approx.` : d.area) : spot ? "your pin" : s.county ? `${s.county} · spot not published` : "spot not published yet";
    return `<div class="item ${found ? "found" : ""}" data-item="${key}">
        <input type="checkbox" ${found ? "checked" : ""} data-check="${key}" aria-label="${esc(s.name)} #${n} found" />
        <button class="lbl" data-go="${key}" title="${d ? esc(d.area + (d.hint ? " — " + d.hint : "")) : ""}"><span class="nm">#${n}${d?.name ? " " + esc(d.name) : ""}</span><small>${esc(sub)}</small></button>
        <button class="pin-btn ${spot ? "has" : ""}" data-pin="${key}" title="${spot ? "Show on map" : "Pin where you found it"}">${spot ? "Go" : "Pin"}</button>
      </div>`;
  }
  const itemText = (s, n) => { const d = dataSpot(s.id, n); return norm(`#${n} ${d?.name || ""} ${d?.area || ""} ${d?.hint || ""}`); };
  function itemsHtml(s, only = null) {
    let h = "";
    for (let n = 1; n <= s.count; n++) if (!only || only.includes(n)) h += itemHtml(s, n);
    return h;
  }

  // standouts (sidebar section) — names veiled until revealed
  function standoutRows() {
    return STANDOUTS.map((v) => {
      const sp = VINFO[v.name].spot, key = standoutKey(v), shown = isRevealed(v);
      const search = norm(`standout vehicle ${shown ? v.name + " " + v.brand : ""} ${sp?.area || ""}`);
      return sp
        ? `<button class="row" data-focus="${key}" data-search="${esc(search)}" style="--c:#ff9f45"><span class="ico">★</span>
            <span class="txt"><span class="ttl">${esc(standoutTitle(v))}</span><span class="sub">${esc(shown ? sp.area : standoutPlace.get(v.id) || sp.area)}${sp.acc === "approx" ? " · approx." : ""}</span></span><span class="go-chip">Go</span></button>`
        : `<div class="row static" data-search="${esc(search)}" style="--c:#ff9f45"><span class="ico">★</span>
            <span class="txt"><span class="ttl">${esc(standoutTitle(v))}</span><span class="sub">${shown ? esc(VINFO[v.name].where) : "Its town isn't published yet — no map spot"}</span></span></div>`;
    }).join("");
  }

  // A category tile: tap it to show or hide that set on the map; the small list button opens its items.
  // Tiles are narrow, so the city a card team belongs to moves to the small line ("Swingers" / "Liberty City").
  const CITY_PREFIX = /^(Vice City|Liberty City|Los Santos)\s+/;
  const tileName = (s) => s.name.replace(CITY_PREFIX, "").replace(/^The\s+/, "").replace(/:.*$/, "");
  const tileCity = (s) => s.name.match(CITY_PREFIX)?.[1] || "";
  function catTile(s) {
    const f = foundCount(s.id);
    return `<div class="cat" data-tile="${s.id}" data-search="${esc(norm(s.name + " " + s.group))}" style="--c:${s.color}">
      <button class="cat-main" data-toggle="${s.id}" title="${esc(setSub(s))}">
        <span class="cat-side"><span class="cat-ico">${setGlyph(s.id)}</span><span class="cat-count ${f === s.count ? "done" : ""}" data-count2="${s.id}">${f}/${s.count}</span></span>
        <span class="cat-txt"><span class="cat-name">${esc(tileName(s))}</span><span class="cat-sub" data-cat-sub="${s.id}"></span></span>
      </button>
      <button class="cat-list" data-expand="${s.id}" aria-expanded="${openSets.has(s.id)}" aria-label="List every ${esc(s.name)} item" title="List items">${ICON.list}</button>
    </div>`;
  }
  const groupFound = (g) => g.sets.reduce((n, s) => n + foundCount(s.id), 0);
  const groupTotal = (g) => g.sets.reduce((n, s) => n + s.count, 0);
  function renderSidebar() {
    let h = `<div class="quick-filters"><button class="chip-toggle" data-hide-found aria-pressed="${!!state.hideFound}">${ICON.check}<span>Hide found</span></button>
      <span class="qf-note">Tap a category to show or hide it on the map</span></div>`;
    for (const g of window.COLLECTIBLE_GROUPS) {
      const total = groupTotal(g), f = groupFound(g);
      h += `${secOpen(g.id)}<div class="section-head group-head" style="--c:${g.sets[0].color}">${secTitle(g.id, g.name)}
          <span class="mini" data-group-count="${g.id}">${f}/${total}</span>
          <span class="grp-btns"><button class="mini-btn" data-group-show="${g.id}">Show</button><button class="mini-btn" data-group-hide="${g.id}">Hide</button></span></div>
        <div class="grp-bar"><i data-group-bar="${g.id}" style="width:${(f / total) * 100}%"></i></div>
        <div class="cat-grid">${g.sets.map(catTile).join("")}</div>
        <div class="set-lists">${g.sets.map(setBlock).join("")}</div></div>`;
    }
    h += `${secOpen("standouts")}${sectionHead("standouts", "Standout vehicles", `<button class="mini-btn" data-reveal-toggle aria-pressed="${state.reveal}">${state.reveal ? "Hide names" : "Reveal names"}</button>`, STANDOUTS.length)}
      <div data-standout-list>${standoutRows()}</div></div>`;
    h += `${secOpen("custom")}${sectionHead("custom", "My pins")}<div data-custom-list>${customListHtml()}</div></div>`;
    h += `<div class="side-divider">Places</div>`;
    for (const kind of ["regions", "counties", "neighbourhoods", "places"])
      h += `${secOpen(kind)}${sectionHead(kind, kind === "regions" ? "Regions" : KIND[kind].label, "", P[kind].length)}${P[kind].map((p) => placeRow(p, kind)).join("")}</div>`;
    // The vehicle catalogue, so map search finds cars too ("cheetah 95"); only shown while searching.
    // Hidden standouts stay out of it (their names are the spoiler), revealed ones are already listed above.
    h += `<div class="section search-only" data-section="vehicles-search"><div class="section-head"><h2><span class="sec-plain">Vehicles</span></h2></div>
      ${window.VEHICLES.filter((v) => !v.standout).map((v) => `<button class="row" data-veh-open="${v.id}" data-search="${esc(norm(`vehicle car ${v.name} ${v.brand} ${v.cls} ${v.group}`))}" style="--c:#7aa2ff">
        <span class="ico">${ICON.garage}</span><span class="txt"><span class="ttl">${esc(v.name)}</span><span class="sub">${esc([v.brand, v.cls].filter(Boolean).join(" · "))} — vehicle details</span></span></button>`).join("")}</div>`;
    h += `<p class="no-results" id="no-results" hidden>Nothing matches your search.</p>`;
    listEl.innerHTML = h;
    applyVisibility();
    applySearch();
  }
  function customListHtml() {
    if (!state.custom.length) return `<p class="no-results" style="padding:10px">Use <b>+ My pin</b> to drop your own markers.</p>`;
    return state.custom.map((c) => `<button class="row" data-focus="${esc(c.id)}" data-search="${esc(norm(c.name))}" style="--c:${KIND.custom.color}">
      <span class="ico">${ICON.custom}</span><span class="txt"><span class="ttl">${esc(c.name)}</span><span class="sub">Near ${esc(nearestPlace(c.pos))}</span></span></button>`).join("");
  }

  function updateCounts(setId) {
    const s = setById.get(setId), f = foundCount(setId);
    const c = $(`[data-count="${setId}"]`); if (c) { c.textContent = `${f}/${s.count}`; c.classList.toggle("done", f === s.count); }
    const b = $(`[data-bar="${setId}"]`); if (b) b.style.width = `${(f / s.count) * 100}%`;
    const c2 = $(`[data-count2="${setId}"]`); if (c2) { c2.textContent = `${f}/${s.count}`; c2.classList.toggle("done", f === s.count); }
    const g = window.COLLECTIBLE_GROUPS.find((g) => g.id === s.groupId);
    const gc = $(`[data-group-count="${g.id}"]`);
    if (gc) gc.textContent = `${groupFound(g)}/${groupTotal(g)}`;
    const gb = $(`[data-group-bar="${g.id}"]`); if (gb) gb.style.width = `${(groupFound(g) / groupTotal(g)) * 100}%`;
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
    layoutClusters();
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
  // Search matches places, set names, and individual items (card names, areas, hints). Sets that only match
  // through some of their items open up and list just those items.
  const searchOpened = new Set();
  // Every word of the query must appear somewhere, in any order ("little hardin lighthouse" finds
  // "Little Hardin Island Lighthouse"); words also match from their start inside longer ones.
  const qWords = (q) => q.split(/\s+/).filter(Boolean);
  const matchAll = (text, words) => words.every((w) => text.includes(w));
  function applySearch() {
    const q = norm(searchEl.value.trim()), words = qWords(q);
    const itemHits = new Map(); // setId -> matching item numbers (when the set name itself doesn't match)
    for (const s of SETS) {
      const setText = norm(s.name + " " + s.group), setHit = !q || matchAll(setText, words);
      const hits = [];
      for (let n = 1; n <= s.count; n++) {
        const hit = setHit || matchAll(setText + " " + itemText(s, n), words);
        if (hit && !setHit) hits.push(n);
        markers.get(itemKey(s.id, n))?.setOpacity(hit ? 1 : 0.25);
      }
      if (!setHit && hits.length) itemHits.set(s.id, hits);
    }
    let any = false;
    for (const sec of $$(".section", listEl)) {
      let secAny = false;
      for (const el of $$("[data-search]", sec)) {
        const hit = !q || matchAll(el.dataset.search, words) || itemHits.has(el.dataset.set || el.dataset.tile);
        el.hidden = !hit; if (hit) secAny = true;
      }
      sec.hidden = (!!q && !secAny) || (!q && sec.classList.contains("search-only"));
      if (!sec.hidden) any = true;
    }
    $("#no-results").hidden = any;
    listEl.classList.toggle("searching", !!q);
    // open sets that match through their items; restore the rest
    for (const s of SETS) {
      const box = $(`[data-set="${s.id}"]`); if (!box) continue;
      const hits = itemHits.get(s.id);
      if (hits) { searchOpened.add(s.id); box.classList.add("open"); $(`[data-items="${s.id}"]`).innerHTML = itemsHtml(s, hits); }
      else if (searchOpened.has(s.id)) {
        searchOpened.delete(s.id);
        const open = openSets.has(s.id);
        box.classList.toggle("open", open); $(`[data-items="${s.id}"]`).innerHTML = open ? itemsHtml(s) : "";
      }
    }
    // dim map markers using the exact same match as their list rows
    for (const row of $$("[data-focus]", listEl)) markers.get(row.dataset.focus)?.setOpacity(!q || !row.hidden ? 1 : 0.25);
  }
  searchEl.addEventListener("input", applySearch);
  searchEl.addEventListener("focus", () => { if (isMobile()) openSheet(); });
  searchEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = $$("[data-focus]:not([hidden]), .set:not([hidden]) [data-expand]", listEl)[0]; first?.click(); }
  });

  // sidebar clicks
  listEl.addEventListener("click", (e) => {
    const vo = e.target.closest("[data-veh-open]"); if (vo) { openVehicle(vo.dataset.vehOpen); return; }
    const t = e.target.closest("button, input");
    if (!t) return;
    if (t.dataset.eye) return setVisible(t.dataset.eye, state.hidden.includes(t.dataset.eye));
    if (t.dataset.toggle) { const id = t.dataset.toggle, on = state.hidden.includes(id); setVisible(id, on); toast(`${setById.get(id).name} ${on ? "shown on" : "hidden from"} the map`, 1300); return; }
    if (t.dataset.groupShow || t.dataset.groupHide) {
      const g = window.COLLECTIBLE_GROUPS.find((x) => x.id === (t.dataset.groupShow || t.dataset.groupHide)), ids = g.sets.map((x) => x.id);
      state.hidden = state.hidden.filter((k) => !ids.includes(k));
      if (t.dataset.groupHide) state.hidden.push(...ids);
      save(); applyVisibility(); return;
    }
    if (t.hasAttribute("data-hide-found")) {
      state.hideFound = !state.hideFound; save(); applyVisibility();
      t.setAttribute("aria-pressed", String(state.hideFound)); return;
    }
    if (t.hasAttribute("data-reveal-toggle")) return setReveal(!state.reveal);
    if (t.dataset.collapse) {
      const id = t.dataset.collapse, fold = !isCollapsed(id);
      state.collapsed = state.collapsed.filter((k) => k !== id);
      if (fold) state.collapsed.push(id);
      save();
      t.closest(".section").classList.toggle("collapsed", fold);
      t.setAttribute("aria-expanded", String(!fold));
      return;
    }
    if (t.dataset.focus) return focusMarker(t.dataset.focus);
    if (t.dataset.expand) {
      const id = t.dataset.expand, box = $(`[data-set="${id}"]`);
      const open = !openSets.has(id);
      open ? openSets.add(id) : openSets.delete(id);
      box.classList.toggle("open", open);
      t.setAttribute("aria-expanded", String(open));
      $(`[data-items="${id}"]`).innerHTML = open ? itemsHtml(setById.get(id)) : "";
      $$(`[data-expand="${id}"]`).forEach((b) => b.setAttribute("aria-expanded", String(open)));
      $(`[data-tile="${id}"]`)?.classList.toggle("listing", open);
      if (open && t.classList.contains("cat-list")) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    const key = t.dataset.check || t.dataset.go || t.dataset.pin;
    if (!key) return;
    const [setId, nStr] = key.split(":"), n = +nStr;
    if (t.dataset.check) {
      const now = toggleFound(setId, n, t.checked);
      toast(`${setById.get(setId).name} #${n} ${now ? "found ✓" : "unmarked"}`, 1400);
    } else if (spotOf(setId, n)) {
      focusMarker(key, 0.75 + ZO);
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
    } else if (t.dataset.revealOne) {
      const v = STANDOUTS.find((x) => x.id === t.dataset.revealOne);
      revealed.add(v.id); refreshStandouts(); markers.get(standoutKey(v))?.openPopup();
    } else if (t.dataset.vehOpen) {
      openVehicle(t.dataset.vehOpen);
    } else if (t.dataset.ownPop) {
      toggleOwned(t.dataset.ownPop); const v = STANDOUTS.find((x) => x.id === t.dataset.ownPop);
      addStandoutMarker(v); markers.get(standoutKey(v))?.openPopup();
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
    if (jump.value === "__all") { map.closePopup(); map.flyToBounds(bounds, { duration: 0.8 }); }
    else if (jump.value) focusMarker(jump.value);
    jump.value = "";
    jump.blur();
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
  // Distinct side-view silhouettes per vehicle type (96×56). No photos: we don't have the rights to any.
  const Wh = (cx, cy, r = 7) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b0f1d"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.55).toFixed(1)}"/>`;
  const svg = (body) => `<svg viewBox="0 0 96 56" aria-hidden="true">${body}</svg>`;
  const SIL = {
    super: svg(`<path d="M3 41c0-3 2-5 5-6l20-8c7-3 14-5 22-5h6c7 0 12 2 17 5l14 5c4 1 6 4 6 7v3H3z"/>${Wh(22, 43)}${Wh(76, 43)}`),
    sports: svg(`<path d="M4 40c0-4 2-6 6-7l18-7c6-3 12-5 20-5h10c6 0 10 2 15 5l12 4c4 1 7 4 7 8v4H4z"/>${Wh(24, 43)}${Wh(74, 43)}`),
    muscle: svg(`<path d="M3 40v-6c0-3 2-4 5-5l15-2 10-9c2-2 5-3 8-3h17c3 0 5 1 7 3l7 9 14 2c3 1 6 3 6 6v5H3z"/>${Wh(22, 43)}${Wh(76, 43)}`),
    sedan: svg(`<path d="M8 38c0-5 3-8 8-9l12-9c3-2 6-3 10-3h18c4 0 7 1 10 4l8 8 10 2c4 1 6 4 6 8v5H8z"/>${Wh(26, 43)}${Wh(72, 43)}`),
    coupe: svg(`<path d="M12 39c0-4 3-7 7-8l11-10c3-2 6-3 9-3h12c4 0 7 1 9 4l9 9 9 2c3 1 5 3 5 6v4H12z"/>${Wh(28, 43)}${Wh(70, 43)}`),
    suv: svg(`<path d="M8 40V26c0-3 2-5 5-6l6-7c2-2 4-3 7-3h32c3 0 6 1 8 4l6 8 9 2c3 1 5 3 5 6v10H8z"/>${Wh(26, 43, 8)}${Wh(72, 43, 8)}`),
    pickup: svg(`<path d="M6 40V28c0-2 1-3 3-3h40V14c0-2 2-4 4-4h16c3 0 5 1 7 4l6 10c3 0 7 2 7 6v10H6z"/>${Wh(24, 43, 8)}${Wh(72, 43, 8)}`),
    van: svg(`<path d="M8 40V14c0-3 2-5 5-5h52c3 0 5 1 7 3l12 14c2 2 4 5 4 8v6H8z"/>${Wh(26, 43)}${Wh(72, 43)}`),
    offroad: svg(`<path d="M14 32V23c0-2 2-4 4-4h10l8-9h24l8 9h12c2 0 4 2 4 4v9H14z"/>${Wh(26, 40, 12)}${Wh(72, 40, 12)}`),
    moto: svg(`<circle cx="20" cy="40" r="11" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="40" r="11" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 40l14-16h22l8-8h8l-4 6 10 18-4 2-8-14-12 12H34z"/>`),
    bicycle: svg(`<circle cx="22" cy="38" r="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="38" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 38l14-20h26l12 20M36 18l12 20 14-20M58 12h10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
    scooter: svg(`<circle cx="22" cy="42" r="8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="42" r="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 42h12l6-10h22l6-16h6M68 16l6 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M36 26h24v7H36z"/>`),
    utility: svg(`<path d="M10 40V22h24l10 10v8H10z"/><path d="M50 4h5v38h-5zM55 34h22v5H55z"/>${Wh(20, 43)}${Wh(40, 43)}`),
    truck: svg(`<path d="M4 40V8h56v32H4zm58 0V18h16l10 12v10H62z"/>${Wh(20, 44)}${Wh(44, 44)}${Wh(76, 44)}`),
    construction: svg(`<path d="M8 36V24h22v-8h18l4 8v12z"/><path d="M50 24l16-16 18 10-3 4-14-7-12 13z"/><path d="M80 20l7 9-9 4-4-7z"/><rect x="6" y="38" width="48" height="10" rx="5"/>`),
    bus: svg(`<path d="M4 40V12c0-2 2-4 4-4h78c2 0 4 2 4 4v28H4z"/><path d="M10 14h12v9H10zm16 0h12v9H26zm16 0h12v9H42zm16 0h12v9H58zm16 0h10v9H74z" fill="#0b0f1d" opacity=".45"/>${Wh(22, 43)}${Wh(74, 43)}`),
    armored: svg(`<path d="M6 40V16c0-3 2-5 5-5h48l6 6h14c3 0 5 1 6 3l5 9v11H6z"/><path d="M14 18h6v6h-6zm12 0h6v6h-6z" fill="#0b0f1d" opacity=".45"/>${Wh(22, 43, 8)}${Wh(72, 43, 8)}`),
    ambulance: svg(`<path d="M8 40V14c0-3 2-5 5-5h52c3 0 5 1 7 3l12 14c2 2 4 5 4 8v6H8z"/><path d="M30 16h7v7h7v7h-7v7h-7v-7h-7v-7h7z" fill="#0b0f1d" opacity=".55"/>${Wh(26, 43)}${Wh(72, 43)}`),
    fire: svg(`<path d="M4 40V20h50v20H4zm52 0V16h18l12 12v12H56z"/><path d="M4 14l60-8 1 3-60 8z"/>${Wh(18, 43)}${Wh(42, 43)}${Wh(76, 43)}`),
    plane: svg(`<path d="M6 30c0-2 2-4 5-4h28L56 6h8L54 26h22l8-10h6l-4 14 4 14h-6l-8-10H54l10 20h-8L39 34H11c-3 0-5-2-5-4z"/>`),
    heli: svg(`<path d="M10 8h64v4H44v6h6c12 0 20 8 20 16v4H40c-8 0-14-6-14-14h-6l-6 8H8l4-12-4-12h6l6 8h6c0-2 2-4 6-4V12H10z"/><path d="M36 42h34v4H36z"/>`),
    airboat: svg(`<path d="M6 38h66l-6 8H14z"/><path d="M22 36V26h20v10z"/><circle cx="62" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 22h4v14h-4z"/>`),
    speedboat: svg(`<path d="M2 32h92l-14 14H14z"/><path d="M40 30l10-10h14l6 10z"/>`),
    yacht: svg(`<path d="M2 34h92l-12 12H12z"/><path d="M16 32v-8h56l10 8zM26 22v-6h36l6 6z"/>`),
    workboat: svg(`<path d="M4 32h88l-8 14H12z"/><path d="M50 30V14h16v16zM56 6h4v8h-4z"/>`),
    kayak: svg(`<path d="M2 36c20-6 72-6 92 0-20 6-72 6-92 0z"/><path d="M46 32l5-9 5 9zM18 16l58 24-2 3-58-24z"/>`),
    jetski: svg(`<path d="M8 38h64c8 0 14-4 18-10l2 6c-4 8-12 12-20 12H14z"/><path d="M34 34l6-12h10l6 4-4 8zM52 20l6-8 3 2-6 8z"/>`),
    jet: svg(`<path d="M2 28l14-4h20L60 6h8L56 24h24l10-10h4l-4 14 4 14h-4L80 32H56l12 18h-8L36 32H16z"/>`),
  };
  const SIL_BY_CLASS = {
    Super: "super", Sports: "sports", Muscle: "muscle", Sedan: "sedan", Coupe: "coupe", "Pickup & Truck": "pickup", Van: "van", SUV: "suv",
    "Off-Road": "offroad", Motorcycle: "moto", "Bicycle & Scooter": "bicycle", "Service & Utility": "utility", Truck: "truck", Construction: "construction",
    "Public Transport": "bus", Armored: "armored", Ambulance: "ambulance", Fire: "fire", Plane: "plane", Helicopter: "heli", Airboat: "airboat",
    Speedboat: "speedboat", "Yacht & Cruiser": "yacht", "Work Boat": "workboat", "Kayak & Paddle": "kayak", "Jet Ski": "jetski", Jet: "jet",
  };
  // In-game renders (vehicle collection, © Rockstar Games) with the backdrop removed, and manufacturer logos.
  // Hidden standouts keep the silhouette so the livery isn't given away.
  const VIMG = window.VEHICLE_IMAGES || { cars: [], brands: [] };
  const hasCarImg = new Set(VIMG.cars), hasBrandImg = new Set(VIMG.brands);
  const brandSlug = (b) => String(b).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const carArt = (v, veiled = false) => !veiled && hasCarImg.has(v.id)
    ? `<img class="car" src="assets/vehicles/${v.id}.webp" alt="${esc(v.name)}" loading="lazy" decoding="async" />` : silFor(v);
  const brandLogo = (v, veiled = false) => !veiled && v.brand && hasBrandImg.has(brandSlug(v.brand))
    ? `<img class="brand-logo" src="assets/brands/${brandSlug(v.brand)}.png" alt="${esc(v.brand)}" title="${esc(v.brand)}" loading="lazy" />`
    : !veiled && v.brand ? `<span class="brand-logo brand-mark" title="${esc(v.brand)}">${esc(v.brand)}</span>` : ""; // no logo image yet: a wordmark in the same spot
  const silFor = (v) => (/boomazoom|fan-e|nimbe|ragno/i.test(v.name) ? SIL.scooter : SIL[SIL_BY_CLASS[v.cls]] || SIL.truck);

  // Variants that share a model name (e.g. '65 / '67 Dominator, '20 / '80 Impaler, Ultimate Edition Cheetah) get a label that says how they differ.
  const baseName = (n) => n.replace(/^Ultimate Edition\s+/, "").replace(/\s*\(Ultimate Edition\)$/, "").replace(/^'\d\d\s+/, "").replace(/\s+Buggy$/, "");
  const fullYear = (yy) => (+yy <= 30 ? 2000 : 1900) + +yy;
  const siblings = new Map();
  for (const v of V) { const k = baseName(v.name); siblings.set(k, [...(siblings.get(k) || []), v]); }
  function variantNote(v) {
    if (/Ultimate Edition/.test(v.name)) return "Ultimate Edition bonus version";
    if ((siblings.get(baseName(v.name)) || []).filter((x) => !x.standout).length < 2) return "";
    const yr = (v.name.match(/^'(\d\d)\s/) || [])[1];
    if (/Buggy$/.test(v.name)) return `${fullYear(yr)} off-road buggy build`;
    return yr ? `${fullYear(yr)} model` : "Current-generation model";
  }

  const vf = { group: "All", q: "", brand: "", sort: "name", garage: false };
  const brands = [...new Set(V.map((v) => v.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  $("#veh-brand").innerHTML += brands.map((b) => `<option>${esc(b)}</option>`).join("");
  const vById = new Map(V.map((v) => [v.id, v]));
  const hueOf = (v) => [...(v.brand || v.cls)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);

  function renderChips() {
    const counts = { All: V.length };
    for (const v of V) counts[v.group] = (counts[v.group] || 0) + 1;
    $("#veh-chips").innerHTML = ["All", ...window.VEHICLE_GROUPS].map((g) =>
      `<button class="chip ${g === "Standout" ? "star" : ""}" aria-pressed="${vf.group === g}" data-group="${esc(g)}">${g === "Standout" ? "★ " : ""}${esc(g)} <b>${counts[g]}</b></button>`).join("");
  }
  const sortName = (n) => n.replace(/^Ultimate Edition\s+/, "").replace(/^'\d\d\s+/, "");
  function vehicleCard(v) {
    const owned = state.owned.includes(v.id), info = VINFO[v.name];
    const veiled = v.standout && !isRevealed(v);
    const yr = (v.name.match(/^'(\d\d)\s/) || [])[1];
    const name = yr ? v.name.slice(4) : v.name;
    const note = veiled ? "" : variantNote(v);
    const sp = info.stats?.[0]?.value, ac = info.stats?.[1]?.value;
    const quick = veiled ? "" : sp != null ? `<div class="quick"><span>Speed <b>${sp}</b></span><span>Accel <b>${ac}</b></span>${info.reg ? `<span>Reg. <b>$${info.reg.toLocaleString("en-US")}</b></span>` : ""}${info.spot ? '<span class="on-map">★ on map</span>' : ""}</div>` : `<div class="quick muted">${info.reg ? `<span>Reg. <b>$${info.reg.toLocaleString("en-US")}</b></span>` : "<span>Not rated yet</span>"}${info.spot ? '<span class="on-map">★ on map</span>' : ""}</div>`;
    return `<article class="vcard ${v.standout ? "standout" : ""} ${veiled ? "veiled" : ""}" style="--c:${GROUP_COLOR[v.group]};--art:hsl(${hueOf(v)} 85% 68%)">
      ${veiled ? "" : `<button class="card-open" data-veh-open="${v.id}" aria-label="Details for ${esc(v.name)}"></button>`}
      <div class="art ${!veiled && hasCarImg.has(v.id) ? "has-img" : ""}">${brandLogo(v, veiled)}${carArt(v, veiled)}${yr ? `<span class="yr ${brandLogo(v, veiled) ? "after-logo" : ""}">'${yr}</span>` : ""}</div>
      <button class="garage-btn" data-own="${v.id}" aria-pressed="${owned}" aria-label="${veiled ? "Standout vehicle" : esc(v.name)}: ${owned ? "remove from" : "add to"} my garage" title="${owned ? "In your garage" : "Add to my garage"}">${ICON.garage}</button>
      <div class="meta">
        <div class="name">${veiled ? "Hidden standout" : esc(name)}</div>
        <div class="brand">${veiled ? "Standout" : esc(v.brand || "Generic")}</div>
        <span class="cls">${esc(v.cls)}</span>${note ? `<span class="variant">${esc(note)}</span>` : ""}
        ${quick}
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
      (!q || matchAll(norm(`${v.name} ${v.brand} ${v.cls} ${v.group}`), qWords(q)) && (!v.standout || isRevealed(v) || matchAll(norm(`${v.cls} ${v.group}`), qWords(q)))));
    const key = { name: (v) => sortName(v.name), brand: (v) => (v.brand || "~") + sortName(v.name), cls: (v) => v.cls + sortName(v.name) }[vf.sort];
    list.sort((a, b) => key(a).localeCompare(key(b)));

    const order = ["Standout", ...window.VEHICLE_GROUPS.filter((g) => g !== "Standout")];
    let html = "";
    for (const g of order) {
      const items = list.filter((v) => v.group === g);
      if (!items.length) continue;
      if (g === "Standout" && vf.group === "All" && !state.reveal && !q) {
        html += `<div class="standout-banner"><div><strong>★ ${items.length} standout vehicles</strong>
          <span>One-off variants, hidden so you can discover them in-game. ${STANDOUTS.filter((v) => VINFO[v.name].spot).length} have a spot on the map.</span></div>
          <div class="sb-actions"><button class="btn small" data-group-jump="Standout">Peek one by one</button>
          <button class="btn small" data-standout-map>Show on map</button>
          <button class="btn small primary" data-reveal-all>Reveal all</button></div></div>`;
        continue;
      }
      html += `<div class="veh-group-title"><h2>${g === "Standout" ? "★ " : ""}${esc(g)}</h2><span>${items.length}</span></div>
        <div class="veh-grid-inner">${items.map(vehicleCard).join("")}</div>`;
    }
    const hiddenStandouts = q && !state.reveal ? V.filter((v) => v.standout && !revealed.has(v.id) && !list.includes(v) && matchAll(norm(`${v.name} ${v.brand}`), qWords(q)) && (vf.group === "All" || vf.group === "Standout")).length : 0;
    if (hiddenStandouts) html += `<div class="standout-banner"><div><strong>★ ${hiddenStandouts} hidden standout${hiddenStandouts > 1 ? "s" : ""} also match${hiddenStandouts > 1 ? "" : "es"}</strong>
      <span>Reveal standouts to see ${hiddenStandouts > 1 ? "them" : "it"}.</span></div><div class="sb-actions"><button class="btn small primary" data-reveal-all>Reveal all</button></div></div>`;
    $("#veh-grid").innerHTML = html;
    $("#veh-empty").hidden = list.length > 0 || hiddenStandouts > 0;
    const folded = vf.group === "All" && !state.reveal && !q ? list.filter((v) => v.standout).length : 0;
    $("#veh-summary").textContent = `Showing ${list.length - folded} of ${V.length} vehicles${folded ? ` (+${folded} hidden standouts)` : ""} · ${state.owned.length} in your garage · tap a card for details`;
  }

  // vehicle detail dialog
  const vdlg = $("#veh-dialog");
  let vdlgId = null;
  function vehicleDetailHtml(v) {
    const info = VINFO[v.name], owned = state.owned.includes(v.id), note = variantNote(v);
    const stats = info.stats
      ? `<dl class="stats">${info.stats.map((s) => `<div><dt>${s.label}</dt><dd><span class="bar"><i style="width:${(s.value ?? 0) * 10}%"></i></span><b>${s.value ?? "?"}</b></dd></div>`).join("")}</dl>
         <p class="fine">Ratings out of 10 from the in-game garage menu, as listed on ${info.statsSrc}.</p>`
      : `<p class="muted">Neither mygta.gg nor op.gg lists garage ratings for this one yet${/Boat|Speedboat|Yacht|Jet Ski|Kayak|Airboat|Plane|Jet|Helicopter|Construction|Bicycle/.test(v.cls) ? " — so far they only rate road vehicles, so most boats, aircraft and work machines have none" : ""}.</p>`;
    return `<header><div class="vd-art ${hasCarImg.has(v.id) ? "has-img" : ""}" style="--art:hsl(${hueOf(v)} 85% 68%)">${brandLogo(v)}${carArt(v)}</div>
        <div><p class="eyebrow">${v.standout ? "★ Standout · " : esc(v.group) + " · "}${esc(v.cls)}</p><h2 id="vd-title">${esc(v.name)}</h2>
        <p class="brand">${esc(v.brand || "Generic")}${note ? ` · <span class="variant">${esc(note)}</span>` : ""}</p></div>
        <button class="icon-btn" data-vd-close aria-label="Close">✕</button></header>
      <div class="vd-body">
        ${info.desc ? `<p class="desc">${esc(info.desc)}</p>` : ""}
        <h3>Performance</h3>${stats}
        <h3>Where to find it</h3><p>${info.where ? esc(info.where) : `No fixed spawn or purchase location has been published yet${/Boat|Speedboat|Yacht|Jet Ski|Kayak|Airboat|Plane|Jet|Helicopter/.test(v.cls) ? "." : " — keep an eye out for it in traffic."}`}</p>
        <h3>Money</h3>${info.street || info.reg
          ? `<dl class="money">${info.reg ? `<div><dt>Registration cost</dt><dd>$${info.reg.toLocaleString("en-US")}</dd></div>` : ""}${info.street ? `<div><dt>Sells for when stolen</dt><dd>$${info.street.toLocaleString("en-US")}</dd></div>` : ""}</dl>
             <p class="fine">From op.gg, which marks these as not yet confirmed by a second source. Dealership prices aren't published yet.</p>`
          : `<p class="muted">No registration cost, sell value or dealership price has been published for this one yet.</p>`}
      </div>
      <footer>
        ${info.spot ? `<button class="btn" data-vd-map="${v.id}">Show on map</button>` : ""}
        <button class="btn ${owned ? "" : "primary"}" data-vd-own="${v.id}">${owned ? "In my garage ✓ (remove)" : "Add to my garage"}</button>
      </footer>`;
  }
  function openVehicle(id) {
    const v = vById.get(id); if (!v) return;
    if (v.standout && !isRevealed(v)) { revealed.add(v.id); refreshStandouts(); }
    vdlgId = id;
    $("#veh-dialog-inner").innerHTML = vehicleDetailHtml(v);
    if (!vdlg.open) vdlg.showModal();
  }
  vdlg.addEventListener("click", (e) => {
    if (e.target === vdlg || e.target.closest("[data-vd-close]")) return vdlg.close();
    const own = e.target.closest("[data-vd-own]");
    if (own) { toggleOwned(own.dataset.vdOwn); openVehicle(own.dataset.vdOwn); renderVehicles(); return; }
    const mapBtn = e.target.closest("[data-vd-map]");
    if (mapBtn) { const v = vById.get(mapBtn.dataset.vdMap); vdlg.close(); whenMapShown(() => focusMarker(standoutKey(v), 0.75 + ZO)); }
  });

  function toggleOwned(id) {
    const has = state.owned.includes(id);
    state.owned = has ? state.owned.filter((x) => x !== id) : [...state.owned, id]; save();
    toast(has ? "Removed from your garage" : "Added to your garage", 1200);
    return !has;
  }
  function refreshStandouts() {
    STANDOUTS.forEach(addStandoutMarker); layoutClusters();
    const list = $("[data-standout-list]"); if (list) list.innerHTML = standoutRows();
    const t = $("[data-reveal-toggle]"); if (t) { t.textContent = state.reveal ? "Hide names" : "Reveal names"; t.setAttribute("aria-pressed", String(state.reveal)); }
    revealBtn.setAttribute("aria-pressed", String(state.reveal));
    applySearch(); renderVehicles();
  }
  function setReveal(on) { state.reveal = on; if (!on) revealed.clear(); save(); refreshStandouts(); }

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
  revealBtn.addEventListener("click", () => setReveal(!state.reveal));
  $("#veh-grid").addEventListener("click", (e) => {
    if (e.target.closest("[data-reveal-all]")) return setReveal(true);
    if (e.target.closest("[data-standout-map]")) { setVisible("standouts", true); whenMapShown(() => { map.flyToBounds(L.latLngBounds(STANDOUTS.filter((v) => VINFO[v.name].spot).map((v) => ll(VINFO[v.name].spot.pos))).pad(0.15), { duration: 0.8 }); }); return; }
    const gj = e.target.closest("[data-group-jump]");
    if (gj) { location.hash = `#/vehicles/${encodeURIComponent(gj.dataset.groupJump)}`; return; }
    const r = e.target.closest("[data-reveal]");
    if (r) { revealed.add(r.dataset.reveal); refreshStandouts(); return; }
    const o = e.target.closest("[data-own]");
    if (o) {
      const id = o.dataset.own, now = toggleOwned(id);
      const v = vById.get(id); if (v.standout) addStandoutMarker(v);
      if (vf.garage) renderVehicles();
      else { o.setAttribute("aria-pressed", String(now)); $("#veh-summary").textContent = $("#veh-summary").textContent.replace(/\d+ in your garage/, `${state.owned.length} in your garage`); }
      return;
    }
    const open = e.target.closest("[data-veh-open]");
    if (open) openVehicle(open.dataset.vehOpen);
  });

  // ---------------------------------------------------------------- routing
  let current = null;
  function route() {
    const [, view = "map", arg] = (location.hash || "#/map").split("/");
    const v = ["vehicles", "credits"].includes(view) ? view : "map";
    if (v !== current) {
      current = v;
      if (v !== "map") map.closePopup();
      $("#view-map").hidden = v !== "map";
      $("#view-vehicles").hidden = v !== "vehicles";
      $("#view-credits").hidden = v !== "credits";
      $$(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); on ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"); });
      if (v === "map") setTimeout(() => map.invalidateSize(), 0);
      document.title = v === "map" ? "Leonida Atlas — Spoiler-free GTA VI Map & Vehicles" : v === "credits" ? "Sources · Leonida Atlas" : "Vehicles · Leonida Atlas";
    }
    if (v === "map" && arg) { const id = decodeURIComponent(arg); setTimeout(() => focusMarker(id), 150); }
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
  about.addEventListener("click", (e) => { if (e.target.closest("[data-close-about]")) about.close(); });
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

  // ---------------------------------------------------------------- accounts (optional cloud copy of progress)
  // Progress always lives in this browser (localStorage). Signing in (Firebase Auth) also keeps a copy in
  // Firestore at users/{uid}, so it follows you to other devices. data/cloud-config.js switches it on.
  const acct = $("#account"), acctBtn = $("#account-btn");
  const CLOUD = window.CLOUD_CONFIG;
  let fb = null, user = null, pushTimer = null;
  const FB = "https://www.gstatic.com/firebasejs/11.0.2/";
  const setAcctMsg = (msg, bad = false) => { const m = $("#acct-msg"); m.textContent = msg; m.classList.toggle("bad", bad); };
  const authError = (e) => ({
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/missing-password": "Enter a password.",
    "auth/weak-password": "Use at least 6 characters for the password.",
    "auth/email-already-in-use": "There's already an account with that email — sign in instead.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/too-many-requests": "Too many tries — wait a minute and try again.",
    "auth/popup-closed-by-user": "The Google window was closed before signing in.",
    "auth/network-request-failed": "Can't reach the sign-in service — check your connection.",
  })[e?.code] || "Something went wrong — try again.";
  // Combine two saves: everything ticked or added on either side is kept (so nothing found is ever lost).
  function mergeStates(a, b) {
    const out = sanitizeState(a);
    for (const [k, v] of Object.entries(b.found || {})) out.found[k] = [...new Set([...(out.found[k] || []), ...v])].sort((x, y) => x - y);
    for (const [k, v] of Object.entries(b.pins || {})) if (!out.pins[k]) out.pins[k] = v;
    out.owned = [...new Set([...out.owned, ...(b.owned || [])])];
    const ids = new Set(out.custom.map((c) => c.id));
    for (const c of b.custom || []) if (!ids.has(c.id)) out.custom.push(c);
    return out;
  }
  const progressOnly = (s) => JSON.stringify([s.found, s.pins, s.owned, s.custom]);
  async function pushNow() {
    if (!fb || !user) return;
    clearTimeout(pushTimer); pushTimer = null;
    try {
      await fb.setDoc(fb.doc(fb.db, "users", user.uid), { state: JSON.stringify({ ...state, syncedUid: "" }), updatedAt: state.updatedAt });
      setAcctStatus("Saved to your account");
    } catch { setAcctStatus("Couldn't reach the cloud — progress is still saved in this browser", true); }
  }
  cloudPush = () => { if (fb && user) { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 1500); } };
  // Pull the account's copy and reconcile it with this browser's.
  async function syncFromCloud() {
    if (!fb || !user) return;
    let remote = null;
    try {
      const snap = await fb.getDoc(fb.doc(fb.db, "users", user.uid));
      if (snap.exists()) remote = sanitizeState(JSON.parse(snap.data().state));
    } catch { setAcctStatus("Couldn't reach the cloud — progress is still saved in this browser", true); return; }
    const before = progressOnly(state);
    let next;
    if (!remote) next = state;                                   // new account: upload this browser's progress
    else if (state.syncedUid !== user.uid) next = mergeStates(state, remote); // first sign-in here: combine both
    else if (remote.updatedAt > state.updatedAt) next = { ...remote, hidden: state.hidden, collapsed: state.collapsed, reveal: state.reveal };
    else next = state;                                           // this browser is newer
    next.syncedUid = user.uid;
    const changed = progressOnly(next) !== before;
    state = next;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
    if (!remote || progressOnly(remote) !== progressOnly(state)) await pushNow(); else setAcctStatus("Saved to your account");
    if (changed) { toast("Loaded your progress from your account"); setTimeout(() => location.reload(), 900); }
  }
  function setAcctStatus(msg, bad = false) { const s = $("#acct-status"); if (s) { s.textContent = msg; s.classList.toggle("bad", bad); } }
  function renderAccount() {
    const signedIn = !!user;
    acctBtn.classList.toggle("signed-in", signedIn);
    acctBtn.title = signedIn ? `Signed in as ${user.email || "you"}` : "Sign in to save progress to an account";
    $("#acct-label").textContent = signedIn ? "Account" : "Sign in";
    $("#acct-out").hidden = signedIn; $("#acct-in").hidden = !signedIn;
    if (signedIn) $("#acct-email").textContent = user.email || "Google account";
  }
  async function startCloud() {
    if (!CLOUD || fb) return !!fb;
    try {
      const [app, auth, store] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
      const a = app.initializeApp(CLOUD), au = auth.getAuth(a);
      fb = { ...auth, ...store, auth: au, db: store.getFirestore(a) };
      auth.onAuthStateChanged(au, (u) => { user = u; renderAccount(); if (u) syncFromCloud(); });
      return true;
    } catch { return false; }
  }
  acctBtn.addEventListener("click", async () => {
    setAcctMsg("");
    $("#acct-off").hidden = !!CLOUD; $("#acct-forms").hidden = !CLOUD;
    renderAccount(); acct.showModal();
    if (CLOUD && !(await startCloud())) setAcctMsg("Couldn't load the sign-in service — check your connection.", true);
  });
  acct.addEventListener("click", (e) => { if (e.target === acct || e.target.closest("[data-close-account]")) acct.close(); });
  $$("[data-acct-tab]").forEach((b) => b.addEventListener("click", () => {
    const up = b.dataset.acctTab === "up";
    $$("[data-acct-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    $("#acct-submit").textContent = up ? "Create account" : "Sign in";
    $("#acct-pass").autocomplete = up ? "new-password" : "current-password";
    $("#acct-form").dataset.mode = up ? "up" : "in"; setAcctMsg("");
  }));
  $("#acct-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!(await startCloud())) return setAcctMsg("Couldn't load the sign-in service — check your connection.", true);
    const email = $("#acct-user").value.trim(), pass = $("#acct-pass").value, up = e.target.dataset.mode === "up";
    setAcctMsg(up ? "Creating your account…" : "Signing in…");
    try {
      await (up ? fb.createUserWithEmailAndPassword : fb.signInWithEmailAndPassword)(fb.auth, email, pass);
      $("#acct-pass").value = ""; setAcctMsg(up ? "Account created — your progress is now saved to it." : "Signed in.");
    } catch (err) { setAcctMsg(authError(err), true); }
  });
  $("#acct-google").addEventListener("click", async () => {
    if (!(await startCloud())) return setAcctMsg("Couldn't load the sign-in service — check your connection.", true);
    try { await fb.signInWithPopup(fb.auth, new fb.GoogleAuthProvider()); setAcctMsg("Signed in."); }
    catch (err) { setAcctMsg(authError(err), true); }
  });
  $("#acct-reset").addEventListener("click", async () => {
    const email = $("#acct-user").value.trim();
    if (!email) return setAcctMsg("Type your email above first, then tap “Forgot password?”.", true);
    if (!(await startCloud())) return;
    try { await fb.sendPasswordResetEmail(fb.auth, email); setAcctMsg("If that email has an account, a reset link is on its way."); }
    catch (err) { setAcctMsg(authError(err), true); }
  });
  $("#acct-signout").addEventListener("click", async () => {
    if (pushTimer) await pushNow();
    await fb.signOut(fb.auth); setAcctStatus("");
    toast("Signed out — your progress stays saved in this browser");
  });
  // Already signed in on this device? Restore the session quietly in the background.
  if (CLOUD) setTimeout(startCloud, 1200);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && pushTimer) pushNow(); else if (document.visibilityState === "visible" && user) syncFromCloud(); });

  // ---------------------------------------------------------------- boot
  renderSidebar();
  updateProgress();
  renderChips();
  renderVehicles();
  syncZoomClass();
  route();
})();
