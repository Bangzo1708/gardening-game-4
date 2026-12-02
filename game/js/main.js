// Kebun Langit — main wiring: game loop, HUD, shop, day flow and tiny synth sounds.
// The garden is drawn on one canvas; the calendar, inventories and shop are DOM.
import { CROPS, cropById, sellPrice } from './crops.js';
import { SEASONS, seasonForDay, TOTAL_DAYS, GOAL_COINS } from './seasons.js';
import { newGame, plantSeed, waterBed, harvestBed, clearBed, endDay, applyShotPreset, bedRects } from './state.js';
import { renderGarden, makeParticles, spawnDroplets, spawnSparkles } from './render.js';
import { bedAtPoint, describeBed, handleKey } from './input.js';
import { renderSeedCards, renderHarvestChips, renderShopList } from './shop.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const particles = makeParticles();
const clouds = [
  { x: 80, y: 70, s: 1.0, speed: 6, alpha: 0.95 },
  { x: 420, y: 46, s: 0.7, speed: 9, alpha: 0.8 },
  { x: 760, y: 90, s: 1.2, speed: 5, alpha: 0.9 },
  { x: 1080, y: 50, s: 0.8, speed: 8, alpha: 0.75 },
  { x: 560, y: 150, s: 0.6, speed: 11, alpha: 0.6 },
];

let state = newGame();
let hoverBed = null;
let toastTimer = null;

// --- tiny synth: one oscillator blip per action, no audio files ---
let audioCtx = null;
function blip(freq, dur, type) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (err) { /* sound is decoration; the game plays on without it */ }
}

// --- HUD ---
const dayLabel = document.getElementById('dayLabel');
const seasonLabel = document.getElementById('seasonLabel');
const coinsLabel = document.getElementById('coinsLabel');
const goalLabel = document.getElementById('goalLabel');
const calendarStrip = document.getElementById('calendarStrip');
const weatherBadge = document.getElementById('weatherBadge');
const seedCards = document.getElementById('seedCards');
const harvestCards = document.getElementById('harvestCards');
const sellBtn = document.getElementById('sellBtn');
const plotTip = document.getElementById('plotTip');
const toastEl = document.getElementById('toast');
const endOverlay = document.getElementById('endOverlay');
const shopPanel = document.getElementById('shopPanel');
const helpPanel = document.getElementById('helpPanel');

function showToast(text, ok) {
  toastEl.textContent = text;
  toastEl.style.background = ok === false ? '#c62828' : '#2e7d32';
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function renderCalendar() {
  calendarStrip.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const cell = document.createElement('div');
    const seasonIdx = Math.floor((d - 1) / 7);
    cell.className = 'calDay' +
      (seasonIdx === 1 ? ' s-summer' : seasonIdx === 2 ? ' s-autumn' : seasonIdx === 3 ? ' s-winter' : '') +
      (d < state.day ? ' past' : '') + (d === state.day ? ' today' : '');
    cell.textContent = d;
    calendarStrip.appendChild(cell);
  }
}

function renderHud() {
  const season = seasonForDay(Math.min(state.day, TOTAL_DAYS));
  dayLabel.textContent = `${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`;
  seasonLabel.textContent = `${season.emoji} ${season.name}`;
  coinsLabel.textContent = `🪙 ${state.coins}`;
  goalLabel.textContent = `${state.coins} / ${GOAL_COINS}`;
  weatherBadge.textContent = state.weather.label;
  renderCalendar();
  renderSeedCards(state, seedCards, (id) => {
    state.selectedSeed = id;
    state.tool = 'plant';
    syncToolButtons();
    renderHud();
    blip(520, 0.08, 'triangle');
  });
  renderHarvestChips(state, harvestCards);
  const hasHarvest = Object.values(state.harvest).some((n) => n > 0);
  sellBtn.disabled = !hasHarvest;
  renderShopList(state, document.getElementById('shopList'), buySeed);
}

function syncToolButtons() {
  document.querySelectorAll('.toolBtn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });
  canvas.style.cursor = state.tool === 'water' ? 'crosshair' : 'pointer';
}

function useToolOnBed(bedIndex) {
  let msg = null;
  if (state.tool === 'plant') {
    msg = plantSeed(state, bedIndex);
    if (!msg) { blip(440, 0.12, 'triangle'); showToast(`🌱 ${cropById(state.selectedSeed).name} ditanam!`); }
  } else if (state.tool === 'water') {
    msg = waterBed(state, bedIndex);
    if (!msg) {
      blip(300, 0.2, 'sine');
      const rect = bedRects()[bedIndex];
      spawnDroplets(particles, rect.x + rect.w / 2, rect.y + 10);
      showToast('💧 Disiram! Tanaman akan tumbuh besok.');
    }
  } else if (state.tool === 'harvest') {
    const before = state.beds[bedIndex].crop;
    msg = harvestBed(state, bedIndex);
    if (!msg) {
      blip(880, 0.15, 'triangle');
      setTimeout(() => blip(1100, 0.15, 'triangle'), 90);
      const crop = cropById(before);
      showToast(`🧺 Panen ${crop.name}! Jual di bar panen.`);
    }
  } else if (state.tool === 'clear') {
    msg = clearBed(state, bedIndex);
    if (!msg) { blip(200, 0.1, 'square'); showToast('⛏️ Bedeng dibersihkan.'); }
  }
  if (msg) showToast(msg, false);
  renderHud();
}

function buySeed(cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seed) { showToast('Koin tidak cukup!', false); return; }
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.selectedSeed = cropId;
  blip(660, 0.1, 'triangle');
  showToast(`🛒 Beli 1 benih ${crop.name} (${crop.seed}🪙).`);
  renderHud();
}

function sellAllHarvest() {
  const season = seasonForDay(Math.min(state.day, TOTAL_DAYS));
  let total = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n <= 0) continue;
    total += sellPrice(cropById(id), season.id) * n;
    count += n;
    state.harvest[id] = 0;
  }
  if (count === 0) return;
  state.coins += total;
  state.earnedTotal += total;
  blip(990, 0.18, 'triangle');
  setTimeout(() => blip(1320, 0.2, 'triangle'), 100);
  showToast(`💰 Terjual ${count} panen — dapat ${total}🪙!`);
  renderHud();
  checkEnd();
}

function doEndDay() {
  if (state.over) return;
  endDay(state, Math.random);
  blip(330, 0.25, 'sine');
  if (state.over) {
    showEndScreen();
  } else {
    const season = seasonForDay(state.day);
    showToast(`🌙 Hari ${state.day} — Musim ${season.name}. ${state.weather.label}`);
    // Sparkle the ripe beds at dawn.
    const rects = bedRects();
    state.beds.forEach((bed, i) => {
      if (bed.crop) spawnSparkles(particles, rects[i].x + rects[i].w / 2, rects[i].y + rects[i].h / 2);
    });
  }
  renderHud();
}

function checkEnd() {
  if (!state.over && state.coins >= GOAL_COINS) {
    // Reaching the goal early still lets the garden finish the month,
    // but the win banner shows at once in the toast.
    showToast(`🎉 Target ${GOAL_COINS}🪙 tercapai! Lanjutkan sampai Hari 28!`);
  }
}

function showEndScreen() {
  const won = state.won;
  document.getElementById('endTitle').textContent = won ? '🎉 PANEN RAYA!' : '🌙 MUSIM BERAKHIR';
  document.getElementById('endText').textContent = won
    ? `Kebun langitmu sukses besar! Kamu mengumpulkan ${state.coins} koin — melewati target ${GOAL_COINS} koin dalam 28 hari.`
    : `28 hari berlalu. Kamu mengumpulkan ${state.coins} koin dari target ${GOAL_COINS} koin. Coba lagi — tanam benih musimnya!`;
  document.getElementById('endStats').innerHTML =
    `🪙 Koin akhir: ${state.coins}<br>🧺 Total panen: ${state.harvestedCount}<br>💰 Total penjualan: ${state.earnedTotal}🪙`;
  endOverlay.classList.remove('hidden');
  blip(won ? 880 : 220, 0.4, 'triangle');
}

// --- events ---
canvas.addEventListener('click', (ev) => {
  if (state.over) return;
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  const bed = bedAtPoint(x, y);
  if (bed === null) return;
  useToolOnBed(bed);
});

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  hoverBed = bedAtPoint(x, y);
  if (hoverBed === null) {
    plotTip.classList.add('hidden');
    return;
  }
  plotTip.textContent = describeBed(state, hoverBed);
  plotTip.classList.remove('hidden');
  plotTip.style.left = `${ev.clientX - rect.left + 14}px`;
  plotTip.style.top = `${ev.clientY - rect.top + 10}px`;
});
canvas.addEventListener('mouseleave', () => { hoverBed = null; plotTip.classList.add('hidden'); });

document.querySelectorAll('.toolBtn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.tool = btn.dataset.tool;
    syncToolButtons();
    blip(520, 0.07, 'triangle');
  });
});
document.getElementById('endDayBtn').addEventListener('click', doEndDay);
sellBtn.addEventListener('click', sellAllHarvest);
document.getElementById('shopBtn').addEventListener('click', () => { renderHud(); shopPanel.classList.remove('hidden'); });
document.getElementById('shopClose').addEventListener('click', () => shopPanel.classList.add('hidden'));
document.getElementById('helpBtn').addEventListener('click', () => helpPanel.classList.remove('hidden'));
document.getElementById('helpClose').addEventListener('click', () => helpPanel.classList.add('hidden'));
document.getElementById('againBtn').addEventListener('click', () => {
  state = newGame();
  endOverlay.classList.add('hidden');
  syncToolButtons();
  renderHud();
  showToast('🌱 Kebun baru dimulai! Semoga panen melimpah.');
});
window.addEventListener('keydown', (ev) => {
  if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'BUTTON' && ev.key === ' ')) return;
  const handled = handleKey(state, ev.key, {
    setTool: (t) => { state.tool = t; syncToolButtons(); },
    cycleSeed: (dir) => {
      const i = CROPS.findIndex((c) => c.id === state.selectedSeed);
      state.selectedSeed = CROPS[(i + dir + CROPS.length) % CROPS.length].id;
      state.tool = 'plant';
      syncToolButtons();
      renderHud();
    },
    endDay: doEndDay,
    closePanels: () => { shopPanel.classList.add('hidden'); helpPanel.classList.add('hidden'); },
  });
  if (handled) ev.preventDefault();
});

// --- screenshot presets: ?shot=cover|water|shop|harvest ---
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(state, shot);
  if (shot === 'shop') shopPanel.classList.remove('hidden');
  if (shot === 'water') {
    // Hover the can over a tomato bed so droplets and the highlight read in one frame.
    hoverBed = 4;
    spawnDroplets(particles, 640, 300);
  }
}

// --- animation loop ---
let lastTime = 0;
function frame(now) {
  const t = now || 0;
  const dt = Math.min(50, t - lastTime);
  lastTime = t;
  // Update particles.
  for (const d of particles.drops) { d.y += d.vy; d.x += d.vx; d.life -= 1; }
  particles.drops = particles.drops.filter((d) => d.life > 0 && d.y < 520);
  for (const m of particles.motes) { m.y += m.vy; m.life -= 1; }
  particles.motes = particles.motes.filter((m) => m.life > 0);
  if (particles.leaves.length < 14) {
    particles.leaves.push({ x: Math.random() * 1280, y: -10, r: 2 + Math.random() * 3, vy: 0.5 + Math.random() });
  }
  for (const leaf of particles.leaves) {
    leaf.y += leaf.vy;
    leaf.x += Math.sin((t + leaf.y * 3) / 400) * 0.6;
    if (leaf.y > 570) { leaf.y = -10; leaf.x = Math.random() * 1280; }
  }
  // Watering droplets fall on the hovered bed while the can is out.
  if (state.tool === 'water' && hoverBed !== null && Math.random() < 0.4) {
    const rect = bedRects()[hoverBed];
    spawnDroplets(particles, rect.x + rect.w / 2, rect.y + 6);
  }
  renderGarden(ctx, state, hoverBed, particles, t, clouds);
  requestAnimationFrame(frame);
}

syncToolButtons();
renderHud();
requestAnimationFrame(frame);
