// Sanity-checks the data files before deploying. Run: node tools/check-data.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["places", "collectibles", "vehicles", "vehicle-info"]) {
  vm.runInContext(readFileSync(new URL(`../data/${f}.js`, import.meta.url), "utf8"), ctx, { filename: `${f}.js` });
}
const { PLACES, COLLECTIBLE_GROUPS, VEHICLES, MAP_INFO } = ctx.window;
const errors = [];
const ids = new Set();
const inBounds = ([x, y]) => x >= 0 && x <= MAP_INFO.width && y >= 0 && y <= MAP_INFO.height;

for (const kind of ["regions", "counties", "neighbourhoods", "places"]) {
  for (const p of PLACES[kind]) {
    if (ids.has(p.id)) errors.push(`duplicate place id ${p.id}`);
    ids.add(p.id);
    if (!Array.isArray(p.pos) || !inBounds(p.pos)) errors.push(`bad pos for ${p.id}`);
    if (p.region && !PLACES.regions.some((r) => r.id === p.region)) errors.push(`unknown region ${p.region} on ${p.id}`);
  }
}
let items = 0;
for (const g of COLLECTIBLE_GROUPS) for (const s of g.sets) {
  if (ids.has(s.id)) errors.push(`duplicate id ${s.id}`);
  ids.add(s.id);
  items += s.count;
  for (const [n, spot] of Object.entries(s.spots || {})) {
    if (+n < 1 || +n > s.count) errors.push(`${s.id}: spot #${n} out of range`);
    if (!spot || !Array.isArray(spot.pos) || !inBounds(spot.pos)) errors.push(`${s.id}: spot #${n} bad pos`);
    if (!["area", "feature", "approx"].includes(spot?.acc)) errors.push(`${s.id}: spot #${n} bad acc`);
    if (!spot?.area || !spot?.hint || !spot?.src) errors.push(`${s.id}: spot #${n} missing area/hint/src`);
  }
}
const vids = new Set();
for (const v of VEHICLES) { if (!ctx.window.VEHICLE_INFO?.[v.name]) errors.push(`no vehicle info: ${v.name}`); if (vids.has(v.id)) errors.push(`duplicate vehicle ${v.id}`); vids.add(v.id); if (!v.cls) errors.push(`no class: ${v.name}`); }

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`OK — ${ids.size} places/sets, ${items} collectibles, ${VEHICLES.length} vehicles`);
