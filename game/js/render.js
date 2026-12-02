// Canvas rendering for Kebun Langit: sky, drifting clouds, floating islands,
// soil beds, crops at every growth stage, and the gardener holding the watering can.
import { cropById, growthStage, isRipe } from './crops.js';
import { seasonForDay } from './seasons.js';
import { bedRects, ISLANDS } from './state.js';

const W = 1280;
const H = 520;

// Ambient particles: rain streaks, falling leaves, snow, sparkles, droplets.
export function makeParticles() {
  return { drops: [], motes: [], leaves: [] };
}

export function spawnDroplets(particles, x, y) {
  for (let i = 0; i < 14; i++) {
    particles.drops.push({
      x: x + (Math.random() - 0.5) * 46, y,
      vy: 2 + Math.random() * 3, vx: (Math.random() - 0.5) * 1.2, life: 26,
    });
  }
}

export function spawnSparkles(particles, x, y) {
  for (let i = 0; i < 8; i++) {
    particles.motes.push({
      x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 30,
      vy: -0.4 - Math.random() * 0.5, life: 40 + Math.random() * 20,
    });
  }
}

function drawCloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 6 * s, 32 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * s, y + 6 * s, 34 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 12 * s, 30 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIsland(ctx, island, season, t) {
  const bob = Math.sin(t / 900 + island.cx) * 3;
  const cx = island.cx;
  const cy = island.cy + bob;
  // Rock underside: a floating cone of stone.
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath();
  ctx.moveTo(cx - 128, cy - 6);
  ctx.quadraticCurveTo(cx - 120, cy + 62, cx, cy + 92);
  ctx.quadraticCurveTo(cx + 120, cy + 62, cx + 128, cy - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a1887f';
  ctx.beginPath();
  ctx.moveTo(cx - 96, cy + 10);
  ctx.quadraticCurveTo(cx - 70, cy + 48, cx, cy + 70);
  ctx.quadraticCurveTo(cx + 70, cy + 48, cx + 96, cy + 10);
  ctx.closePath();
  ctx.fill();
  // Grassy top.
  ctx.fillStyle = season.ground;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 132, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx - 30, cy - 14, 90, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Island name tag: a pill floating above the island, clear of the beds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, cx - 62, cy - 152, 124, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(island.name, cx, cy - 137);
}

function drawBed(ctx, rect, bed, hovered, t) {
  // Soil mound.
  ctx.fillStyle = bed.watered ? '#5d4037' : '#8d6e63';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.fillStyle = bed.watered ? '#4e342e' : '#795548';
  roundRect(ctx, rect.x + 5, rect.y + 5, rect.w - 10, rect.h - 10, 9);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + (rect.h / 3) * i);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + (rect.h / 3) * i);
    ctx.stroke();
  }
  if (bed.watered) {
    ctx.fillStyle = 'rgba(120,180,255,0.5)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('💧', rect.x + 6, rect.y + 16);
  }
  if (!bed.crop) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+ tanam', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
  } else {
    drawCrop(ctx, rect, bed, t);
  }
  if (hovered) {
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14);
    ctx.stroke();
  }
}

function drawCrop(ctx, rect, bed, t) {
  const crop = cropById(bed.crop);
  const stage = growthStage(bed, crop);
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 8;
  const ripe = isRipe(bed, crop);
  const sway = Math.sin(t / 500 + rect.x) * (stage >= 2 ? 2 : 0.5);

  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#d7ccc8';
    for (const dx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stem.
  const height = [0, 16, 30, 44, 52][stage];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - height / 2, cx + sway * 1.6, base - height);
  ctx.stroke();
  // Leaves.
  const leafSize = 7 + stage * 3;
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * leafSize * 0.8 + sway, base - height * 0.55, leafSize, leafSize * 0.45, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.beginPath();
    ctx.ellipse(cx - sway * 0.5, base - height * 0.85, leafSize * 0.9, leafSize * 0.4, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // Buds / flowers before fruit.
    ctx.fillStyle = '#fff176';
    for (const dx of [-12, 10]) {
      ctx.beginPath();
      ctx.arc(cx + dx + sway, base - height - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 4) {
    // Fruit: the crop itself, big and readable.
    const fy = base - height - 6;
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.emoji, cx + sway, fy + 8);
    if (ripe) {
      const pulse = 0.5 + 0.5 * Math.sin(t / 250);
      ctx.strokeStyle = `rgba(255,202,40,${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx + sway, fy, 26 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

// The gardener stands on the middle island, watering can always in hand.
function drawGardener(ctx, state, hover, t) {
  const gx = 640;
  const gy = 452 + Math.sin(t / 700) * 2;
  const watering = state.tool === 'water';
  // The gardener stands on a little cloud of his own, below the middle island.
  drawCloud(ctx, gx, gy + 10, 0.95, 0.95);
  // Legs and body.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(gx - 12, gy - 34, 9, 34);
  ctx.fillRect(gx + 3, gy - 34, 9, 34);
  ctx.fillStyle = '#43a047';
  roundRect(ctx, gx - 20, gy - 78, 40, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(gx - 20, gy - 40, 40, 8);
  // Arms reaching toward the can.
  ctx.strokeStyle = '#ffccbc';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 14, gy - 66);
  ctx.lineTo(gx + 34, gy - 52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx - 14, gy - 66);
  ctx.lineTo(gx - 26, gy - 48);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#ffccbc';
  ctx.beginPath();
  ctx.arc(gx, gy - 90, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb300';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 98, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8f00';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 102, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The watering can, held out in front.
  const canX = gx + 44;
  const canY = gy - 56;
  const tilt = watering ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(tilt);
  ctx.fillStyle = '#78909c';
  roundRect(ctx, -14, -12, 30, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#90a4ae';
  ctx.fillRect(14, -8, 16, 6);
  ctx.beginPath();
  ctx.arc(32, -5, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#607d8b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#4fc3f7';
  ctx.fillRect(-12, -10, 26, 4);
  ctx.restore();
  // Droplets pouring from the spout while watering.
  if (watering && hover) {
    ctx.fillStyle = '#4fc3f7';
    for (let i = 0; i < 4; i++) {
      const dy = ((t / 14 + i * 14) % 56);
      ctx.beginPath();
      ctx.arc(canX + 30 + Math.sin(dy) * 3, canY + 2 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.strokeText('🧑‍🌾 Tukang Kebun Langit', gx, gy + 18);
  ctx.fillStyle = '#33691e';
  ctx.fillText('🧑‍🌾 Tukang Kebun Langit', gx, gy + 18);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderGarden(ctx, state, hoverBed, particles, t, clouds) {
  const season = seasonForDay(state.day);
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(0.55, season.skyMid);
  sky.addColorStop(1, season.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Sun or moon.
  if (season.id === 'winter') {
    ctx.fillStyle = '#fffde7';
    ctx.beginPath();
    ctx.arc(1120, 84, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = season.skyMid;
    ctx.beginPath();
    ctx.arc(1108, 76, 8, 0, Math.PI * 2);
    ctx.arc(1130, 92, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.arc(1120, 84, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,241,118,0.7)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t / 4000;
      ctx.beginPath();
      ctx.moveTo(1120 + Math.cos(a) * 46, 84 + Math.sin(a) * 46);
      ctx.lineTo(1120 + Math.cos(a) * 58, 84 + Math.sin(a) * 58);
      ctx.stroke();
    }
  }
  // Drifting clouds.
  for (const c of clouds) {
    const cx = ((c.x + (t / 1000) * c.speed) % 1500) - 110;
    drawCloud(ctx, cx, c.y, c.s, c.alpha);
  }
  // Far tiny islands for depth.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(120, 130, 60, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(141,110,99,0.5)';
  ctx.beginPath();
  ctx.moveTo(70, 138);
  ctx.quadraticCurveTo(120, 168, 170, 138);
  ctx.closePath();
  ctx.fill();
  // Islands and beds.
  const rects = bedRects();
  for (const island of ISLANDS) drawIsland(ctx, island, season, t);
  rects.forEach((rect, i) => drawBed(ctx, rect, state.beds[i], hoverBed === i, t));
  drawGardener(ctx, state, hoverBed !== null, t);
  // Season banner across the top of the garden.
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, 14, 12, 330, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.emoji} Musim ${season.name} — ${season.blurb}`, 26, 32);
  // Particles: droplets, sparkles, seasonal fall.
  ctx.fillStyle = '#4fc3f7';
  for (const d of particles.drops) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff176';
  for (const m of particles.motes) {
    ctx.globalAlpha = Math.max(0, m.life / 50);
    ctx.beginPath();
    ctx.arc(m.x, m.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (season.id === 'autumn' || season.id === 'winter') {
    ctx.fillStyle = season.id === 'autumn' ? '#ff8f00' : '#ffffff';
    for (const leaf of particles.leaves) {
      ctx.beginPath();
      ctx.arc(leaf.x, leaf.y, leaf.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Day counter ribbon at the bottom of the canvas.
  ctx.fillStyle = 'rgba(46,60,40,0.75)';
  roundRect(ctx, W - 330, H - 34, 316, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Hari ${state.day} / ${state.totalDays}  •  Target ${state.goal} 🪙  •  Panen: ${state.harvestedCount}`, W - 172, H - 16);
}
