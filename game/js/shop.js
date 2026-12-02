// Shop and inventory panels for Kebun Langit: seed cards, harvest chips and
// the seed shop list, all rendered into the bottom bar and the shop overlay.
import { CROPS, sellPrice } from './crops.js';
import { seasonForDay } from './seasons.js';

const SEASON_LABEL = { spring: '🌱 Semi', summer: '☀️ Panas', autumn: '🍂 Gugur', winter: '❄️ Salju' };

export function renderSeedCards(state, container, onSelect) {
  container.innerHTML = '';
  const season = seasonForDay(state.day);
  for (const crop of CROPS) {
    const card = document.createElement('div');
    card.className = 'seedCard' + (state.selectedSeed === crop.id ? ' selected' : '');
    const inSeason = crop.season === season.id;
    card.innerHTML =
      `<div class="emoji">${crop.emoji}</div>` +
      `<div class="sname">${crop.name}</div>` +
      `<div class="smeta">${crop.need} hari • jual ${crop.sell}🪙</div>` +
      `<div class="seasonTag${inSeason ? ' hot' : ''}">${SEASON_LABEL[crop.season]}${inSeason ? ' ★' : ''}</div>` +
      `<div class="scount">${state.seeds[crop.id] || 0}</div>`;
    card.addEventListener('click', () => onSelect(crop.id));
    container.appendChild(card);
  }
}

export function renderHarvestChips(state, container) {
  container.innerHTML = '';
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  if (ids.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'harvestEmpty';
    empty.textContent = 'Belum ada panen — tanam & siram dulu!';
    container.appendChild(empty);
    return;
  }
  for (const id of ids) {
    const crop = CROPS.find((c) => c.id === id);
    const chip = document.createElement('div');
    chip.className = 'harvestChip';
    chip.textContent = `${crop.emoji} ${crop.name} ×${state.harvest[id]}`;
    container.appendChild(chip);
  }
}

export function renderShopList(state, container, onBuy) {
  container.innerHTML = '';
  const season = seasonForDay(state.day);
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'shopRow';
    const inSeason = crop.season === season.id;
    row.innerHTML =
      `<div class="emoji">${crop.emoji}</div>` +
      `<div class="sinfo"><b>${crop.name}</b> ${inSeason ? '<span style="color:#e65100;font-weight:800">★ MUSIMNYA!</span>' : ''}` +
      `<div>${crop.need} hari tumbuh • jual ${sellPrice(crop, season.id)}🪙${inSeason ? ' (harga musim +50%)' : ''} • musim ${SEASON_LABEL[crop.season]}</div></div>` +
      `<div class="sprice">${crop.seed}🪙</div>`;
    const btn = document.createElement('button');
    btn.className = 'buyBtn';
    btn.textContent = 'Beli';
    btn.disabled = state.coins < crop.seed;
    btn.addEventListener('click', () => onBuy(crop.id));
    row.appendChild(btn);
    container.appendChild(row);
  }
}
