/*
 * Collectible sets — spoiler-free names, counts and locations.
 *
 * Set list: community tracking (gtaweb.eu category list), counts corrected to the PowerPyx guides.
 * Locations: PowerPyx GTA 6 collectible guides (powerpyx.com), checked 2026-12-02. Every hint is
 * paraphrased in our own words; story, mission and character references are left out on purpose.
 *
 * Each set's `list` is one item per line:   n | name | area | hint
 *   n     = in-game number (what the in-game Collections menu shows)
 *   area  = a place printed on the official map. "Area@x,y" pins the item on a specific feature
 *           printed on the official map (e.g. Fleeca Field) instead of around the town label.
 *   hint  = where exactly to look, in our own words.
 * Guides publish written descriptions, not coordinates, so most pins mark the town/neighbourhood
 * the guide names and the hint gives the exact spot. Popups say which kind of pin it is.
 * Items whose guide entry is still "???" have no spot — players can pin them themselves.
 */
(function () {
  // ----- places used by the guides that aren't in the sidebar place list (read off the official map)
  const EXTRA_AREAS = {
    "West Vice-Dale County": [659, 1072], "South Kelly County": [575, 1010], "North Kelly County": [727, 561],
    "East Lummox County": [930, 354], "South West Lummox County": [563, 477], "North Leonard County": [874, 505],
    "South Leonard County": [864, 869], "Little Hardin Island": [1130, 495],
    "Casanova Island": [1162, 948], "Vespucci Island": [1131, 973], "Rialto Islands": [1119, 934],
    "Waxman Island": [1123, 1066], "Catalan Key": [1064, 1284], "Oldby Island": [1221, 916],
    "Washington Island": [1211, 862], "Salton Memorial Island": [1147.6, 990.8], "Peacock Estates": [964, 1316],
    "Lake Tallaloko": [920, 407], "Tallaloko": [885, 365], "Three Toe Lake": [699, 1107],
    "Capri Sound": [317, 1013], "Nehrling River": [554, 1107], "Bobcat Bight": [404, 1184], "Tola Bay": [505, 1273],
    "Tortoise Lake": [455, 1038], "Pelican River": [684, 1394], "Gullet Marsh": [727, 1427], "Wetman Bay": [660, 1504],
    "Cottonmouth Lake": [745, 1534], "MacAlister Gold Mine": [685, 337], "Leonida Bay": [549, 1520], "Goose Key": [407, 1693],
    "Crude Islands": [274, 875], "Gellhorn Raceway": [437, 871],
  };
  // Not printed on the official map — pinned at our best estimate and labelled "approximate".
  const APPROX_AREAS = {
    "North Mariana County": [600, 1238], "Dawson Dam": [760, 440], "Panos Plaza": [1050, 1009], "Emerald River": [640, 884],
  };
  // Features printed on the official map that hints refer to — items here are pinned on the feature itself.
  const FEATURES = {
    "Fleeca Field": [928, 975], "Sahara Arena": [1054, 1036], "Vice City Oceanarium": [1078.7, 1228.2], "Courtland Park": [1045, 1256],
    "Vice Dock": [1069.6, 1058.3], "Thrillbilly Mud Club": [703.2, 628], "Ambrosia Raceway Park": [794, 608], "Howe Dairy": [634, 755],
    "Tucker's Citrus Farms": [695, 762], "Father Scrumpy's Red Apple Orchard": [509, 580], "Leonida State Prison": [586, 920],
    "Boone Speedway": [801, 1396], "Paradise RV Park": [688, 1359], "Cellerica": [953, 815], "Mount Hailes Country Club": [969, 545],
    "Tallaloko Lakeside Resort": [885, 365], "Three Toe Lake": [699, 1107], "VCIA": [826, 1140], "Gellhorn Raceway": [437, 871],
  };
  const ALIAS = { "VCIA": "VCIA (Vice City International Airport)", "South Vice-Dale County": "South Vice-Dale", "Mount Kalaga": "Mount Kalaga National Park" };

  const PPX = "https://www.powerpyx.com/";
  const src = (slug) => ({ src: "PowerPyx", url: PPX + slug + (slug.startsWith("?") ? "" : "/") });

  window.COLLECTIBLE_GROUPS = [
    {
      id: "cards", name: "Collectible Cards", sets: [
        { id: "vc-flamingos", name: "Vice City Flamingos", count: 24, color: "#ff4f8b", ...src("?p=372968"), list: `
1 | Sammy Woodsworth (White) | Port Gellhorn | Inside a small detached garage — on a cabinet to the left.
2 | Jude Flores (White) | Key Lento | On the patio of apartment #13.
3 | Charlie Spears (White) | Little Cuba | In the fridge in the kitchen of the blue house.
4 | Bill Norton (White) | Southside | On the brick archway of the E-Z Kwik's second-floor balcony.
5 | Thunder Lee (White) | Belville | On a bench in the baseball field dugout.
6 | Julian Hall (White) | Balsero | On the microwave in the petrol station break room.
7 | Angel Cienfuegos (Silver) | Belville | On a cabinet in the garage of the house with a green Cellerica flag outside.
8 | Angel Cienfuegos (Pink) | Abismo Key | On a fence post on the decking behind the beach houses.
9 | Angel Cienfuegos (Blue) | Buckskin Swamp | On the microwave in a petrol station staff room (locked — break in).
10 | Elias Delgado (Silver) | Watson Bay | On a workbench in the garage beside JD's Fabrication.
11 | Elias Delgado (Pink) | Ocean Beach | Under a couch in the back alley of a yellow condo building.
12 | Elias Delgado (Blue) | Emerald Springs | On the railing of a small hut built out over the river.
13 | Harold Toye (Silver) | Grayson | Under a rocking chair below a US flag, beside a wooden house.
14 | Harold Toye (Pink) | Vinewood Beach | On a shelf in a small garage by the pink house at the island's south end.
15 | Harold Toye (Blue) | Peacock Bay | Under a folding chair beside a garage marked “Keep Clear”.
16 | Julian Cruz (Bronze) | Port Gellhorn | On a bookshelf inside a mobile home (locked — break in).
17 | Julian Cruz (Silver) | Watson Bay | On the back balcony of a shops building — up the scaffolding stairs.
18 | Julian Cruz (Gold) | Little Cuba | Spire Theatre — on a board in the small north office off the long hallway.
19 | Mateo Caballero (Bronze) | Frogswater | In batting cage #2, next to Dino Golf.
20 | Mateo Caballero (Silver) | La Perle | In the bedroom of the house just north of the Ammu-Nation at Zenon's Pawn Shop.
21 | Mateo Caballero (Gold) | Watson Bay | Top of the water tower, in the eagle's nest — two long ladders up.
22 | Ulysses Whitlock (Bronze) | Capri | Small building squeezed in behind Nola and Oscar's Seafood.
23 | Ulysses Whitlock (Silver) | Tequesta | Helipad rooftop — take the lift up, then the spiral stairs.
24 | Ulysses Whitlock (Gold) | Ambrosia | Top of the radio tower overlooking the baseball field.` },
        { id: "vc-narcos", name: "Vice City Narcos", count: 24, color: "#22c55e", ...src("?p=372976"), list: `
1 | Bryson Powers (White) | Vice Beach | On the table inside the lifeguard hut.
2 | Carl Kasey (White) | Key Lento | Among the bags under the bench by the basketball court.
3 | Branco Roncevic (White) | La Perle | On the railing of a house's front porch.
4 | Andre Stevenson (White) | Waning Sands | On the back of the basketball statue outside Baller World.
5 | Antoine Bello (White) | Tequesta | Beside a white bag under a green bench, by the courts under the flyover.
6 | Christoph Schulz (White) | Downtown | Eris clothes store — office behind the second-floor fitting rooms.
7 | Kyle Lewicki (Silver) | Port Gellhorn | On the southernmost bleacher at the basketball courts.
8 | Kyle Lewicki (Teal) | Bayside | Dynamix Fitness — on a bench in the southwest hallway.
9 | Kyle Lewicki (Orange) | Capri | Up the stairs behind the Hair by Clair salon, on a corner table.
10 | Beck R. Heffer (Silver) | Hamlet | On a ledge of the arch on Te Invito's roof — ladder at the back.
11 | Beck R. Heffer (Teal) | Downtown | On the row of seats at the train station, up the steps.
12 | Beck R. Heffer (Orange) | Port Gellhorn | Corkboard above a PC in the Powell's Construction & Lumber Supply office.
13 | Otis Adams (Silver) | Downtown | In a locker in the storage room south of the CBA Independent construction site.
14 | Otis Adams (Teal) | VCIA@826,1140 | On a black chair against the wall of the central terminal.
15 | Otis Adams (Orange) | Washington Beach | On the second-floor balcony of an apartment building.
16 | Dylan Eequiel Mack Jr. (Bronze) | Sahara Arena@1054,1036 | At the base of the big basketball-hoop sculpture outside Sahara Arena.
17 | Dylan Eequiel Mack Jr. (Silver) | Capri | On the TV stand in the fumigation-tented house — the air inside hurts, be quick.
18 | Dylan Eequiel Mack Jr. (Gold) | Washington Beach | Highest roof of the Amphitrite building — spiral stairs, then ladders.
19 | Nicky McVee (Bronze) | Peacock Bay | Roof of The Ortega Rooms, under a white folding chair — use the ladder.
20 | Nicky McVee (Silver) | Watson Bay | In the fridge inside the blue house.
21 | Nicky McVee (Gold) | Ocean Beach | Rooftop basketball court of Beach Rose Apartments, beside a red bag.
22 | Leroy Rook (Bronze) | Watson Bay | In the safe in Royal Bay Marina's second-floor office (a Sticky Bomb opens it).
23 | Leroy Rook (Silver) | South Vice-Dale | In the safe in the Apollo Aggregates warehouse offices.
24 | Leroy Rook (Gold) | Belville | In the safe in a bedroom closet of a cream-coloured house.` },
        { id: "vc-manatees", name: "Vice City Manatees", count: 24, color: "#3b82f6", ...src("gta-6-vice-city-manatees-collectible-card-set-locations"), list: `
1 | Jacob Schneeman (White) | Fleeca Field@930,987 | Southwest corner of the parking-garage roof by Fleeca Field.
2 | Manniken Stills (White) | West Vice-Dale County | Pinned to the corkboard in the kitchen of a construction-site reception cabin.
3 | Reggie Pierce (White) | Fleeca Field@919,970 | Under a bench on the skybridge between the stadium and the train station.
4 | Ali Zeidan (White) | La Perle | Inside a house (break in) — lounge wall beside a clock and calendar.
5 | Gouwan Marcus (White) | Capri | Up the colourful water tower — by the chairs at the railing over the athletics field.
6 | Delord Nathan Alford | Belville | Abandoned laundromat south of The Thirsty Wolf — in via the roof hatch; back-room shelf.
7 | Tusi Taufua (Silver) | East Lummox County | On the noticeboard at the entrance of the Overkeel Boatyard & Marina building.
8 | Tusi Taufua (Green) | Grayson | On a shelf in a house's garage.
9 | Tusi Taufua | Tequesta | Grand Majestic Gym — kitchen area on the far side of the gym floor.
10 | John Morgan (Silver) | Waning Sands | Patio on the north side of the third house from the bottom of the condo row.
11 | John Morgan (Green) | Casanova Island | Mansion garage — on a framed jersey (same spot as #12).
12 | John Morgan (Pink) | Casanova Island | Mansion garage — on a framed jersey (same spot as #11).
13 | Anthony Ross (Silver) | Crosstown | Apartment 108 on the middle floor (break in) — on the fridge.
14 | Anthony Ross (Green) | Pelican Valley | In a small wooden fishing hut out in the marsh.
15 | Anthony Ross (Pink) | Vespucci Island | On a shelf in a mansion garage.
16 | George Macklerath (Bronze) | Corsair Key | Upper deck of the big wooden structure in the bay — northwest side, under chairs.
17 | George Macklerath (Silver) | Key Lento | Upper level of a beach house (break in) — on the fridge.
18 | George Macklerath (Gold) | Ambrosia | On a garage wall next to a calendar.
19 | Dominic Brizzolato (Bronze) | Ocean Beach | In the safe in the 247 shop's back room (code 1739).
20 | Dominic Brizzolato (Silver) | North Mariana County | On a desk in one of the construction-site cabins.
21 | Dominic Brizzolato (Gold) | Vice City Oceanarium@1080,1229 | Vice City Oceanarium — inside the shark's mouth at the circular pool, on a turtle.
22 | Maleek Rivers (Bronze) | Ambrosia | On a back-room shelf in a house full of American football memorabilia.
23 | Maleek Rivers (Silver) | Ambrosia | On the electrical box at the top of the radio tower.
24 | Maleek Rivers (Gold) | Ocean Beach | Safe on a filing cabinet (code 02605) — move the pallets blocking the garage door.` },
        { id: "vc-cdf", name: "Vice City Club de Fútbol", count: 30, color: "#f97316", ...src("gta-6-vice-city-club-de-futbol-collectible-card-set-locations"), list: `
1 | Gerry Northgate (White) | Ocean Beach | On the desk inside the green lifeguard station.
2 | Lupin Juarez (White) | Key Lento | On the TV stand inside a mobile home.
3 | Ayokunumi Kasimu (White) | Port Gellhorn | On the top bleacher bench, beside a rucksack.
4 | Oskar Wolff (Silver) | Oldby Island | On the small steps up to a ground-floor apartment's patio.
5 | Oskar Wolff (White) | Belville | In a house's front garden, next to a football goal.
6 | Oskar Wolff (Pink) | Capri | On the noticeboard in a warehouse's second-floor office.
7 | Anne Florence (Silver) | Gloriana Key | On a shelf in the lifeguard hut.
8 | Anne Florence (Teal) | Downtown | Zenith gym — on a bench in the women's locker room.
9 | Anne Florence (Pink) | Downtown | On the counter of the rental kiosk.
10 | Ellie Burke (Silver) | Ambrosia | On a bookshelf in the bedroom of a red house with political signs.
11 | Ellie Burke (Teal) | Little Cuba | In the fridge of the only enterable second-floor apartment.
12 | Ellie Burke (Pink) | Belville | On the small wooden back-porch steps near the Ammu-Nation.
13 | Renata Vasquez (Silver) | Bluegrass | In the graveyard, on a gravestone with a cheeky inscription.
14 | Renata Vasquez (Teal) | North Mariana County | Inside a small corner shed, next to a folding chair.
15 | Renata Vasquez (Pink) | Decor District | On a building's grassy roof — ladder on the north side.
16 | Ian Harris (Silver) | Ocean Beach | On a shelf in the wooden lifeguard hut.
17 | Ian Harris (Gold) | Leaf Links | On a shelf in the mansion's garage.
18 | Ian Harris (Pink) | Vice Beach | Adella Whittaker Condominium — lift to floor 5, desk in the eastern apartment.
19 | Emma Croydon (Silver) | Waning Sands | On top of some drawers in a garage.
20 | Emma Croydon (Gold) | Downtown | At the base of the giant sphere on the Badger building's roof.
21 | Emma Croydon (Pink) | Ocean Beach | On a bench behind the Venus Gym.
22 | Leon Correo (Silver) | Peacock Bay | On the noticeboard outside apartment 017.
23 | Leon Correo (Gold) | Capri | Mansion, second floor — under the huge TV on a marble surface.
24 | Leon Correo (Pink) | Washington Island | Next to the TV in a ground-floor apartment.
25 | Sue Prettyman (White) | Southside | On the small blue wall beside the blue house.
26 | Badge (Bronze) | Tequesta | High-up football pitch on the side of The Place — helicopter or parachute.
27 | Badge (Silver) | Mount Kalaga National Park | Up a ladder into the top level of an open wooden building.
28 | Badge (Gold) | Tallaloko | Bottom shelf left of the TV in a house.
29 | Badge (Teal) | La Perle | On a shelf in a bedroom of the white house.
30 | Badge (Pink) | Balsero | On the bedside table in a bedroom of the blue house.` },
        { id: "lc-swingers", name: "Liberty City Swingers", count: 24, color: "#a855f7", ...src("?p=372978"), list: `
2 | Garth Buxton | Cellerica@953,815 | In the phone box behind the Cellerica warehouse.
4 | Seo-Jun Kim | Ocean Beach | Top of the tall stairs in the northwest corner of the baseball stands.
21 | Lalo Velasco (Gold) | Capri | On a shelf in the garage of the first house east of the beach.` },
        { id: "lc-penetrators", name: "Liberty City Penetrators", count: 24, color: "#06b6d4", ...src("?p=372979"), list: `
7 | Alexander Avain (Silver) | Crosstown | Third-floor apartment west of Jack of Hearts, above a Kitty Litter lab.
8 | Alexander Avain (Blue) | Hamlet | In the back room of the LTD Food Mart.
10 | Remy Herbert (Silver) | Little Cuba | Enterable second-floor apartment directly east of the Fast Cash pawn shop.
13 | Rion Yapa (Silver) | Crosstown | Garage full of sneaker boxes under the highway, west of Down Town Pawn.
21 | Demario Richardson (Gold) | Port Gellhorn | On a back-room shelf inside Buck's Jewelry & Pawn.` },
        { id: "lc-wrath", name: "Liberty City Wrath", count: 24, color: "#8b5cf6", ...src("?p=372980"), list: `
2 | Alvin Orlowski | La Perle | Top-floor apartment directly east of the Drip Drops clothing store.
11 | Anthony Poke II (Red) | Washington Beach | Ajax Gym — board in the upper hallway; in via the roof or the back door.
20 | Robbie Stine (Silver) | Mount Kalaga National Park | Office up a ladder on the smokestack building south of 247 Gas – West Kalaga.` },
        { id: "ls-corkers", name: "Los Santos Corkers", count: 24, color: "#84cc16", ...src("?p=372981"), list: `
1 | Aoi Watanabe | Peacock Bay | Highest point overlooking the mall — on the banister.
2 | Victor Maravilla | Ambrosia | On the bench just outside the bathrooms.
3 | Si-Woo Choo | Washington Beach | On the closed refreshments stand.
4 | Miguel Ayala | Moreau | On the concrete wall behind the Ranger Station.
5 | Xavier Gomez | Hamlet | Stuck to the fridge in the car wash office.
6 | Jesus De Fuente | Hamlet | On the second-floor banister.
7 | Terrence Jackson | East Lummox County | In a container on the property with the garden gnomes.
8 | Terrence Jackson | Belville | On the floor beside a poolside lounge chair.
9 | Terrence Jackson | Grassrivers | On the floor by the bench nearest the ticket window.
10 | Jonah Clemmons | Watson Bay | On a stand in a bedroom off the hallway.
11 | Jonah Clemmons | Salton | Lying on the chess table under the overhang.
12 | Jonah Clemmons | Southside | Beside a chair up on the rooftops.
13 | Samuel Buono | Grassrivers | On the junction box at the top of the radio tower.
14 | Samuel Buono | Tequesta | On a bench at the tram station.
15 | Samuel Buono | Watson Bay | On the bench upstairs on the front porch.
16 | Franklin Turner | Belville | Inside a garage, on the bench by the baseball bat.
17 | Franklin Turner | Waning Sands | On the counter at the back of a garage.
18 | Franklin Turner | Capri | On the second-floor table at the foot of the stairs to the third floor.
19 | Carlos Larios | Ocean Beach | Under the overhang by the cooler.
20 | Carlos Larios | Balsero | Corkboard inside the US National Mail Service building.
21 | Carlos Larios | Rockridge | On a rooftop, on the floor by some chairs.
22 | Anthony Herndon | Frogswater | On the bench in the detached garage.
23 | Anthony Herndon | VCIA@836,1132 | On the desk in the room behind Lost & Found — entering draws the police.
24 | Anthony Herndon | Tequesta | In the safe inside the storage garage.` },
        { id: "ls-panic", name: "Los Santos Panic", count: 24, color: "#f9a8d4", ...src("?p=372982"), list: `
1 | Carl Camp | Ambrosia | On the bleachers outside the basketball court.
2 | Lloyd Robinson | Tequesta | Upstairs in the bridge control room.
3 | Marquise Bernard | Key Lento | On a wooden barrel outside at the Island Dreams dock.
4 | Santiago Lopez | Key Lento | On the nightstand in the trailer's bedroom.
5 | Oluwa Mohammed | Rockridge | On a desk in the back room of the lower middle apartment.
6 | Jackson Belton | Little Cuba | On the upstairs railing.
7 | Nikkander Orlov | Watson Bay | On the shelves in the makeshift carport.
8 | Nikkander Orlov | Southside | On the back-porch banister.
9 | Nikkander Orlov | Waning Sands | On the counter in a garage.
10 | Jakob Markic | Little Cuba | On the washing machines outside.
11 | Jakob Markic | East Lummox County | At the base of the basketball hoop on the front lawn.
12 | Jakob Markic | Tequesta | On the bench upstairs at the tram station.
13 | Damarion Carter | Washington Beach | On the desk in the rooftop outdoor living area.
14 | Damarion Carter | Waning Sands | Climb the billboard behind the gas station — on the floor by a chair.
15 | Damarion Carter | Ocean Beach | On the second-floor banister in front of the lift.
16 | Chibuike Bello | Ambrosia | In the fridge inside the trailer.
17 | Chibuike Bello | Little Cuba | Roof above Payday Loans, near a lawn chair.
18 | Chibuike Bello | Waning Sands | In a garage, near the cooler.
19 | Terrance Ericks | La Perle | On a shelf inside the garage.
20 | Terrance Ericks | Decor District | On the corkboard in the staff room.
21 | Terrance Ericks | Salton | Highest corner of the roof, on the edge in front of a lawn chair.
22 | Quinton Allen | East Lummox County | In the safe inside the trailer.
23 | Quinton Allen | Ambrosia | Motel room 115, in the safe.
24 | Quinton Allen | Emerald Springs | Abandoned house — in via the roof; blow the safe with explosives.` },
        { id: "ls-pounders", name: "Los Santos Pounders", count: 24, color: "#14b8a6", ...src("gta-6-los-santos-pounders-collectible-card-set-locations"), list: `
1 | Granian Beach | Watson Bay | On the floor of the first bedroom on the right.
2 | Zander Paton | Waning Sands | Near the bench outside the pavilion.
3 | Lionel Taber | Key Lento | Inside a house, on the toilet in the bathroom.
4 | Tyson Brooks | Waning Sands | On the counter inside a garage.
5 | Benjamin Quintana | Ambrosia | On the windowsill on the canopy side of the building.
6 | Bingo Johnson | Port Gellhorn | Inside a trailer, on the fridge.
7 | Sione Apa | Rockridge | Apartment 23 on the top floor — desk in the back room.
8 | Sione Apa | Tequesta | Vice Seven Condominiums gym — in the locker room.
9 | Sione Apa | Grayson | On a house's porch, tucked into a magazine.
10 | Dravy Mease | Washington Beach | Second-floor poolside hallway, in a box of sports memorabilia.
11 | Dravy Mease | Hamlet | On the banister in front of Skeeter's.
12 | Dravy Mease | Ocean Beach | On a shipping container hung with lockers at the Muscle Sands workout area.
13 | Maximus Goldbart | Southwind | On the TV stand outside the downstairs shed.
14 | Maximus Goldbart | Salton | On the chess table just outside a building.
15 | Maximus Goldbart | Waning Sands | On the back-wall shelf of a garage.
16 | Rider Butler | Balsero | In a trailer's living room.
17 | Rider Butler | Millport | On the floor beside a bench at the train station.
18 | Rider Butler | Ocean Beach | On a bench by the swimming pool area.
19 | Laki Maivia | Cottonmouth Lake | In a safe (code 44017).
20 | Laki Maivia | Ocean Beach | Rooftop living area (ladder by the purple lights) — near the workout gear.
21 | Laki Maivia | Rialto Islands | In the second-floor workout room.
22 | Randolph Topolski | Hamlet | On the floor inside a small shack.
23 | Randolph Topolski | Father Scrumpy's Red Apple Orchard@511,586 | Upper part of the Apple Orchard barn — climb the tractor at the back.
24 | Randolph Topolski | Tequesta | On a roof beside a chair, outside a locked roof door.` },
        { id: "backyard-wrestling", name: "Backyard Wrestling", count: 12, color: "#c4b5fd", ...src("gta-6-backyard-wrestling-collectible-card-set-locations"), list: `
11 | J.D. Wild | Grayson | Yellow box on a back deck of the house north of Pay 'n' Spray. Also reported: a shack in a gator's mouth in Grassrivers.` },
        { id: "delights-dancers", name: "Delights Dancers", count: 18, color: "#fde68a", ...src("?p=372986"), list: `
1 | Vicki | Gellhorn | Starlet Motel office bathroom, on the floor by the toilet. Can become unavailable later — grab it early.
3 | Harley | Port Gellhorn | Inside Delights, on a small booth seat by the east wall.
5 | Amber | Draper Island | Yellow phone box near the guard posts. Also reported: a yellow box on a rooftop west of Cafe Orquidea, Ocean Beach.
8 | Tracy | Salton | Upper floor of a building — climb the ladder behind it.
9 | Nevaeh | Bonanza | In the building hanging half off a cliff, south of town.` },
        { id: "jack-of-hearts", name: "Jack of Hearts Dancers", count: 36, color: "#dc2626", ...src("?p=372987"), list: `
1 | Kadisha (Red) | Breakwater Quarry | Inside a train carriage on the south side of the quarry.
2 | Kadisha (Purple) | Gellhorn | On the window ledge inside a small garage west of the Starlet Motel.
3 | Kadisha (Pink) | Salton | On a mattress in a house below the freeway (force the door).
4 | Kelly (Red) | Port Gellhorn | In an open drawer in the bedroom of a pink trailer.
5 | Kelly (Purple) | Tequesta | On a crate on top of shipping containers beside the freeway.
6 | Kelly (Pink) | Belville | Next to the toilet in the Xero Gas staff bathroom.
7 | Christel (Red) | La Perle | Rooftop of a large orange apartment block, by the lawn chairs.
8 | Christel (Purple) | Ocean Beach | Sixth & Harper Food Court roof — lift to Parking Level 4, then stairs.
9 | Christel (Pink) | Salton | On the toilet behind the staff door of a Ron Stop'n'Snack.
10 | Brianna Blue (Red) | Pelican Valley | On a big shelf in a shed on an island west of Pelican Valley — boat or seaplane.
11 | Brianna Blue (Purple) | Capri | Bulletin board in the staff room of a south Capri Xero Gas (kick the door).
12 | Brianna Blue (Pink) | Moreau | Inside Outlaw's Hut north of Moreau — in through the basement, up the ladder.
13 | Malena (Red) | Belville | On the bedroom desk of a house full of mannequins — back door.
14 | Malena (Purple) | Buckskin Swamp | Top of the spiral staircase of a radio tower on the swamp's east side.
15 | Malena (Pink) | Dawson Dam | On the window ledge at the top of a hilltop fire-watch tower.
16 | Jemila (Red) | Rockridge | Roof of Lisette's Food Store — stairs behind it, then over a fence.
17 | Jemila (Purple) | Ocean Beach | Fairbanks Pharmacy upstairs back room — via the outside staircase.
18 | Jemila (Pink) | Peacock Bay | Rooftop of a three-storey apartment, by a lawn chair.
19 | Zaria "RI RI" Luckett (Bronze) | Balsero | Top of a billboard — two ladders up.
20 | Zaria "RI RI" Luckett (Silver) | Port Gellhorn | Inside a train carriage by the tracks.
21 | Zaria "RI RI" Luckett (Gold) | Little Hardin Island | On the beach at the island's southwest point — boat or seaplane.
22 | MonaLi$a (Bronze) | South Kelly County | On top of the toilet in the men's room of a roadside restroom.
23 | MonaLi$a (Silver) | Featherstone Islands | Top of the wrecked cargo ship's control room off the islands.
24 | MonaLi$a (Gold) | Abismo Key | On the small island south of Abismo Key, next to a beach chair.
25 | Lexi Campbell (Bronze) | North Leonard County | Bunker near a treehouse at the county edge — on the mattress.
26 | Lexi Campbell (Silver) | Buckskin Swamp | Abandoned Cougar's Cave store — desk in the office behind the counter.
27 | Lexi Campbell (Gold) | Port Gellhorn | In the safe in a storage building by the drive-in cinema.
28 | Vanessa (Bronze) | North Leonard County | On a shelf inside an outhouse.
29 | Vanessa (Silver) | Salton | Rooftop of a tall apartment block west of Tequesta, by a lawn chair.
30 | Vanessa (Gold) | Bayside | In the safe in Uncle Jack's Liquor back office (code 7869).
31 | Pricilla Pace (Bronze) | Dawson Dam | On the rear porch of a house north of the dam.
32 | Pricilla Pace (Silver) | Permit Keys | On a wooden stand in the small community on the central island.
33 | Pricilla Pace (Gold) | Tortoise Lake | Top of a water tower behind a building north of the lake — two ladders.
34 | Jada Watts (Bronze) | Port Gellhorn | Bedside table in a house in west Port Gellhorn — it's alarmed, leave fast.
35 | Jada Watts (Silver) | Bobcat Key | On the beach south of Bobcat Key, in front of a garden gnome.
36 | Jada Watts (Gold) | Gellhorn | Top corner of the huge radio tower south of the Starlet Motel.` },
        { id: "nine1nine", name: "Nine1Nine Dancers", count: 36, color: "#4ade80", ...src("gta-6-nine1nine-dancers-collectible-card-set-locations"), list: `
30 | Serena (Gold) | Peacock Estates | In the garage of the southernmost estate.` },
        { id: "legends-ratface", name: "The Legends of Ratface", count: 36, color: "#9ca3af", ...src("gta-6-the-legends-of-ratface-collectible-card-set-locations"), list: `
1 | Ratface (Purple) | Lake Tallaloko | Behind a house full of cats, on a cat tree.
2 | Ratface (Maroon) | Capri | Backyard of a house northwest of Capri, on a fancy dog house.
3 | Ratface (Blue) | Gullet Marsh | Marshland Animal Park — in front of an exhibit.
4 | Diddler (Purple) | Crosstown | On the billboard gantry behind Cell Phone Zone — climb the ladder.
5 | Diddler (Maroon) | Nehrling River | On the wall of a watchtower in the cornfield north of the river.
6 | Diddler (Blue) | Gloriana Key | Under the old bleachers by the water, in an open storage shutter.
7 | iFred (Purple) | Balsero | Inside a trailer, on the shelf at the foot of the bed.
8 | iFred (Maroon) | Watson Bay | Behind a house north of Watson Bay, in a play castle's window.
9 | iFred (Blue) | Vice Dock@1070,1052 | Vice Dock — on the roof of a small building by the ferris wheel (ladder at the back).
10 | Illuminaughty (Purple) | Belville | On the bulletin board of a garage in northwest Belville (break in).
11 | Illuminaughty (Maroon) | Stockyard | Rooftop next to Dr Froogal, leaning on a wall — ladder in the alley.
12 | Illuminaughty (Blue) | Hamlet | Apartment in the left two-storey block north of Hamlet — on the fridge door.
13 | Captain Kreuks (Purple) | La Perle | Behind a house with a table-tennis table, on the back step.
14 | Captain Kreuks (Maroon) | Corsair Key | Roadside restroom (women's side), on the soap dispenser.
15 | Captain Kreuks (Blue) | La Perle | Roof of the derelict parking garage, on a low wall.
16 | Swallow (Purple) | Port Gellhorn | Inside a trailer home in western Port Gellhorn, near the TV.
17 | Swallow (Maroon) | Salton | Upstairs at the metro station, on the fire alarm beside the lift.
18 | Swallow (Blue) | Salton | Barbecue area of Juliet Terrance Apartments, south Salton.
19 | The Ratster (Purple) | Buckskin Swamp | On the fence at the top of the mid-swamp viewing tower — airboat needed.
20 | The Ratster (Maroon) | Lake Tallaloko | Upstairs in a building just east of the lake, near the drainage runoff.
21 | The Ratster (Blue) | Capri | LTD Food Mart staff break room, on the microwave.
22 | Todd Lang (Purple) | Richard Barebone State Park | Top of the lookout tower at the beach's south end, beside a bench.
23 | Todd Lang (Maroon) | Waning Sands | In a house's outdoor pool room, on the floor by a couch.
24 | Todd Lang (Blue) | Tequesta | Xero Gas Food Mart — through the staff door, back-left corner nook.
25 | Wokester (Purple) | La Perle | Ruth & Tamar's Market back storage room, on pallets under a shelf.
26 | Wokester (Maroon) | Watson Bay | Gas mart staff area — in an open file cabinet.
27 | Wokester (Blue) | Key Lento | Side of The Wonder Whale souvenir store, on a white bench.
28 | Death of Swallow (Purple) | Crosstown | Third floor of a three-storey building north of the freeway, on a chest of drawers.
29 | Death of Swallow (Maroon) | Southside | Inside an alarmed green house — cabinet straight ahead through the back door.
30 | Death of Swallow (Blue) | Key Lento | Alarmed beach house on the east coast — on the floor by a fallen shelf.
31 | Disastrous Duo (Purple) | Nehrling River | Campsite north of the river — behind Cabin 2, on the balcony.
32 | Disastrous Duo (Maroon) | Capri Sound | On the beach north of Capri, next to a couch.
33 | Disastrous Duo (Blue) | Ambrosia | On top of the lunar lander on the Spaceship House — climb up.
34 | Silver Age Betrayal (Purple) | Watson Bay | Garage of a house east of Watson Bay (break in) — on a chest freezer.
35 | Silver Age Betrayal (Maroon) | Bobcat Bight | Public toilets by the north beach (women's side), on the toilet.
36 | Silver Age Betrayal (Blue) | Ocean Beach | LTD Food Mart staff break room, on the microwave.` },
        { id: "right-wing", name: "Right Wing: America's Hero", count: 36, color: "#1d4ed8", ...src("gta-6-right-wing-americas-hero-collectible-card-set-locations"), list: `
1 | Flamer (Red) | Grayson | Upstairs at Williams Guest House, on a shelf.
2 | Flamer (White) | Pelican River | On the bulletin board of a campsite's cooking area.
3 | Flamer (Blue) | Catalan Key | North dock, sitting on the fence.
4 | Right Wing (Red) | Grassrivers | Xero Gas Food Mart staff storage room, on a shelf.
5 | Right Wing (White) | Dawson Dam | On the bulletin board outside Redshaw's Gas & General Store.
6 | Right Wing (Blue) | Leonida State Prison@572,912 | Roof of the water tower west of Leonida State Prison, by a sniper rifle — spiral stairs.
7 | President Blunt (Red) | Port Gellhorn | On top of a billboard among the trees.
8 | President Blunt (White) | Capri | Fenced area behind Rusty Town, leaning on a green wall.
9 | President Blunt (Blue) | Port Gellhorn | Grassy area with cannons, on a couch.
10 | Great Uncle Sam (Red) | Washington Beach | Ron Stop'n'Snack staff bathroom, behind the staff-only door.
11 | Great Uncle Sam (White) | Lake Leonida | Entrance of Anakala Sam's tiki bar on the lake's southwest shore, on a low wall.
12 | Great Uncle Sam (Blue) | North Leonard County | Garage north of Lake Leonida, on a table beside a red sports car.
13 | The Educated Woman (Red) | Stockyard | Rooftop beside Chido!, by a low wall and lawn chair — alley ladder.
14 | The Educated Woman (White) | Key Lento | On the steps of a trailer home.
15 | The Educated Woman (Blue) | Crosstown | Globe Oil Food Center staff office, on the desk.
16 | They (Red) | Balsero | On top of the billboard beside Fresh Mexican Food, next to a chair.
17 | They (White) | Peacock Bay | Aralia Apartments, apartment 006 — stuck to the fridge.
18 | They (Blue) | Little Cuba | Ron Stop'n'Snack staff break room, on the fridge door.
19 | President Quinn (Red) | Hamlet | On the chimney of a derelict house opposite the LPL substation.
20 | President Quinn (White) | Mount Kalaga National Park | Inside a ranger's hut, on the desk.
21 | President Quinn (Blue) | Tallaloko | Top of a billboard north of town, right off the ladder.
22 | Immigrantasma (Red) | Abismo Key | Public toilets on the west side (women's side), on the toilet.
23 | Immigrantasma (White) | La Perle | Inside an alarmed house mid-town, on the fridge door.
24 | Immigrantasma | Ambrosia | Top of the huge water tower — several ladders; beside a sniper rifle.
25 | Right Wing's Truck (Red) | Thrillbilly Mud Club@704,622 | Thrillbilly Mud Club — top of the viewing tower by the oval track.
26 | Right Wing's Truck (White) | Bluegrass | On a blue couch outside a house in north Bluegrass.
27 | Right Wing's Truck (Blue) | Ambrosia Raceway Park@796,612 | Ambrosia Raceway Park — fenced storage shelf under the bleachers.
28 | Right Wing vs Left Wing (Red) | Port Gellhorn | Derelict Gellhorn Family Fun Fair — in a yellow dodgem car.
29 | Right Wing vs Left Wing (White) | Millport | In the toilet at Rushwood Logging, south of Lake Tallaloko.
30 | Right Wing vs Left Wing (Blue) | Watson Bay | Behind Beachie's Bar, sitting on a barrel.
31 | Flamer & Right Wing (Red) | Tortoise Lake | Lower roof of an abandoned lakeside building — ladder at the rear.
32 | Flamer & Right Wing (White) | Waning Sands | Garage in southern Waning Sands, high shelf next to a door.
33 | Flamer & Right Wing (Blue) | Ambrosia | Xero Gas Food Mart staff break room, on the table.
34 | Great Uncle Sam & President Blunt (Red) | Emerald Springs | Men's bathroom behind Emerald Springs Country Store, on the floor.
35 | Great Uncle Sam & President Blunt (White) | Port Gellhorn | Trailer home north of Port Gellhorn, on the washing machine.
36 | Great Uncle Sam & President Blunt (Blue) | Balsero | Domestic Timbers warehouse roof — ladder in the alley.` },
        { id: "ed-comics", name: "ED Comics Universe", count: 36, color: "#eab308", ...src("gta-6-ed-comics-universe-collectible-card-set-locations"), list: `
1 | Capsule (Blue) | Tequesta | Chess table in an outdoor dining area near the Vice Seven Condominiums gym.
2 | Capsule (Pink) | Ambrosia | Inside a trailer home, on top of the toilet.
3 | Capsule (Orange) | Belville | Low wall by the parking area of public toilets east of Belville.
4 | General Surgeon (Blue) | West Vice-Dale County | 247 Gas Supermarket staff storage room, on the bulletin board.
5 | General Surgeon (Pink) | Port Gellhorn | Fridge door in a trailer home behind the Dirt Merchants mod shop.
6 | General Surgeon (Orange) | Boone Speedway@803,1380 | Leonida Truck Stop north of Boone Speedway — staff office shelf.
7 | Diagnosis (Blue) | Crosstown | Trailer home beneath the highway, on the kitchen bench.
8 | Diagnosis (Pink) | South Vice-Dale | Billboard gantry by the highway between Hamlet and Southside — ladder.
9 | Diagnosis (Orange) | Shoeless Keys | Bird's nest on the Grassrivers Visitor Center roof — no ladder, needs a helicopter.
10 | Side Effect (Blue) | Port Gellhorn | Bedroom of a trailer home.
11 | Side Effect (Pink) | Lake Tallaloko | On the counter of Finn's Diner, east of the lake.
12 | Side Effect (Orange) | Rockridge | Xero Gas Food Mart, on the floor of the staff toilet.
13 | Vaccerine (Blue) | Hamlet | Billboard gantry behind Big Shots Ammu-Nation — climb the ladder.
14 | Vaccerine (Pink) | Tola Bay | Inside an open shed behind Lost Mines Souvenirs.
15 | Vaccerine (Orange) | Capri | Roof of Vivi's Vegan Deli & Bakery — alley ladder between the food stalls.
16 | Dr. Placebo (Blue) | La Perle | La Perle Coin Laundry's garage, on a shelf.
17 | Dr. Placebo (Pink) | Bayside | Ron Stop'n'Snack staff storage room, on a shelf.
18 | Dr. Placebo (Orange) | Three Toe Lake@706,1100 | Derelict garage on a hill near Three Toe Lake, on a shelf.
19 | MR.I (Blue) | Buckskin Swamp | On a barrel on the dock east of Kowaachobee Cafe & Bar.
20 | MR.I (Pink) | Decor District | Scaffolding in an abandoned building, overlooking a big pink pistol sculpture.
21 | MR.I (Orange) | Downtown | Snakepit rooftop — ladder behind a broken wall in the northwest corner.
22 | Fornicator (Blue) | Buckskin Swamp | Tower at King Gator Adventure Golf, overlooking hole 17.
23 | Fornicator (Pink) | Gellhorn Raceway@425,874 | On the beach west of Gellhorn Raceway, next to a couch.
24 | Fornicator (Orange) | South Kelly County | Outside Xero Gas Food Mart, beside a gumball machine.
25 | Funny Bones (Blue) | Balsero | Abandoned trailer home, in a kitchen drawer.
26 | Funny Bones (Pink) | Hamlet | Globe Oil Food Center staff bathroom.
27 | Funny Bones (Orange) | Port Gellhorn | On top of a water tower in north Port Gellhorn.
28 | Femi-Nemesis (Bronze) | Maroon Key | On top of a tower overlooking the blimp.
29 | Femi-Nemesis (Silver) | VCIA | Inside a trailer home, on a washing machine.
30 | Femi-Nemesis (Gold) | La Perle | Roof beside Janjak's Garage — the ladder is inside a gang-held area.
31 | Rat Face (Bronze) | La Perle | Empty building opposite Pay 'n' Spray, on a couch.
32 | Ratface (Silver) | Hamlet | Connected roof behind Layin' Ink tattoo — stairs behind Valentin's Cuban Cuisine.
33 | Ratface (Gold) | Ocean Beach | Top of the tower behind Vice Beach Police — lift to Parking 4, then ladder.
34 | Right Wing (Bronze) | Key Lento | Roof of 247 Gas above the pumps — ladder behind Marbles, jump the gap.
35 | Ring Wing (Silver) | Peacock Bay | Alley behind the Wells Rosa store, sitting in a crate.
36 | Right Wing (Gold) | VCIA | Park Apartments unit, on a table.` },
      ],
    },
    {
      id: "waink", name: "WAiNK Locations", sets: [
        { id: "waink-landmarks", name: "WAiNK Landmarks", count: 31, color: "#fb7185", scan: true, ...src("?p=374044"), list: `
1 | Old Goliath | Ambrosia | Scan Old Goliath with the WAiNK app.
2 | Vice City Sign | Three Toe Lake@699,1112 | The big Vice City sign by Three Toe Lake.
3 | Bonanza Giant | Bonanza | Scan the giant figure in Bonanza.
4 | Bobcat Key Experimental Home | Bobcat Key | The experimental home on Bobcat Key.
5 | Lawton Co. Paper Mill | Moreau | The paper mill at Moreau.
6 | Farmer Scrumpy's Apple Orchard | Father Scrumpy's Red Apple Orchard@509,580 | The apple orchard printed on the official map in Manifest Canyon.
7 | IAA's Friends of Freedom | Downtown | The IAA monument in Downtown.
8 | Unidentified Building | Little Hardin Island | The odd building on Little Hardin Island.
9 | Thicc Herbie | Abismo Key | Scan Thicc Herbie on Abismo Key.
10 | Riquezas Keys Radome | Riquezas Keys | The radar dome on the Riquezas Keys.
11 | Gellhorn Fun Fair | Port Gellhorn | The derelict fun fair in Port Gellhorn.
12 | Downtown Periscope | Downtown | The periscope landmark in Downtown.
13 | Little Hardin Island Lighthouse | Little Hardin Island | The lighthouse at the tip of Little Hardin Island.
14 | Sky Ride | Emerald Springs | The Sky Ride at Emerald Springs.
15 | Pelican Valley Observation Tower | Pelican Valley | The observation tower over the Pelican Valley marsh.
16 | Outlaw's Cabin | Moreau | The cabin north of Moreau.
17 | Belpoint Lighthouse | Belpoint | The lighthouse at Belpoint.
18 | Kalaga Lookout | Mount Kalaga National Park | The lookout in Mount Kalaga National Park.
19 | Grayson Cairns | Mount Kalaga National Park | The stone cairns in the park near Grayson.
20 | Hoffman Observatory | North Kelly County | The observatory in North Kelly County.
21 | Dock Ring | Vice Dock@1066,1062 | The ring landmark at the Downtown dock.
22 | Grayson Assembly | Grayson | The assembly hall in Grayson.
23 | Wild Hog Point Radar Base | Wild Hog Point | The radar base on Wild Hog Point.
24 | Howe Dairy Farm's Big Udder | Howe Dairy@634,755 | The giant udder at Howe Dairy (printed on the official map).
25 | Badger R&D Tower | Key Lento | The Badger R&D tower on Key Lento.
26 | Aqua Stadium | Gloriana Key | The stadium on Gloriana Key.
27 | Tucker's Citrus Farms Water Tower | Tucker's Citrus Farms@695,762 | The water tower at Tucker's Citrus Farms (printed on the official map).
28 | Sahara Arena | Sahara Arena@1054,1036 | Sahara Arena itself (printed on the official map).
29 | Fleeca Field | Fleeca Field@928,975 | Fleeca Field stadium itself (printed on the official map).
30 | Tallaloko Amphitheater | Lake Tallaloko | The amphitheatre by Lake Tallaloko.
31 | Courtland Park Stadium | Courtland Park@1045,1256 | The stadium in Courtland Park (printed on the official map).` },
        { id: "waink-curiosities", name: "WAiNK Curiosities", count: 35, color: "#f472b6", scan: true, ...src("?p=374049"), list: `
1 | Hovercraft Crash | Sandbars | A crashed hovercraft out on the Sandbars.
2 | Wreck of the Meerwunder | Featherstone Islands | A shipwreck by the Featherstone Islands.
3 | Anti Sugar Residence | Ambrosia | A house in Ambrosia.
4 | Derelict Spy Vessel | Permit Keys | An abandoned vessel in the Permit Keys.
5 | Camp Moonflower | Emerald River | A campsite along the Emerald River.
6 | Dead Sharks | Wetman Bay | Dead sharks on the shore of Wetman Bay.
7 | Fossilized Prints | Moreau | Fossil footprints near Moreau.
8 | Beach Party Site | Permit Keys | An abandoned party spot in the Permit Keys.
9 | Fairy Lane | South West Lummox County | A woodland fairy trail.
10 | Mermaid Display | Catalan Key | A mermaid display on Catalan Key.
11 | Imperial Spanish Ruins | Moreau | Old ruins near Moreau.
12 | Intriguing Substance | Lake Tallaloko | Something strange near Lake Tallaloko.
13 | Halloween House | Capri | A house decorated for Halloween.
14 | Christmas House | Key Lento | A house decorated for Christmas.
15 | Dino Golf | Frogswater | The dinosaur mini-golf course.
16 | Noflusher Homestead | Wetman Bay | A homestead by Wetman Bay.
17 | Deserted Home | Emerald River | An abandoned house along the Emerald River.
18 | Lovers Lookout | Mount Kalaga National Park | A lookout point in the park.
19 | Pet Cemetery | Grayson | A pet cemetery in Grayson.
20 | Desert Island Piano | Shoeless Keys | A piano on a tiny island.
21 | Promotional Sand Vehicles | Ocean Beach | Sand-sculpture vehicles on the beach.
22 | Belville Topiary | Belville | Topiary sculptures in Belville.
23 | Abismo Key Carcass | Abismo Key | A big carcass washed up on Abismo Key.
24 | Wetman Bay Carcass | Wetman Bay | A big carcass washed up in Wetman Bay.
25 | Goose Key Carcass | Goose Key | A big carcass on Goose Key, by Mile Zero Air Station.
26 | C0-B8 Engine | MacAlister Gold Mine | Debris near the gold mine.
27 | C0-B8 Debris | Featherstone Islands | Debris on the Featherstone Islands.
28 | C0-B8 Fairing | Featherstone Islands | A fairing on the Featherstone Islands.
29 | Big Entrance | Dalton Island | A huge entrance on Dalton Island.
30 | Fingerpost | Permit Keys | A signpost in the Permit Keys.
31 | Spaceship House | Ambrosia | The house with a lunar lander on top.
32 | Vibrant Pond | Cottonmouth Lake | A brightly coloured pond.
33 | Unidentified Animal Pen (UAP) | Watson Bay | An odd animal pen near Watson Bay.
34 | Selkie Hole | Emerald Springs | A hole in the ground near Emerald Springs.
35 | Plunge Masters Deep Sea Chalet | Key Lento | A deep-sea themed chalet on Key Lento.` },
        { id: "waink-sculptures", name: "WAiNK Sculptures", count: 23, color: "#e879f9", scan: true, ...src("gta-6-all-sculptures-scan-locations"), list: `
1 | Leonida Snow | Downtown | A sculpture in Downtown.
2 | Gimme All Your Oil | Decor District | A sculpture in the Decor District.
3 | Flam Gummies | Panos Plaza | A sculpture at Panos Plaza.
4 | Grassrivers Visitor Center Statue | Shoeless Keys | The statue at the Grassrivers Visitor Center.
5 | Junkyard T-Rex | Tallaloko | A T-Rex made of junk.
6 | Fatal Incursion Plaque | Key Lento | A plaque on Key Lento.
7 | Triangler Sculpture | Corsair Key | A sculpture on Corsair Key.
8 | Chariot to Valhalla | South West Lummox County | A sculpture in South West Lummox County.
9 | Monument of Leonida | Port Gellhorn | A monument in Port Gellhorn.
10 | Mother Rushwood | Millport | A sculpture at Millport.
11 | Large Lure | Ocean Beach | A giant fishing lure.
12 | Catalan Blvd Garden | Bayside | A sculpture garden on Catalan Blvd.
13 | Colossus | Peacock Bay | A giant sculpture in Peacock Bay.
14 | Blanco Memorial | Salton Memorial Island | The memorial on Salton Memorial Island.
15 | Buckskin Swamp Totem | Buckskin Swamp | A totem in the swamp.
16 | Pixel Fountain | Tequesta | A fountain in Tequesta.
17 | Thrillbilly Mascot | Thrillbilly Mud Club@700,634 | The mascot at Thrillbilly Mud Club.
18 | The Grand Turkey of Capri | Capri | A giant turkey in Capri.
19 | Neptune Rises | Washington Beach | A sculpture in Washington Beach.
20 | Vice Museum of Art Sculpture | Washington Beach | The sculpture outside the Vice Museum of Art.
21 | The Wonder Whale | Key Lento | The whale on the Wonder Whale souvenir store.
22 | Princes Robot Bubblegum Statue | Washington Beach | A bubblegum robot statue.
23 | Monument of Leonidan Supremacy | Manifest Canyon | A monument in Manifest Canyon.` },
        { id: "peewees-billboards", name: "Peewees Billboards", count: 4, color: "#fbbf24", scan: true, ...src("gta-6-all-peewees-billboard-locations"), list: `
1 | Mariana County Billboard | Grassrivers | East of Richardson Hunting Supplies, between the highway lanes — scan its west side.
2 | Vice-Dale Billboard | Balsero | Northwest of the Ron Stop'n'Snack, south of the ramp — scan its west side.
3 | Leonard County Billboard | Mount Hailes Country Club@969,553 | East shore of Lake Leonida near Mount Hailes Club — scan its north side.
4 | Lummox County Billboard | Mount Kalaga National Park | Along the highway southeast of Grayson — scan its north side.` },
        { id: "no-flusher-tags", name: "No Flusher Tags", count: 15, color: "#a3e635", scan: true, county: "Vice-Dale County", ...src("gta-6-all-no-flusher-tag-utility-markings-locations") },
      ],
    },
    {
      id: "exploration", name: "Exploration", sets: [
        { id: "kentons-treasures", name: "Kenton's Treasures", count: 7, color: "#f59e0b", county: "Mariana County coast", ...src("gta-6-all-kenton-sets-locations-search-the-dive-sites"), list: `
6 | Bobcat Dive Site | Bobcat Bight@380,1196 | Dive site off the Mariana coast west of Bobcat Key — take a scuba-ready boat from Watson Bay or Capri.
7 | Belpoint Strait | Belpoint@236,1120 | Dive site in the strait by Belpoint.` },
        { id: "underwater", name: "Underwater Discoveries", count: 33, color: "#38bdf8", county: "Mostly Mariana County waters", ...src("gta-6-all-underwater-discoveries-locations"), list: `
26 | Leonida Bay Carcass | Leonida Bay | Underwater carcass in Leonida Bay.
27 | Bobcat Key Carcass | Bobcat Key | Underwater carcass off Bobcat Key.
29 | Capri Sound Carcass | Capri Sound | Underwater carcass in Capri Sound.` },
        { id: "ahol-street-art", name: "AHOL Street Art", count: 112, color: "#f43f5e", scan: true, ...src("gta-6-all-ahol-street-art-locations-geographies-of-trash"), photoOnly: true, list: `
1 | Mattress 133 | Southside |
2 | Mattress 72 | Tequesta |
3 | Mattress 433 | Balsero |
4 | Mattress 252 | Salton |
5 | Mattress 292 | Little Cuba |
6 | Mattress 181 | La Perle |
7 | Mattress 318 | La Perle |
8 | Mattress 168 | Bayside |
9 | Mattress 62 | Ocean Beach |
10 | Mattress 74 | Ocean Beach |
11 | Tires 44 | Tequesta |
12 | Tires 140 | South Vice-Dale |
13 | Tires 311 | Downtown |
14 | Tires 186 | Rockridge |
15 | Tires 262 | Crosstown |
16 | Tires 460 | La Perle |
17 | Tires 51 | La Perle |
18 | Tires 188 | Vice Beach |
19 | Wheel 379 | Downtown |
20 | Wheel 498 | Little Cuba |
21 | Wheel 468 | Little Cuba |
22 | Wheel 216 | Rockridge |
23 | Wheel 113 | Crosstown |
24 | Wheel 429 | Rockridge |
25 | Wheel 296 | La Perle |
26 | Wheel 78 | Crosstown |
27 | Wheel 71 | La Perle |
28 | Fridge 199 | Peacock Bay |
29 | Fridge 187 | Peacock Bay |
30 | Fridge 207 | Ocean Beach |
31 | Fridge 49 | Balsero |
32 | Fridge 319 | Downtown |
33 | Fridge 442 | Crosstown |
34 | Fridge 136 | La Perle |
35 | Fridge 53 | Ocean Beach |
36 | Fridge 25 | Ocean Beach |
37 | Armchair 215 | Little Cuba |
38 | Armchair 487 | Rockridge |
39 | Armchair 295 | Bayside |
40 | Armchair 489 | Bayside |
41 | Armchair 11 | Ocean Beach |
42 | Armchair 251 | Ocean Beach |
43 | Armchair 205 | Ocean Beach |
44 | TV 422 | Tequesta |
45 | TV 355 | Bayside |
46 | TV 317 | La Perle |
47 | TV 367 | Decor District |
48 | TV 170 | Washington Beach | May not appear until later in the game.
49 | TV 458 | Ocean Beach |
50 | TV 240 | Ocean Beach |
51 | TV 121 | Washington Beach |
52 | Container 54 | Tequesta |
53 | Container 453 | Downtown |
54 | Container 415 | Little Cuba |
55 | Container 451 | Downtown |
56 | Container 73 | Bayside |
57 | Container 97 | La Perle |
58 | Container 338 | Stockyard |
59 | Container 410 | Decor District |
60 | Container 23 | Ocean Beach |
61 | Container 290 | Ocean Beach |
62 | Container 259 | Ocean Beach |
63 | Container 313 | Ocean Beach |
64 | Container 474 | Washington Beach |
65 | Container 211 | Washington Beach |
66 | Container 241 | Washington Beach |
67 | Cone 395 | Southside |
68 | Cone 293 | Starfish Island |
69 | Cone 163 | Salton |
70 | Cone 29 | Downtown |
71 | Cone 12 | Downtown |
72 | Cone 492 | Downtown |
73 | Cone 200 | Downtown |
74 | Cone 399 | Rockridge |
75 | Cone 246 | Crosstown |
76 | Cone 183 | La Perle |
77 | Cone 435 | Decor District |
78 | Cone 344 | Ocean Beach |
79 | Cone 162 | Ocean Beach |
80 | Bucket 129 | Peacock Bay |
81 | Bucket 304 | Salton |
82 | Bucket 171 | Salton |
83 | Bucket 394 | Tequesta |
84 | Bucket 314 | La Perle |
85 | Bucket 212 | Decor District |
86 | Bucket 195 | Ocean Beach |
87 | Bucket 271 | Ocean Beach |
88 | Bucket 310 | Ocean Beach |
89 | Bucket 274 | Ocean Beach |
90 | Bucket 437 | Washington Beach |
91 | Pallet 50 | Southside |
92 | Pallet 154 | Southside |
93 | Pallet 432 | Peacock Bay |
94 | Pallet 108 | Salton |
95 | Pallet 353 | Downtown |
96 | Pallet 307 | Downtown |
97 | Pallet 346 | Crosstown |
98 | Pallet 434 | Ocean Beach |
99 | Pallet 113 | Ocean Beach |
100 | Pallet 253 | Ocean Beach |
101 | Pallet 134 | Ocean Beach |
102 | Pallet 234 | Ocean Beach |
103 | Pallet 328 | Ocean Beach |
104 | Chair 370 | Peacock Bay |
105 | Chair 286 | Tequesta |
106 | Chair 135 | Downtown |
107 | Chair 169 | Downtown |
108 | Chair 98 | La Perle |
109 | Chair 436 | Crosstown |
110 | Chair 337 | Decor District |
111 | Chair 145 | Ocean Beach |
112 | Chair 99 | Washington Beach |` },
      ],
    },
  ];

  // ----------------------------------------------------------------- build spots
  const P = window.PLACES, named = new Map();
  for (const kind of ["regions", "counties", "neighbourhoods", "places"]) for (const p of P[kind]) named.set(p.name.toLowerCase(), { pos: p.pos, kind });
  // How far below a printed label (map units from its centre) the first row of area pins starts,
  // so the pins never sit on the letters. Areas with no printed label just get a small gap.
  const GAP = { regions: 30, counties: 30, neighbourhoods: 16, places: 16, none: 8 };
  const resolve = (area) => {
    const a = ALIAS[area] || area, k = a.toLowerCase();
    if (named.has(k)) return { pos: named.get(k).pos, acc: "area", gap: GAP[named.get(k).kind] };
    if (EXTRA_AREAS[a]) return { pos: EXTRA_AREAS[a], acc: "area", gap: GAP.none };
    if (APPROX_AREAS[a]) return { pos: APPROX_AREAS[a], acc: "approx", gap: GAP.none };
    if (FEATURES[a]) return { pos: FEATURES[a], acc: "feature" };
    return null;
  };
  window.COLLECTIBLE_UNRESOLVED = [];
  // Area-level pins become small badges laid out in a tidy grid *under* the area's label (8 per row),
  // never above or on it. The app collapses each grid into one count bubble when zoomed out.
  const groups = new Map(); // "x,y" -> { anchor, gap, spots: [] }
  // Exact in-game positions (data/exact-spots.js, from gta6map.io) win over guide-area estimates.
  const EX = window.EXACT_SPOTS || { sets: {}, added: {} };
  const EXACT_SRC = { posSrc: "gta6map.io", posUrl: "https://gta6map.io/" };
  // Where-to-look hints for items that only have an exact spot, rewritten from the IGN GTA 6 guide.
  // Matched to our (gta6map.io) numbering through the named landmark next to each one, so numbers differ from IGN's.
  const ADDED_HINTS = {
    "no-flusher-tags": {
      1: "Painted on the sidewalk on Grape St, outside Jollies.",
      2: "On the sidewalk at Seaview Blvd and Shore Dr, outside the Hathaway Apartments.",
      3: "On the sidewalk at Koko Blvd and the Admiral Causeway, by the Luxx Artemis Heights building.",
      4: "On the sidewalk at Shore Dr and Huevo St, outside the Banana Hole bar.",
      5: "On the sidewalk on Huevo St, outside the Bean Machine coffee shop.",
      6: "On Portside Ln, where it curves round a blue-and-white apartment block.",
      7: "On the sidewalk by the cul-de-sac off Harborside Ave, at the Maritime Court apartments.",
      8: "On the sidewalk at D St and Atlantic Ave, outside Fuji Kitchen.",
      9: "On the sidewalk on Barlow St near the shore, by the Sea Scoop Cafe.",
      10: "On the sidewalk at Oleander Blvd and SW 4th St, outside Hotel Sapphire.",
      11: "On the sidewalk along Shore Dr, outside Positano Towers.",
      12: "On the sidewalk near Northside Ave, in front of the Wash Haus.",
      13: "On the sidewalk of a side road off Shorebeach Rd, by the High Tide Hotel.",
      14: "On the sidewalk on Mariposa Ave, by a tan-and-teal apartment block.",
      15: "On the sidewalk on Cabega St, by the Tootsie Katz shop.",
    },
  };
  for (const g of window.COLLECTIBLE_GROUPS) for (const s of g.sets) {
    s.spots = {};
    const exact = EX.sets[s.id] || {};
    for (const [n, name, area, pos] of EX.added[s.id] || []) {
      // items the guide hasn't published yet but whose exact spot is known
      const hint = ADDED_HINTS[s.id]?.[n] || "";
      s.spots[n] = { area, name, hint, pos, acc: "exact", ...EXACT_SRC, src: hint ? "IGN" : "", url: "" };
    }
    if (!s.list) continue;
    for (const line of s.list.trim().split("\n")) {
      const [n, name, areaRaw, hint = ""] = line.split("|").map((x) => x.trim());
      const [area, at] = areaRaw.split("@");
      const spot = { area, name, hint: hint || (s.photoOnly ? "The guide shows a photo only — look around this neighbourhood." : ""), src: s.src, url: s.url };
      if (exact[+n]) { spot.pos = exact[+n]; spot.acc = "exact"; Object.assign(spot, EXACT_SRC); if (s.photoOnly && !hint) spot.hint = ""; }
      else if (at) { spot.pos = at.split(",").map(Number); spot.acc = "feature"; }
      else {
        const r = resolve(area);
        if (!r) { window.COLLECTIBLE_UNRESOLVED.push(`${s.id} #${n}: ${area}`); continue; }
        spot.acc = r.acc;
        if (r.acc === "feature") spot.pos = r.pos;
        else {
          const key = r.pos.join(",");
          if (!groups.has(key)) groups.set(key, { anchor: r.pos, gap: r.gap, spots: [] });
          groups.get(key).spots.push(spot);
        }
      }
      s.spots[+n] = spot;
    }
  }
  const COLS = 8, SX = 16, SY = 17;
  for (const [key, grp] of groups) {
    const total = grp.spots.length, rows = Math.ceil(total / COLS);
    grp.spots.forEach((spot, i) => {
      const row = Math.floor(i / COLS), inRow = row === rows - 1 ? total - row * COLS : COLS, col = i % COLS;
      spot.pos = [Math.round(grp.anchor[0] + (col - (inRow - 1) / 2) * SX), Math.round(grp.anchor[1] + grp.gap + row * SY)];
      spot.cluster = key; spot.clusterAt = [grp.anchor[0], grp.anchor[1] + grp.gap];
    });
  }
})();
