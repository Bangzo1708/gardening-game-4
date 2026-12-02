// Game state for Kebun Langit: the garden, the wallet, the inventories and the day.
// Three floating islands, four beds each. A bed is empty, or holds one crop with
// banked growth points and a watered flag that resets every morning.
import { CROPS, cropById, isRipe } from './crops.js';
import { TOTAL_DAYS, GOAL_COINS, seasonForDay, rollWeather } from './seasons.js';

export const ISLANDS = [
  { cx: 250, cy: 300, name: 'Pulau Semi' },
  { cx: 640, cy: 330, name: 'Pulau Tengah' },
  { cx: 1030, cy: 300, name: 'Pulau Salju' },
];

// Bed rectangles are computed from the island centres so render and input agree.
export function bedRects() {
  const rects = [];
  for (const island of ISLANDS) {
    const ox = island.cx - 105;
    const oy = island.cy - 78;
    const spots = [
      { x: ox, y: oy }, { x: ox + 108, y: oy },
      { x: ox, y: oy + 82 }, { x: ox + 108, y: oy + 82 },
    ];
    for (const s of spots) rects.push({ x: s.x, y: s.y, w: 100, h: 74, island: island.name });
  }
  return rects;
}

export function emptyBed() {
  return { crop: null, growth: 0, watered: false };
}

export function newGame() {
  const state = {
    day: 1,
    coins: 45,
    goal: GOAL_COINS,
    totalDays: TOTAL_DAYS,
    beds: Array.from({ length: 12 }, () => emptyBed()),
    seeds: { wortel: 2, stroberi: 1, tomat: 1, jagung: 0, labu: 0, bulan: 0 },
    harvest: {},
    selectedSeed: 'wortel',
    tool: 'water',
    weather: { id: 'sun', label: '☀️ Cerah — hari yang bagus untuk berkebun', emoji: '☀️' },
    harvestedCount: 0,
    earnedTotal: 0,
    over: false,
    won: false,
    message: '',
  };
  return state;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const seedId = state.selectedSeed;
  if (bed.crop) return 'Bedeng ini sudah ditanami.';
  if ((state.seeds[seedId] || 0) <= 0) return 'Benih habis — beli di Toko Benih!';
  bed.crop = seedId;
  bed.growth = 0;
  bed.watered = false;
  state.seeds[seedId] -= 1;
  return null;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Tidak ada tanaman di sini.';
  if (bed.watered) return 'Sudah disiram hari ini.';
  bed.watered = true;
  return null;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Tidak ada tanaman di sini.';
  const crop = cropById(bed.crop);
  if (!isRipe(bed, crop)) return 'Belum berbuah — tunggu sampai matang!';
  state.harvest[bed.crop] = (state.harvest[bed.crop] || 0) + 1;
  state.harvestedCount += 1;
  state.beds[bedIndex] = emptyBed();
  return null;
}

export function clearBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Bedeng sudah kosong.';
  state.beds[bedIndex] = emptyBed();
  return null;
}

// Advance one day: watered beds (or rain) bank growth, the season may turn,
// and day 28 ending closes the game against the coin goal.
export function endDay(state, random) {
  if (state.over) return;
  const season = seasonForDay(state.day);
  const raining = state.weather.id === 'rain';
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = cropById(bed.crop);
    if (bed.watered || raining) {
      bed.growth += crop.season === season.id ? 2 : 1;
    }
    bed.watered = false;
  }
  state.day += 1;
  if (state.day > state.totalDays) {
    state.over = true;
    state.won = state.coins >= state.goal;
    return;
  }
  state.weather = rollWeather(random);
}

// Demo presets used by screenshot links (?shot=cover|water|shop|harvest):
// the same real game, pre-arranged so every screenshot shows its best garden.
export function applyShotPreset(state, shot) {
  const setBed = (i, crop, growth, watered) => {
    state.beds[i] = { crop, growth, watered: !!watered };
  };
  if (shot === 'cover') {
    state.day = 10; state.coins = 128;
    state.seeds = { wortel: 3, stroberi: 2, tomat: 4, jagung: 1, labu: 2, bulan: 1 };
    state.harvest = { wortel: 3, tomat: 2 };
    setBed(0, 'wortel', 0, true); setBed(1, 'wortel', 1, false);
    setBed(2, 'stroberi', 2, true); setBed(3, 'tomat', 3, false);
    setBed(4, 'tomat', 4, true); setBed(5, 'jagung', 2, true);
    setBed(6, 'labu', 3, false); setBed(7, 'bulan', 1, true);
    setBed(8, 'stroberi', 4, true); setBed(9, 'wortel', 3, false);
    setBed(10, 'jagung', 5, true); setBed(11, 'labu', 4, false);
    state.tool = 'water';
  } else if (shot === 'water') {
    state.day = 9; state.coins = 96;
    state.seeds = { wortel: 2, stroberi: 2, tomat: 3, jagung: 1, labu: 1, bulan: 0 };
    state.harvest = { wortel: 1 };
    setBed(4, 'tomat', 2, false); setBed(5, 'tomat', 3, true);
    setBed(6, 'jagung', 1, false); setBed(7, 'labu', 2, true);
    setBed(0, 'wortel', 3, true); setBed(1, 'stroberi', 1, false);
    state.tool = 'water';
    state.weather = { id: 'sun', label: '☀️ Cerah — hari yang bagus untuk berkebun', emoji: '☀️' };
  } else if (shot === 'shop') {
    state.day = 15; state.coins = 214;
    state.seeds = { wortel: 1, stroberi: 1, tomat: 2, jagung: 0, labu: 3, bulan: 0 };
    state.harvest = { tomat: 4, jagung: 2 };
    setBed(0, 'labu', 1, true); setBed(1, 'labu', 3, false);
    setBed(4, 'jagung', 4, true); setBed(5, 'tomat', 4, true);
    setBed(8, 'bulan', 0, false); setBed(9, 'wortel', 2, true);
    state.tool = 'plant'; state.selectedSeed = 'labu';
  } else if (shot === 'harvest') {
    state.day = 21; state.coins = 342;
    state.seeds = { wortel: 2, stroberi: 1, tomat: 2, jagung: 1, labu: 2, bulan: 2 };
    state.harvest = { wortel: 5, tomat: 4, labu: 3, stroberi: 2 };
    setBed(0, 'labu', 5, true); setBed(1, 'tomat', 4, true);
    setBed(2, 'stroberi', 4, true); setBed(3, 'wortel', 3, true);
    setBed(4, 'jagung', 6, true); setBed(5, 'bulan', 5, true);
    setBed(8, 'labu', 5, true); setBed(9, 'tomat', 4, true);
    state.tool = 'harvest';
    state.harvestedCount = 14;
  }
  state.weather = state.weather || { id: 'sun', label: '☀️ Cerah', emoji: '☀️' };
}

export { CROPS };
