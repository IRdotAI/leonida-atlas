# Leonida Atlas — spoiler-free GTA VI map

An interactive, **spoiler-free** map of the State of Leonida with a gtaweb-style sidebar, collectible trackers (Vice City Flamingos and 24 other sets) and a catalogue of every vehicle. It's a static site with no build step, so it runs on GitHub Pages as is.

## Features
- **Map + sidebar.** Regions, Vice City districts and points of interest. Click any entry and the map flies to it and opens its card.
- **Collectibles.** 25 sets with 712 items in total. Tick items off as you find them. When an item has no verified spot yet, use **Pin** to mark where you found it. Your pins can be dragged to adjust them.
- **My pins.** Drop and rename your own markers.
- **Vehicles.** 229 entries (from the mygta.gg list) with search, category chips, brand filter, sorting and a "My garage" tracker. Standout vehicles stay hidden until you tap to reveal them.
- **Saved locally.** Progress lives in `localStorage`. You can export and import it as JSON.
- **Works everywhere.** Desktop sidebar on large screens, swipe-up bottom sheet on phones. Supports keyboard shortcuts (`/`, `M`, `V`, `Esc`) and deep links such as `#/map/ocean-beach` and `#/vehicles/Boats`.

## Deploy to GitHub Pages
1. Create a new GitHub repository and push this folder to its `main` branch:
   ```bash
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. This is a one-time setting.
3. The **Deploy to GitHub Pages** workflow runs on every push to `main`. You can also start it from the Actions tab with **Run workflow**. Your site will be at `https://<you>.github.io/<repo>/`.

## Run locally
Open `index.html` directly in a browser, or serve the folder:
```bash
node tools/serve.mjs   # then open http://localhost:5173
```

## Editing data
| File | What's in it |
|---|---|
| `data/places.js` | Regions, districts and POIs as `[x, y]` coordinates on the 1000×1200 map. Each has a `status` of `official`, `seen` or `approx`. |
| `data/collectibles.js` | Collectible sets. Add verified spots with `spots: { 3: [x, y] }`. |
| `data/vehicles.js` | One vehicle per line: `Name \| Brand \| Class`. |
| `tools/build-map.mjs` | Generates `assets/leonida.svg`, the original illustrated map. |

When you hover over the map, the bottom-left corner shows `x · y` coordinates, so you can read off positions for new entries. Run `node tools/check-data.mjs` to validate your edits.

**Spoiler policy:** descriptions cover geography and atmosphere only. Never add story, mission or character details.

---
Fan project, not affiliated with Rockstar Games or Take-Two Interactive. The layout is inspired by gtaweb.eu and the vehicle list was compiled from mygta.gg.
