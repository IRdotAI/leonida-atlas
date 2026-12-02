/*
 * Collectible sets — spoiler-free names & counts only (community-tracked; may change with patches).
 * Source for set names/counts: the gtaweb.eu GTA VI map category list (checked 2026-12-02). Verify in-game before adding spots.
 *
 * Every item can carry a verified spot:  spots: { 3: [x, y], 7: [x, y] }   (item number -> map coords)
 * Items without a verified spot can be pinned by players ("Pin it" in the sidebar) — saved locally.
 * To contribute verified spots, add them here and open a pull request.
 */
window.COLLECTIBLE_GROUPS = [
  {
    id: "cards", name: "Collectible Cards", sets: [
      { id: "vc-flamingos", name: "Vice City Flamingos", count: 24, color: "#ff4f8b" },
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
