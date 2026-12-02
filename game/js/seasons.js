// Seasons and the 28-day calendar for Kebun Langit.
// The year is one month of 28 days: each season lasts 7 days, and the sky, the
// weather odds and the crop bonuses all follow the season that is on.
export const SEASONS = [
  { id: 'spring', name: 'Semi',  emoji: '🌱', days: [1, 2, 3, 4, 5, 6, 7],
    skyTop: '#7ec8f7', skyMid: '#a8dcf5', skyBot: '#e3f6e3', ground: '#7cb342',
    blurb: 'Semi — benih cepat tumbuh' },
  { id: 'summer', name: 'Panas', emoji: '☀️', days: [8, 9, 10, 11, 12, 13, 14],
    skyTop: '#4fc3f7', skyMid: '#81d4fa', skyBot: '#fff3c4', ground: '#8bc34a',
    blurb: 'Panas — matahari terik, siram rajin!' },
  { id: 'autumn', name: 'Gugur', emoji: '🍂', days: [15, 16, 17, 18, 19, 20, 21],
    skyTop: '#ffb74d', skyMid: '#ffcc80', skyBot: '#ffe0b2', ground: '#a1887f',
    blurb: 'Gugur — daun jatuh, labu berjaya' },
  { id: 'winter', name: 'Salju', emoji: '❄️', days: [22, 23, 24, 25, 26, 27, 28],
    skyTop: '#90caf9', skyMid: '#bbdefb', skyBot: '#eceff1', ground: '#b0bec5',
    blurb: 'Salju — hanya Bunga Bulan yang mekar' },
];

export const TOTAL_DAYS = 28;
export const GOAL_COINS = 500;

export function seasonForDay(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / 7))];
}

export function seasonIndexForDay(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

// Weather roll for a day: rain waters every bed for free, wind dries nothing
// but looks dramatic, sun is the plain working day.
export function rollWeather(random) {
  const r = random();
  if (r < 0.25) return { id: 'rain', label: '🌧️ Hujan — semua bedeng tersiram gratis!', emoji: '🌧️' };
  if (r < 0.40) return { id: 'wind', label: '💨 Berangin — awan berlari kencang', emoji: '💨' };
  return { id: 'sun', label: '☀️ Cerah — hari yang bagus untuk berkebun', emoji: '☀️' };
}
