/*
 * Places — spoiler-free. Coordinates are [x, y] on the 1000×1200 illustrative map (assets/leonida.svg).
 * status:
 *   "official"   – named by Rockstar in official marketing (regions)
 *   "seen"       – visible/named in trailers & screenshots
 *   "approx"     – general area placement; exact in-game spot may differ
 * Descriptions stick to geography & vibe only — no story, missions or characters.
 */
window.PLACES = {
  regions: [
    { id: "vice-city", name: "Vice City", pos: [826, 840], zoom: 1, status: "official",
      desc: "Leonida's neon-soaked metropolis on the east coast — art-deco beachfront, high-rises, a busy port and nightlife that never really stops." },
    { id: "leonida-keys", name: "Leonida Keys", pos: [540, 1110], zoom: 0.5, status: "official",
      desc: "A chain of sun-bleached islands strung together by a long overseas highway. Boats, bars, fishing and turquoise shallows." },
    { id: "grassrivers", name: "Grassrivers", pos: [600, 860], zoom: 0.5, status: "official",
      desc: "Sprawling subtropical wetlands of sawgrass, mangroves and slow water. Airboat country — watch the waterline." },
    { id: "port-gellhorn", name: "Port Gellhorn", pos: [170, 255], zoom: 0.5, status: "official",
      desc: "A faded Gulf-coast resort town out on the panhandle: motels, a long pier and a beach that's seen better days." },
    { id: "ambrosia", name: "Ambrosia", pos: [620, 580], zoom: 0.5, status: "official",
      desc: "Leonida's agricultural heartland around the big inland lake — sugar fields, industry and small-town backroads." },
    { id: "mount-kalaga", name: "Mount Kalaga National Park", pos: [560, 195], zoom: 0.5, status: "official",
      desc: "The wild north: forested ridges, trails, rivers and campgrounds. The best place in Leonida to get off the grid." },
  ],

  districts: [
    { id: "ocean-beach", name: "Ocean Beach", pos: [894, 830], status: "seen",
      desc: "The barrier-island strip of pastel art-deco hotels, palm-lined promenade and packed sand." },
    { id: "downtown", name: "Downtown Vice City", pos: [838, 800], status: "approx",
      desc: "Glass towers and the city's financial core, set back from the bay." },
    { id: "little-cuba", name: "Little Cuba", pos: [810, 860], status: "seen",
      desc: "Colourful streets, cafés and murals — the cultural heart of the city." },
    { id: "vc-port", name: "Port of Vice City", pos: [848, 905], status: "seen",
      desc: "Cranes, container stacks and cruise terminals on the bay." },
    { id: "vc-airport", name: "Vice City Airport", pos: [800, 760], status: "approx",
      desc: "The main international gateway into Leonida, on the city's west side." },
    { id: "vc-marina", name: "Bayside Marina", pos: [862, 760], status: "approx",
      desc: "Slips full of speedboats and yachts facing Ocean Beach across the water." },
  ],

  poi: [
    { id: "overseas-hwy", name: "Overseas Highway", pos: [650, 1075], region: "leonida-keys", status: "seen",
      desc: "The long bridge-hopping road out over the Keys. Great at sunset." },
    { id: "keys-marina", name: "Keys Marina & Bait Shop", pos: [470, 1135], region: "leonida-keys", status: "approx",
      desc: "Boat rentals, fishing charters and cold drinks at the end of the line." },
    { id: "airboat-launch", name: "Airboat Launch", pos: [545, 815], region: "grassrivers", status: "approx",
      desc: "Jumping-off point for airboat runs into the sawgrass." },
    { id: "cross-wetland", name: "Cross-Wetland Highway", pos: [660, 846], region: "grassrivers", status: "approx",
      desc: "The arrow-straight highway cutting across Grassrivers toward Vice City." },
    { id: "mangrove-coast", name: "Mangrove Coast", pos: [520, 900], region: "grassrivers", status: "approx",
      desc: "Tangled mangrove channels where the wetlands meet the sea." },
    { id: "gellhorn-pier", name: "Port Gellhorn Pier", pos: [120, 305], region: "port-gellhorn", status: "approx",
      desc: "A weathered fishing pier stretching into the Gulf." },
    { id: "gellhorn-strip", name: "Motel Strip", pos: [210, 300], region: "port-gellhorn", status: "approx",
      desc: "A row of neon motel signs along the coast road." },
    { id: "sugar-mill", name: "Sugar Mill", pos: [600, 545], region: "ambrosia", status: "approx",
      desc: "Smokestacks rising over the cane fields — Ambrosia's industrial landmark." },
    { id: "big-lake", name: "The Big Lake", pos: [705, 640], region: "ambrosia", status: "approx",
      desc: "Leonida's huge inland lake. Fishing spots and lakeside levees." },
    { id: "kalaga-summit", name: "Kalaga Ridge Lookout", pos: [530, 185], region: "mount-kalaga", status: "approx",
      desc: "The high point of the park, with views over the treetops." },
    { id: "kalaga-camp", name: "Campground", pos: [640, 240], region: "mount-kalaga", status: "approx",
      desc: "Cabins, fire pits and trailheads deep in the woods." },
    { id: "kalaga-river", name: "River Trails", pos: [440, 250], region: "mount-kalaga", status: "approx",
      desc: "Rivers and springs threading through the forest — kayak territory." },
    { id: "east-coast-hwy", name: "East Coast Highway", pos: [860, 450], region: "vice-city", status: "approx",
      desc: "The main north–south artery linking Vice City with the rest of Leonida." },
    { id: "ocean-beach-boardwalk", name: "Beachfront Promenade", pos: [899, 870], region: "vice-city", status: "seen",
      desc: "Neon hotel facades, roller skaters and sports cars cruising at night." },
  ],
};
