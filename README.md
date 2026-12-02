# Leonida Atlas — spoiler-free GTA VI map

An interactive, **spoiler-free** map of the State of Leonida, built on Rockstar's official "Visit Leonida" map. It has a gtaweb-style sidebar, collectible trackers and a vehicle catalogue. It's a static site with no build step, so it runs on GitHub Pages as is.

## Features
- **Official map + sidebar.** The six regions, five counties, 20 Vice City neighbourhoods and 42 towns and landmarks, all named and placed from the official map. Click any entry and the map flies to it and opens its card.
- **Collectibles.** 25 sets with 712 items. All **24 Vice City Flamingos** are pinned in their neighbourhoods, each with a hint for the exact spot and a source. Tick items off as you find them. You can also **Pin** your own spot for any item, and drag your pins to adjust them.
- **My pins.** Drop and rename your own markers.
- **Vehicles.** 218 named models from the mygta.gg list, with search, category chips, brand filter, sorting and a "My garage" tracker. Standout vehicles stay hidden until you reveal them.
- **Saved locally.** Progress lives in `localStorage`. You can export and import it as JSON.
- **Works everywhere.** Desktop sidebar on large screens, swipe-up bottom sheet on phones. Supports keyboard shortcuts (`/`, `M`, `V`, `Esc`) and deep links such as `#/map/little-cuba` and `#/vehicles/Boats`.

## Deploy to GitHub Pages
1. Push this folder to the `main` branch of a GitHub repository.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. This is a one-time setting.
3. The **Deploy to GitHub Pages** workflow runs on every push to `main`. Your site will be at `https://<you>.github.io/<repo>/`.

## Run locally
```bash
node tools/serve.mjs   # then open http://localhost:5173
```

## Editing data
| File | What's in it |
|---|---|
| `data/places.js` | Map image and size (`MAP_INFO`), plus regions, counties, neighbourhoods and places as `[x, y]` on a 1460×2000 grid. |
| `data/collectibles.js` | Collectible sets. Add spots as `spots: { n: { pos, area, acc, name, hint, src } }`. |
| `data/vehicles.js` | One vehicle per line: `Name \| Brand \| Class`. |
| `assets/leonida-map.jpg` | The base map, with its white border cropped off. `MAP_INFO.crop` says where it sits on the 1460×2000 grid, so a higher-res copy cropped the same way needs no coordinate changes. |

When you hover over the map, the bottom-left corner shows `x · y` coordinates, so you can read off positions. Run `node tools/check-data.mjs` to validate your edits.

**Spoiler policy:** descriptions cover geography only. Never add story, mission or character details.

---
Map © Rockstar Games. This is a non-commercial fan project, not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. The layout is inspired by gtaweb.eu. The vehicle list was compiled from mygta.gg. Flamingo hints come from PowerPyx, cross-checked with LeonidaInfo.
