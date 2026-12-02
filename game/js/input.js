// Mouse and keyboard input for Kebun Langit: clicking beds uses the active tool,
// hovering shows a bed tooltip, and keys switch tools, seeds and end the day.
import { bedRects } from './state.js';
import { cropById, growthStage } from './crops.js';

export function bedAtPoint(x, y) {
  const rects = bedRects();
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return null;
}

export function describeBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Bedeng kosong — pilih benih, lalu klik untuk menanam.';
  const crop = cropById(bed.crop);
  const stage = growthStage(bed, crop);
  const names = ['Benih', 'Tunas', 'Muda', 'Berbunga', 'SIAP PANEN'];
  return `${crop.emoji} ${crop.name} — ${names[stage]} (${bed.growth}/${crop.need})` +
    (bed.watered ? ' • sudah disiram 💧' : ' • belum disiram') +
    (crop.season ? ` • musim ${crop.season === 'spring' ? 'Semi' : crop.season === 'summer' ? 'Panas' : crop.season === 'autumn' ? 'Gugur' : 'Salju'}` : '');
}

const TOOL_KEYS = { 1: 'plant', 2: 'water', 3: 'harvest', 4: 'clear' };

export function handleKey(state, key, actions) {
  const k = key.toLowerCase();
  if (TOOL_KEYS[k]) {
    actions.setTool(TOOL_KEYS[k]);
    return true;
  }
  if (k === 'q' || k === 'e') {
    actions.cycleSeed(k === 'e' ? 1 : -1);
    return true;
  }
  if (k === ' ') {
    actions.endDay();
    return true;
  }
  if (k === 'escape') {
    actions.closePanels();
    return true;
  }
  return false;
}
