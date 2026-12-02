/*
 * Vehicles — every entry from the mygta.gg vehicle list (names, brands, classes only; spoiler-free).
 * Format per line: "Name | Brand | Class". Brand "-" = unbranded / generic.
 * Standouts are special-livery variants; the UI hides their names behind a tap-to-reveal shield by default.
 */
(function () {
  const groups = {
    "Sports & Super": `
'85 Übermacht Sentinel | Übermacht | Sports
'88 Pfister Comet | Pfister | Sports
'95 Grotti Cheetah | Grotti | Super
Ultimate Edition '95 Grotti Cheetah | Grotti | Sports
'96 Pegassi Infernus | Pegassi | Super
Benefactor Schafter V12 | Benefactor | Sports
Bravado Banshee | Bravado | Sports
Granforma Zorrusso | Granforma | Super
Grotti Carbonizzare | Grotti | Sports
Grotti Itali RSX | Grotti | Super
Invetero Coquette | Invetero | Sports
Invetero Coquette D10 | Invetero | Sports
Pegassi Tempesta | Pegassi | Super
Pegassi Vitello | Pegassi | Super
Pfister Comet S2 | Pfister | Sports
Pfister Growler | Pfister | Sports
Pfister Neon | Pfister | Sports
Piccia Furia | Piccia | Super
Progen Emerus | Progen | Super
Red Sports Car | - | Sports
Truffade Nero | Truffade | Sports`,
    "Muscle": `
'55 Vapid Stanier | Vapid | Muscle
'64 Invetero Coquette | Invetero | Muscle
'65 Albany Buccaneer | Albany | Muscle
'65 Vapid Dominator | Vapid | Muscle
'68 Classique Stallion | Classique | Muscle
'69 Bravado Gauntlet Custom | Bravado | Muscle
'72 Declasse Tulip | Declasse | Muscle
'74 Declasse Vamos | Declasse | Muscle
'77 Albany Manana | Albany | Muscle
'77 Imponte Phoenix | Imponte | Muscle
'78 Declasse Tulip M-100 | Declasse | Muscle
Bravado Gauntlet Hellfire | Bravado | Muscle
Declasse Vigero ZX Convertible | Declasse | Muscle
Vapid Dominator | Vapid | Muscle
Vapid Dominator ASP | Vapid | Muscle
Vapid Dominator GT | Vapid | Muscle`,
    "Everyday": `
'07 Bravado Buffalo | Bravado | Sedan
'19 Bravado Buffalo | Bravado | Sedan
'20 Declasse Impaler | Declasse | Sedan
'32 Vapid Hustler | Vapid | Coupe
'61 Sirius Sungrazer | Sirius | Sedan
'70 Vapid Reclaimer | Vapid | Pickup & Truck
'74 Bravado Youga | Bravado | Van
'78 Osprey Journey | Osprey | Van
'80 Declasse Impaler | Declasse | Sedan
'81 Declasse Walton | Declasse | Pickup & Truck
'82 Canis Crawler | Canis | SUV
'82 Imponte Ruiner | Imponte | Coupe
'83 Willard Moocher | Willard | Van
'84 Declasse Bobcat XL | Declasse | Pickup & Truck
'85 Albany Emperor | Albany | Sedan
'85 Dinka Blista | Dinka | Coupe
'85 Karin Futo | Karin | Coupe
'86 Declasse Rancher | Declasse | Pickup & Truck
'90 Willard Lasso | Willard | Coupe
'92 Willard Grouse | Willard | Sedan
'95 Bravado Bison 900 | Bravado | Pickup & Truck
'95 Declasse Impaler SZ | Declasse | Sedan
'97 Maibatsu Penumbra FF | Maibatsu | Coupe
'98 Declasse Burrito | Declasse | Van
'98 Karin Feroci | Karin | Sedan
'98 Vapid Stanier | Vapid | Sedan
Albany Cavalcade XL | Albany | SUV
Albany Primo | Albany | Sedan
Albany V-STR | Albany | Sedan
Ascot Paragon | Ascot | Coupe
Benefactor Dubsta | Benefactor | SUV
Benefactor Schafter S | Benefactor | Sedan
Benefactor Spritz | Benefactor | Van
Benefactor XLS | Benefactor | SUV
BF Greta | BF | Sedan
Bravado Bison | Bravado | Pickup & Truck
Bravado Bison 1800 | Bravado | Pickup & Truck
Bravado Bison 3800 | Bravado | Pickup & Truck
Bravado Bogan | Bravado | Sedan
Bravado Dorado | Bravado | SUV
Bravado Gresley XT | Bravado | SUV
Bravado Sojourn | Bravado | Van
Brute Boxville | Brute | Van
Buckingham Jubilee | Buckingham | SUV
Buckingham Windsor Drop | Buckingham | Coupe
Canis Kamacho | Canis | SUV
Canis Mesa | Canis | SUV
Coil Raiden | Coil | Sedan
Declasse Akane | Declasse | Coupe
Declasse Granger | Declasse | SUV
Declasse Granger 3600LX | Declasse | SUV
Dinka Chavos XS | Dinka | Sedan
Dinka Sugoi | Dinka | Sedan
Dundreary Landstalker XL | Dundreary | SUV
Emperor Vectre | Emperor | Coupe
Fathom FR36 | Fathom | Coupe
Gallivanter Baller | Gallivanter | SUV
Gallivanter Baller ST-D | Gallivanter | SUV
Karin Allander | Karin | SUV
Karin Asterope GZ | Karin | Sedan
Karin Contender | Karin | Pickup & Truck
Karin Intruder | Karin | Sedan
Karin Vivanite | Karin | Van
Maibatsu Penumbra | Maibatsu | Coupe
Obey Animus | Obey | Sedan
Obey Tailgater S | Obey | Sedan
Ocelot Jugular | Ocelot | Sedan
Pegassi Toros | Pegassi | SUV
Pfister Astron | Pfister | SUV
Übermacht Apoc | Übermacht | Coupe
Übermacht Cypher | Übermacht | Coupe
Übermacht Rebla GTS | Übermacht | SUV
Vapid Aleutian | Vapid | SUV
Vapid Caracara 4x4 | Vapid | Pickup & Truck
Vapid Ganado | Vapid | Pickup & Truck
Vapid Lowline | Vapid | Sedan
Vapid Montagne | Vapid | SUV
Vapid Montagne Pickup | Vapid | Pickup & Truck
Vapid Montagne XL | Vapid | SUV
Vapid Reclaimer | Vapid | Pickup & Truck
Vapid Riata | Vapid | Pickup & Truck
Vapid Rumpo | Vapid | Van
Vapid Sandking XL | Vapid | Pickup & Truck
Vapid Sandking XT | Vapid | Pickup & Truck
Vapid Shifter | Vapid | Van
Vapid Shuttle | Vapid | Van
Vapid Speedo | Vapid | Van
Vapid Stanier G2 | Vapid | Sedan
Willard Transient | Willard | Sedan`,
    "Off-Road": `
'67 Vapid Dominator Buggy | Vapid | Off-Road
Mer-Can Blast | Mer-Can | Off-Road
Vapid Marshall | Vapid | Off-Road`,
    "Bikes": `
Del Perro Erode | Del Perro | Motorcycle
Del Perro Scorcher | Del Perro | Motorcycle
Dinka Double-T | Dinka | Motorcycle
Dinka Enduro | Dinka | Motorcycle
LCC Avarus | LCC | Motorcycle
Maibatsu Sanchez | Maibatsu | Motorcycle
Nagasaki Carbon RS | Nagasaki | Motorcycle
Nagasaki SFB 1000 | Nagasaki | Motorcycle
Nagasaki Street Blazer | Nagasaki | Motorcycle
Principe Alvino V1 | Principe | Motorcycle
Principe Esskey | Principe | Motorcycle
Principe Lectro | Principe | Motorcycle
Übermacht FCR 1000 | Übermacht | Motorcycle
Walter Cruiser | Walter | Motorcycle
Walter Lombike | Walter | Motorcycle
Western Nightblade | Western | Motorcycle
Western Sovereign 107 | Western | Motorcycle
Tuff BMX | Tuff | Bicycle & Scooter
Maibatsu Boomazoom | Maibatsu | Bicycle & Scooter
Nagasaki Nimbe | Nagasaki | Bicycle & Scooter
Shift-E Fan-E | Shift-E | Bicycle & Scooter
Taci Ragno | Taci | Bicycle & Scooter`,
    "Commercial": `
'80 Interstate Yankee | Interstate | Service & Utility
'81 Jobuilt Phantom Custom | Jobuilt | Truck
'97 Interstate Benson | Interstate | Truck
B3000 Excavator | - | Construction
Cartright Biff | Cartright | Truck
Cartright Hauler | Cartright | Truck
Declasse D7700 | Declasse | Truck
HVY Bulldozer | HVY | Construction
Jobuilt MB2-10 | Jobuilt | Truck
Jobuilt Rubble | Jobuilt | Truck
Lifta | - | Service & Utility
Maibatsu Iota | Maibatsu | Truck
Maibatsu Mule | Maibatsu | Truck
MTL CR5013 | MTL | Construction
Stanley Furrow TC 2350 | Stanley | Construction
Taxi | - | Public Transport
TH42 Telehandler | - | Service & Utility
Vapid Guardian TX2 | Vapid | Truck
Whiffler Bus | Whiffler | Public Transport
Whiffler Dashound | Whiffler | Public Transport
Brute Stockade | Brute | Armored`,
    "Emergency": `
'99 Interstate Stockade | Interstate | Armored
Declasse Ambulance | Declasse | Ambulance
MTL Pumper | MTL | Fire
Police Cars | - | Police
Police Helicopter | - | Police`,
    "Aircraft": `
Bottcher Duster | Bottcher | Plane
Mammoth Dodo | Mammoth | Plane
Banner Plane | - | Plane
Private Jet | - | Plane
Buckingham Volatus | Buckingham | Helicopter
Nagasaki Sea Sparrow | Nagasaki | Helicopter
Helicopter | - | Helicopter`,
    "Boats": `
Airgator Airboat 09 | Airgator | Airboat
Airboat | - | Airboat
Bombora S23 CCS | Bombora | Speedboat
Calder CB69 | Calder | Speedboat
Calder Marquis | Calder | Yacht & Cruiser
Calder Shasa | Calder | Speedboat
Calder Torlan | Calder | Speedboat
Calder Yakuruna | Calder | Yacht & Cruiser
Clarion | - | Work Boat
Crest Kayak | Crest | Kayak & Paddle
Hulls Sea Enchantress | Hulls | Yacht & Cruiser
Lure Predator L20S | Lure | Speedboat
Lure Predator L35P | Lure | Speedboat
Nagasaki Tao | Nagasaki | Speedboat
Rugger Hemming | Rugger | Work Boat
Rugger Rhode | Rugger | Work Boat
Seashark Hydroblast | Seashark | Jet Ski
Seashark Sedna | Seashark | Jet Ski
Speedophile Seashark | Speedophile | Jet Ski
Shitzu Squalo (Ultimate Edition) | Shitzu | Speedboat
Speeder 700 GT | Speeder | Speedboat
Fishing Boat | - | Work Boat
Motor Yacht | - | Yacht & Cruiser
Speedboat | - | Speedboat`,
    "Military": `
Hauners P-996 Lazer | Hauners | Jet`,
    "Standout": `
Beer Monster Marshall | Vapid | Off-Road
Black Moth Kamacho | Canis | SUV
Bloodbath Phoenix | Imponte | Muscle
Bourbon Windsor | Buckingham | Coupe
Charred Toros | Pegassi | SUV
Diamond Jubilee | Buckingham | SUV
Dolce Vita RSX | Grotti | Super
Enforcer Coquette | Invetero | Sports
Firebug Dominator | Vapid | Muscle
Gold Rush Tempesta | Pegassi | Super
Lustrous Toros | Pegassi | SUV
Nightlight Schafter | Benefactor | Sedan
Pink Gin Tulip | Declasse | Muscle
Purple Drank Emerus | Progen | Super
Red Hot Hustler | Vapid | Coupe
Royal Ruby Emerus | Progen | Super
Smuggler Caracara | Vapid | Pickup & Truck
Vanessa's Growler | Pfister | Sports
Venomous Marshall | Vapid | Off-Road
Vice Vinyl Coquette | Invetero | Sports`,
  };

  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const list = [];
  for (const [group, block] of Object.entries(groups)) {
    for (const line of block.trim().split("\n")) {
      const [name, brand, cls] = line.split("|").map((s) => s.trim());
      list.push({ id: slug(group + "-" + name), name, brand: brand === "-" ? "" : brand, cls, group, standout: group === "Standout" });
    }
  }
  window.VEHICLE_GROUPS = Object.keys(groups);
  window.VEHICLES = list;
})();
