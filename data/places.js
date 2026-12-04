/*
 * Places — spoiler-free. Coordinates are [x, y] in map units on Rockstar's official
 * "Visit Leonida" map, measured on a 1460 × 2000 grid (the high-resolution printable).
 * Any copy of that map with the same framing (e.g. a lower-res 658 × 900 one) is simply stretched
 * to the same grid, so coordinates never need to change when the image is swapped.
 *
 * Every name here is printed on the official map. Descriptions stick to geography only —
 * no story, missions or characters.
 */
window.MAP_INFO = {
  image: "assets/leonida-map.jpg",
  preview: "assets/leonida-map-preview.jpg", // ~100 KB copy shown while the full image loads
  width: 1460,
  height: 2000,
  crop: [48.41, 48.44, 1411.59, 1952.08], // where the border-less image sits on the grid
  credit: "Map © Rockstar Games — official “Visit Leonida” map",
  // In-game map tiles (the default base map): GTADB's capture of the in-game map, CC BY 4.0, self-hosted.
  // Tile files are named {z},{y},{x}.jpg; at level z one pixel is 32 / 2^z in-game metres.
  tiles: "assets/tiles/{z}/{z},{y},{x}.jpg",
  tilesCredit: 'Map © Rockstar Games · in-game map tiles: <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">GTADB</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>)',
  // In-game metres -> this grid: [[a, b, c], [d, e, f]] with x = a·X + b·Y + c, y = d·X + e·Y + f.
  // Fitted by lining up the official map's coastline with the in-game map (correlation 0.97).
  world2grid: [[0.09517112880443142, 0.000013639395806876564, 1073.0071006041317], [0.00004666974045539973, -0.09521152302677115, 1075.5260416799476]],
};

window.PLACES = {
  // The six regions Rockstar profiled officially
  regions: [
    { id: "vice-city", name: "Vice City", pos: [978, 1040], zoom: 0.25,
      desc: "Leonida's neon metropolis on the Atlantic coast — downtown towers, waterfront neighbourhoods and island-dotted bay." },
    { id: "leonida-keys", name: "Leonida Keys", pos: [640, 1720], zoom: -0.25,
      desc: "The island chain off the southern tip, strung along US 1A from Key Lento out to Mile Zero." },
    { id: "grassrivers", name: "Grassrivers", pos: [657, 1326], zoom: 0,
      desc: "Wetlands country south-west of the airport — sawgrass, mangroves and slow water." },
    { id: "port-gellhorn", name: "Port Gellhorn", pos: [444, 715], zoom: 0,
      desc: "A Gulf-coast port town on the west side of Kelly County, across the sound from Draper Island." },
    { id: "ambrosia", name: "Ambrosia", pos: [811, 714], zoom: 0,
      desc: "Inland farming and industry town on the south-west shore of Lake Leonida." },
    { id: "mount-kalaga", name: "Mount Kalaga National Park", pos: [727, 452], zoom: -0.25,
      desc: "Forested high ground across the north of the state, in Lummox County." },
  ],

  // The five counties printed on the map
  counties: [
    { id: "lummox-county", name: "Lummox County", pos: [727, 402], desc: "The northern county: national park forest, Grayson, Bonanza and Millport." },
    { id: "kelly-county", name: "Kelly County", pos: [618, 792], desc: "West-central county around Port Gellhorn, with swamps, springs and backroads." },
    { id: "leonard-county", name: "Leonard County", pos: [1020, 718], desc: "Lake Leonida's eastern shore down to Belville and the Atlantic beaches." },
    { id: "vice-dale-county", name: "Vice-Dale County", pos: [1055, 1148], desc: "Vice City, the airport and the islands of the bay." },
    { id: "mariana-county", name: "Mariana County", pos: [601, 1462], desc: "The far south: Watson Bay, Grassrivers and the Keys." },
  ],

  // Vice City neighbourhoods printed on the map
  neighbourhoods: [
    { id: "downtown", name: "Downtown", pos: [1025, 1069], desc: "Vice City's high-rise core on the bay." },
    { id: "little-cuba", name: "Little Cuba", pos: [965, 1066], desc: "Colourful streets and cafés just west of Downtown." },
    { id: "crosstown", name: "Crosstown", pos: [1020, 992], desc: "Dense city blocks north of Downtown." },
    { id: "rockridge", name: "Rockridge", pos: [953, 996], desc: "Neighbourhood on the western side of the city." },
    { id: "balsero", name: "Balsero", pos: [857, 999], desc: "Western district near the Interstate 35 interchange." },
    { id: "la-perle", name: "La Perle", pos: [993, 929], desc: "Northern neighbourhood along Interstate 97." },
    { id: "bayside", name: "Bayside", pos: [1050, 944], desc: "Waterfront district on the bay." },
    { id: "stockyard", name: "Stockyard", pos: [1058, 899], desc: "Industrial blocks north of the city core." },
    { id: "decor-district", name: "Decor District", pos: [1061, 866], desc: "Northern design and shopping district." },
    { id: "salton", name: "Salton", pos: [908, 1081], desc: "District between the airport and Little Cuba." },
    { id: "tequesta", name: "Tequesta", pos: [985, 1190], desc: "Southern district along Interstate 97." },
    { id: "peacock-bay", name: "Peacock Bay", pos: [970, 1278], desc: "Southern waterfront neighbourhood." },
    { id: "southside", name: "Southside", pos: [912, 1300], desc: "The city's southern edge on US 35." },
    { id: "south-vice-dale", name: "South Vice-Dale", pos: [903, 1355], desc: "Suburbs south of the city toward Hamlet." },
    { id: "vice-beach", name: "Vice Beach", pos: [1245, 979], desc: "The barrier island off Vice City — hotels and Atlantic beachfront." },
    { id: "ocean-beach", name: "Ocean Beach", pos: [1260, 1045], desc: "The southern stretch of Vice Beach." },
    { id: "washington-beach", name: "Washington Beach", pos: [1263, 889], desc: "The northern stretch of Vice Beach." },
    { id: "port-vice-city", name: "Port Vice City", pos: [1178, 1112], desc: "The port on the islands in the bay." },
    { id: "starfish-island", name: "Starfish Island", pos: [1148, 1028], desc: "Island in the bay between the city and Vice Beach." },
    { id: "leaf-links", name: "Leaf Links", pos: [1132, 835], desc: "Island golf course north of the bay." },
  ],

  // Towns and landmarks named on the official map
  places: [
    { id: "vcia", name: "VCIA (Vice City International Airport)", pos: [826, 1140], region: "vice-city", desc: "The state's main airport, west of Vice City." },
    { id: "hamlet", name: "Hamlet", pos: [818, 1372], region: "grassrivers", desc: "Town south of Vice City where the highways head for the Keys." },
    { id: "belville", name: "Belville", pos: [960, 792], desc: "Inland town north-west of Vice City, in Leonard County." },
    { id: "waning-sands", name: "Waning Sands", pos: [1080, 645], desc: "Atlantic-side town in Leonard County." },
    { id: "vinewood-beach", name: "Vinewood Beach", pos: [1155, 670], desc: "Beach community on the Atlantic barrier island." },
    { id: "lake-leonida", name: "Lake Leonida", pos: [884, 627], region: "ambrosia", desc: "The huge inland lake at the heart of the state." },
    { id: "millport", name: "Millport", pos: [963, 460], desc: "North-east town in Lummox County." },
    { id: "barebone-park", name: "Richard Barebone State Park", pos: [1045, 530], desc: "State park on the north-east coast." },
    { id: "grayson", name: "Grayson", pos: [556, 436], region: "mount-kalaga", desc: "Small town on the western side of the national park." },
    { id: "bonanza", name: "Bonanza", pos: [703, 283], region: "mount-kalaga", desc: "Settlement near the northern tip of the state." },
    { id: "moreau", name: "Moreau", pos: [754, 330], region: "mount-kalaga", desc: "Northern community along the Moreau River." },
    { id: "manifest-canyon", name: "Manifest Canyon", pos: [569, 590], region: "mount-kalaga", desc: "Canyon country south of the national park." },
    { id: "draper-island", name: "Draper Island", pos: [358, 599], region: "port-gellhorn", desc: "Island town in the sound north-west of Port Gellhorn." },
    { id: "wild-hog-point", name: "Wild Hog Point", pos: [360, 778], region: "port-gellhorn", desc: "Headland on the Gulf below Port Gellhorn." },
    { id: "frogswater", name: "Frogswater", pos: [647, 687], desc: "Inland community in north Kelly County." },
    { id: "emerald-springs", name: "Emerald Springs", pos: [672, 840], desc: "Springs and river country in central Kelly County." },
    { id: "gellhorn", name: "Gellhorn", pos: [513, 894], desc: "Inland town south-east of Port Gellhorn." },
    { id: "buckskin-swamp", name: "Buckskin Swamp", pos: [700, 945], desc: "Swampland in south Kelly County." },
    { id: "capri", name: "Capri", pos: [420, 1055], desc: "Gulf-coast town on the west side, off Route 183." },
    { id: "belpoint", name: "Belpoint", pos: [256, 1098], desc: "Island point off the Gulf coast near Capri." },
    { id: "breakwater-quarry", name: "Breakwater Quarry", pos: [633, 1166], region: "grassrivers", desc: "Quarry workings west of the airport." },
    { id: "big-pine", name: "Big Pine", pos: [575, 1246], region: "grassrivers", desc: "Community on Route 82 in the south-west." },
    { id: "bluegrass", name: "Bluegrass", pos: [818, 1266], region: "grassrivers", desc: "Area south of the airport." },
    { id: "bobcat-key", name: "Bobcat Key", pos: [480, 1283], region: "grassrivers", desc: "Key on the Gulf side of Mariana County." },
    { id: "watson-bay", name: "Watson Bay", pos: [630, 1408], region: "grassrivers", desc: "Bayside town in Mariana County on the Gulf." },
    { id: "pelican-valley", name: "Pelican Valley", pos: [762, 1465], region: "grassrivers", desc: "Wetland valley south of Hamlet." },
    { id: "shoeless-keys", name: "Shoeless Keys", pos: [885, 1517], region: "leonida-keys", desc: "Small keys where US 1A leaves the mainland." },
    { id: "corsair-key", name: "Corsair Key", pos: [988, 1477], region: "leonida-keys", desc: "Key on the Atlantic side south of Vice City." },
    { id: "key-lento", name: "Key Lento", pos: [831, 1665], region: "leonida-keys", desc: "The first big key along US 1A." },
    { id: "maroon-key", name: "Maroon Key", pos: [658, 1720], region: "leonida-keys", desc: "Mid-chain key along the overseas highway." },
    { id: "abismo-key", name: "Abismo Key", pos: [657, 1785], region: "leonida-keys", desc: "Key with beach houses on the southern side of the chain." },
    { id: "permit-keys", name: "Permit Keys", pos: [532, 1688], region: "leonida-keys", desc: "Small keys near Southwind." },
    { id: "southwind", name: "Southwind", pos: [478, 1710], region: "leonida-keys", desc: "Island community toward the end of the Keys." },
    { id: "mile-zero", name: "Mile Zero Air Station", pos: [403, 1740], region: "leonida-keys", desc: "The airfield at the far end of the Keys." },
    { id: "riquezas-keys", name: "Riquezas Keys", pos: [318, 1660], region: "leonida-keys", desc: "Remote keys west of Mile Zero." },
    { id: "gloriana-key", name: "Gloriana Key", pos: [1165, 1250], region: "vice-city", desc: "Island key south of the bay." },
    { id: "dalton-island", name: "Dalton Island", pos: [1265, 1190], region: "vice-city", desc: "Island at the mouth of Catalan Bay." },
    { id: "hyde-island", name: "Hyde Island", pos: [840, 230], desc: "Island off the north coast." },
    { id: "frampton-islands", name: "Frampton Islands", pos: [940, 292], desc: "Islands off the north-east coast." },
    { id: "featherstone-islands", name: "Featherstone Islands", pos: [555, 313], desc: "Islands off the north-west coast." },
    { id: "zephyr-islands", name: "Zephyr Islands", pos: [365, 509], desc: "Islands in the Gulf north-west of Draper Island." },
    { id: "sandbars", name: "Sandbars", pos: [207, 809], desc: "Sand islands in the Gulf off Port Gellhorn." },
  ],
};
