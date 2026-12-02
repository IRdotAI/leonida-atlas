/*
 * Collectible sets — spoiler-free names & counts (community-tracked; may change with patches).
 * Set list/counts: the gtaweb.eu GTA VI map category list (checked 2026-12-02).
 *
 * spots: { n: { pos: [x, y], area, acc, name, hint, src } } — map units on the official map grid (1460 × 2000)
 *   acc "area"  = pinned in the named neighbourhood/town printed on the official map; the exact
 *                 in-game spot is described by the hint (guides publish descriptions, not coordinates)
 *   acc "exact" = verified exact spot
 *   hint         = short location hint in our own words
 *   src          = guide the hint comes from
 * Items without spots can still be pinned by players ("Pin" in the sidebar) — saved locally.
 */
(function () {
  const PPX = "PowerPyx (cross-checked with LeonidaInfo)";
  const flamingos = {
    1:  { pos: [452, 735], area: "Port Gellhorn", acc: "area", name: "Sammy Woodsworth (White)", hint: "Inside a small detached garage — on a cabinet to the left." },
    2:  { pos: [835, 1650], area: "Key Lento", acc: "area", name: "Jude Flores (White)", hint: "On the patio of apartment #13." },
    3:  { pos: [960, 1052], area: "Little Cuba", acc: "area", name: "Charlie Spears (White)", hint: "In the fridge in the kitchen of the blue house." },
    4:  { pos: [915, 1288], area: "Southside", acc: "area", name: "Bill Norton (White)", hint: "On the brick archway of the E-Z Kwik's second-floor balcony." },
    5:  { pos: [950, 780], area: "Belville", acc: "area", name: "Thunder Lee (White)", hint: "On a bench in the baseball field dugout." },
    6:  { pos: [860, 986], area: "Balsero", acc: "area", name: "Julian Hall (White)", hint: "On the microwave in the petrol station break room." },
    7:  { pos: [972, 804], area: "Belville", acc: "area", name: "Angel Cienfuegos (Silver)", hint: "On a cabinet in the garage of the house with a green flag outside." },
    8:  { pos: [660, 1772], area: "Abismo Key", acc: "area", name: "Angel Cienfuegos (Pink)", hint: "On a fence post on the decking behind the beach houses." },
    9:  { pos: [702, 930], area: "Buckskin Swamp", acc: "area", name: "Angel Cienfuegos (Blue)", hint: "On the microwave in a petrol station staff room (locked)." },
    10: { pos: [620, 1395], area: "Watson Bay", acc: "area", name: "Elias Delgado (Silver)", hint: "On a workbench in the garage beside JD's Fabrication." },
    11: { pos: [1255, 1032], area: "Ocean Beach", acc: "area", name: "Elias Delgado (Pink)", hint: "Under a couch in the back alley of a yellow condo building." },
    12: { pos: [675, 828], area: "Emerald Springs", acc: "area", name: "Elias Delgado (Blue)", hint: "On the railing of a small hut built out over the river." },
    13: { pos: [560, 424], area: "Grayson", acc: "area", name: "Harold Toye (Silver)", hint: "Under a rocking chair below a flag, beside a wooden house." },
    14: { pos: [1150, 660], area: "Vinewood Beach", acc: "area", name: "Harold Toye (Pink)", hint: "On a shelf in a small garage by a pink house at the island's south end." },
    15: { pos: [968, 1266], area: "Peacock Bay", acc: "area", name: "Harold Toye (Blue)", hint: "Under a folding chair beside a garage marked “Keep Clear”." },
    16: { pos: [430, 700], area: "Port Gellhorn", acc: "area", name: "Julian Cruz (Bronze)", hint: "On a bookshelf inside a mobile home (locked)." },
    17: { pos: [640, 1420], area: "Watson Bay", acc: "area", name: "Julian Cruz (Silver)", hint: "On the back balcony of a shops building — up the scaffolding stairs." },
    18: { pos: [972, 1078], area: "Little Cuba", acc: "area", name: "Julian Cruz (Gold)", hint: "Spire Theatre — small north office off the long hallway." },
    19: { pos: [650, 675], area: "Frogswater", acc: "area", name: "Mateo Caballero (Bronze)", hint: "In batting cage #2, next to the mini-golf." },
    20: { pos: [996, 918], area: "La Perle", acc: "area", name: "Mateo Caballero (Silver)", hint: "Bedroom of the house just north of the pawn shop's Ammu-Nation." },
    21: { pos: [612, 1420], area: "Watson Bay", acc: "area", name: "Mateo Caballero (Gold)", hint: "Top of the water tower, in the eagle's nest — two ladders up." },
    22: { pos: [424, 1042], area: "Capri", acc: "area", name: "Ulysses Whitlock (Bronze)", hint: "Small building tucked behind the seafood restaurant." },
    23: { pos: [988, 1178], area: "Tequesta", acc: "area", name: "Ulysses Whitlock (Silver)", hint: "Helipad rooftop east of the gym — lift up, then the spiral stairs." },
    24: { pos: [806, 702], area: "Ambrosia", acc: "area", name: "Ulysses Whitlock (Gold)", hint: "Top of the radio tower overlooking the baseball field." },
  };
  for (const s of Object.values(flamingos)) s.src = PPX;

  window.COLLECTIBLE_GROUPS = [
    {
      id: "cards", name: "Collectible Cards", sets: [
        { id: "vc-flamingos", name: "Vice City Flamingos", count: 24, color: "#ff4f8b", spots: flamingos },
        { id: "vc-narcos", name: "Vice City Narcos", count: 24, color: "#22c55e" },
        { id: "vc-manatees", name: "Vice City Manatees", count: 24, color: "#3b82f6" },
        { id: "vc-cdf", name: "Vice City Club de Fútbol", count: 30, color: "#f97316" },
        { id: "lc-swingers", name: "Liberty City Swingers", count: 24, color: "#a855f7" },
        { id: "lc-penetrators", name: "Liberty City Penetrators", count: 24, color: "#06b6d4" },
        { id: "lc-wrath", name: "Liberty City Wrath", count: 24, color: "#8b5cf6" },
        { id: "ls-corkers", name: "Los Santos Corkers", count: 24, color: "#84cc16" },
        { id: "ls-panic", name: "Los Santos Panic", count: 24, color: "#f9a8d4" },
        { id: "ls-pounders", name: "Los Santos Pounders", count: 24, color: "#14b8a6" },
        { id: "backyard-wrestling", name: "Backyard Wrestling", count: 12, color: "#c4b5fd" },
        { id: "delights-dancers", name: "Delights Dancers", count: 18, color: "#fde68a" },
        { id: "jack-of-hearts", name: "Jack of Hearts Dancers", count: 36, color: "#dc2626" },
        { id: "nine1nine", name: "Nine1Nine Dancers", count: 36, color: "#4ade80" },
        { id: "legends-ratface", name: "The Legends of Ratface", count: 36, color: "#9ca3af" },
        { id: "right-wing", name: "Right Wing: America's Hero", count: 36, color: "#1d4ed8" },
        { id: "ed-comics", name: "ED Comics Universe", count: 36, color: "#eab308" },
      ],
    },
    {
      id: "waink", name: "WAiNK Locations", sets: [
        { id: "waink-landmarks", name: "WAiNK Landmarks", count: 31, color: "#fb7185" },
        { id: "waink-curiosities", name: "WAiNK Curiosities", count: 35, color: "#f472b6" },
        { id: "waink-sculptures", name: "WAiNK Sculptures", count: 23, color: "#e879f9" },
        { id: "peewees-billboards", name: "Peewees Billboards", count: 4, color: "#fbbf24" },
        { id: "no-flusher-tags", name: "No Flusher Tags", count: 10, color: "#a3e635" },
      ],
    },
    {
      id: "exploration", name: "Exploration", sets: [
        { id: "kentons-treasures", name: "Kenton's Treasures", count: 8, color: "#f59e0b" },
        { id: "underwater", name: "Underwater Discoveries", count: 33, color: "#38bdf8" },
        { id: "ahol-street-art", name: "AHOL Street Art", count: 112, color: "#f43f5e" },
      ],
    },
  ];
})();
