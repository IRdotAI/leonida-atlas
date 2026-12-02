// Generates assets/leonida.svg — an original, illustrative (not-to-scale) map of the State of Leonida.
// Run: node tools/build-map.mjs
// All shapes are hand-placed approximations; nothing is traced from Rockstar or third-party map art.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const W = 1000, H = 1200;

// Seeded RNG so the coastline is stable between builds
let seed = 1986;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Add organic wiggle by subdividing segments with perpendicular jitter
function roughen(pts, amp = 7, steps = 3, closed = true) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    out.push([x1, y1]);
    for (let s = 1; s < steps; s++) {
      const t = s / steps, j = (rnd() - 0.5) * 2 * amp;
      out.push([x1 + dx * t + nx * j, y1 + dy * t + ny * j]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

// Catmull-Rom spline -> cubic Bezier path
function smooth(pts, closed = true) {
  const n = pts.length, p = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${p(0)[0].toFixed(1)},${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + (closed ? "Z" : "");
}
const blob = (cx, cy, rx, ry, k = 10, wob = 0.18) => {
  const pts = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2, r = 1 + (rnd() - 0.5) * 2 * wob;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return smooth(pts);
};

const mainland = roughen([
  [30, 120], [120, 100], [250, 96], [380, 82], [520, 70], [660, 72], [800, 78], [900, 95],
  [932, 150], [918, 240], [906, 330], [896, 420], [889, 510], [881, 600], [874, 690], [871, 770],
  [866, 850], [846, 922], [800, 975], [745, 1005], [690, 1016], [650, 1001],
  [620, 962], [585, 932], [540, 906], [496, 882], [470, 842], [455, 790], [440, 730], [420, 670],
  [395, 610], [365, 550], [335, 490], [300, 432], [260, 382], [215, 347], [165, 327], [110, 312],
  [60, 292], [26, 242], [18, 170],
], 8, 3);

const oceanBeach = roughen([[884, 742], [896, 740], [905, 800], [903, 880], [894, 935], [884, 932], [888, 860], [889, 800]], 2, 2);
const bayIslands = [blob(853, 868, 9, 6, 7), blob(846, 893, 7, 5, 7), blob(858, 905, 6, 4, 6)];

// Leonida Keys: island chain along an arc
const keys = [];
const keyPath = [];
for (let i = 0; i < 16; i++) {
  const t = i / 15;
  const x = 720 - t * 390, y = 1040 + Math.sin(t * Math.PI * 0.9) * 70 + t * 40;
  keyPath.push([x, y]);
  const size = i % 4 === 0 ? 18 : 9 + rnd() * 7;
  keys.push(blob(x, y, size * 1.6, size * 0.6, 8, 0.25));
}

const lake = blob(705, 640, 58, 46, 12, 0.12);

const regions = {
  kalaga: blob(560, 200, 200, 105, 12, 0.15),
  gellhorn: blob(170, 250, 150, 85, 10, 0.18),
  ambrosia: blob(640, 580, 170, 140, 12, 0.15),
  grassrivers: blob(610, 850, 175, 115, 12, 0.18),
  vice: blob(835, 840, 70, 120, 10, 0.12),
};

const cityBlock = smooth(roughen([[800, 720], [868, 712], [872, 800], [866, 880], [838, 945], [790, 960], [780, 880], [790, 790]], 4, 2));

const road = (pts) => smooth(roughen(pts, 4, 2, false), false);
const roads = [
  [[870, 140], [860, 300], [850, 480], [845, 640], [835, 760], [825, 900]],          // east coast highway
  [[90, 230], [250, 215], [420, 190], [560, 200], [700, 170], [850, 150]],           // northern corridor
  [[560, 200], [590, 330], [620, 460], [640, 560], [660, 700], [700, 800], [790, 830]], // central spine
  [[470, 830], [580, 845], [700, 845], [810, 850]],                                  // cross-wetland highway
  [[350, 520], [470, 560], [620, 570]],                                              // west link
];

const label = (x, y, t, s = 12, w = 600, o = 0.55) =>
  `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="#0e2733" fill-opacity="${o}" text-anchor="middle" letter-spacing="2">${t}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Segoe UI, Roboto, Helvetica, Arial, sans-serif">
<defs>
  <radialGradient id="sea" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#2f9fbf"/><stop offset=".6" stop-color="#1c6f93"/><stop offset="1" stop-color="#14597a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fc48a"/><stop offset=".55" stop-color="#b4d495"/><stop offset="1" stop-color="#d9d9a3"/>
  </linearGradient>
  <pattern id="waves" width="40" height="22" patternUnits="userSpaceOnUse">
    <path d="M0 11 q10 -6 20 0 t20 0" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="1.2"/>
  </pattern>
  <pattern id="trees" width="16" height="16" patternUnits="userSpaceOnUse">
    <circle cx="4" cy="5" r="3" fill="#2f6b3a" fill-opacity=".35"/><circle cx="12" cy="12" r="2.6" fill="#2f6b3a" fill-opacity=".3"/>
  </pattern>
  <pattern id="marsh" width="18" height="10" patternUnits="userSpaceOnUse">
    <path d="M2 6 h6 M10 2 h5" stroke="#3f7d6b" stroke-opacity=".45" stroke-width="1.3" stroke-linecap="round"/>
  </pattern>
  <pattern id="fields" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
    <rect width="7" height="14" fill="#c9b76a" fill-opacity=".22"/>
  </pattern>
  <pattern id="grid" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
    <rect width="7" height="7" fill="#f4efe6" fill-opacity=".9"/>
  </pattern>
  <radialGradient id="fadeG" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="fadeMask"><rect width="${W}" height="${H}" fill="url(#fadeG)"/></mask>
  <clipPath id="landClip"><path d="${smooth(mainland)}"/></clipPath>
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#06202e" flood-opacity=".45"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#14597a"/><rect width="${W}" height="${H}" fill="url(#sea)"/>
<rect x="40" y="40" width="${W-80}" height="${H-80}" fill="url(#waves)" mask="url(#fadeMask)"/>
<!-- shallow-water halo -->
<path d="${smooth(mainland)}" fill="none" stroke="#7fd3e0" stroke-opacity=".35" stroke-width="26" stroke-linejoin="round"/>
${keys.map((k) => `<path d="${k}" fill="none" stroke="#7fd3e0" stroke-opacity=".35" stroke-width="12"/>`).join("")}
<path d="${smooth(mainland)}" fill="url(#land)" stroke="#f3e6bf" stroke-width="3" filter="url(#shadow)"/>
<g clip-path="url(#landClip)">
  <path d="${regions.kalaga}" fill="#3f8a4c" fill-opacity=".35"/><path d="${regions.kalaga}" fill="url(#trees)"/>
  <path d="${regions.gellhorn}" fill="#d8c48a" fill-opacity=".35"/>
  <path d="${regions.ambrosia}" fill="url(#fields)"/><path d="${regions.ambrosia}" fill="#cbb66a" fill-opacity=".18"/>
  <path d="${regions.grassrivers}" fill="#5f9e86" fill-opacity=".4"/><path d="${regions.grassrivers}" fill="url(#marsh)"/>
  <path d="${regions.vice}" fill="#e9b8c8" fill-opacity=".3"/>
  <path d="${cityBlock}" fill="#e8ddd0"/><path d="${cityBlock}" fill="url(#grid)" opacity=".7"/>
  ${[...Array(9)].map((_, i) => `<path d="M${300 + i * 60},${560 + (i % 3) * 30} q20 -40 50 -10" stroke="#4a8fb1" stroke-opacity=".5" stroke-width="2" fill="none"/>`).join("")}
  <path d="M520,660 C600,720 640,800 700,880" stroke="#4a8fb1" stroke-opacity=".45" stroke-width="3" fill="none"/>
  ${[...Array(14)].map((_, i) => { const x = 420 + i * 22, y = 205 + Math.sin(i) * 25; return `<path d="M${x - 9},${y + 7} L${x},${y - 9} L${x + 9},${y + 7}Z" fill="#5c6b55" fill-opacity=".35"/>`; }).join("")}
</g>
<path d="${lake}" fill="#3aa3c4" stroke="#bfe7ef" stroke-width="2"/>
<path d="${smooth(oceanBeach)}" fill="#f4e6c0" stroke="#fff3d6" stroke-width="1.5"/>
<path d="${smooth(oceanBeach)}" fill="url(#grid)" opacity=".5"/>
${bayIslands.map((b) => `<path d="${b}" fill="#d8e6b0" stroke="#f4e6c0" stroke-width="1.5"/>`).join("")}
<!-- causeways to the barrier island -->
<path d="M866,780 L886,782 M866,830 L888,832 M862,880 L890,884" stroke="#f8f3ea" stroke-width="2.5" stroke-opacity=".85"/>
<!-- overseas highway -->
<path d="${smooth(keyPath, false)}" fill="none" stroke="#f8f3ea" stroke-width="2" stroke-opacity=".7" stroke-dasharray="1 0"/>
${keys.map((k) => `<path d="${k}" fill="#e7dfa8" stroke="#f6ecc6" stroke-width="1.5"/>`).join("")}
${roads.map((r) => `<path d="${road(r)}" fill="none" stroke="#fff6e5" stroke-width="5" stroke-opacity=".55" stroke-linecap="round"/><path d="${road(r)}" fill="none" stroke="#e7a64d" stroke-width="2" stroke-opacity=".8" stroke-linecap="round"/>`).join("")}
${label(150, 460, "GULF", 18, 700, 0.25)}${label(955, 520, "OCEAN", 18, 700, 0.25).replace('text-anchor="middle"', 'text-anchor="middle" transform="rotate(90 955 520)"')}
${label(500, 1185, "ILLUSTRATIVE MAP · NOT TO SCALE", 10, 600, 0.35)}
</svg>
`;

const out = fileURLToPath(new URL("../assets/leonida.svg", import.meta.url));
writeFileSync(out, svg);
console.log("wrote", out, (svg.length / 1024).toFixed(1) + " KB");
