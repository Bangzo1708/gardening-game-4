// Crop catalogue for Kebun Langit: every crop's identity, schedule and payout.
// A crop needs `need` watered days to ripen; in its own season it banks 2 growth
// points per watered day and sells for 50% more, so the season shapes every choice.
export const CROPS = [
  { id: 'wortel',   name: 'Wortel Langit',   emoji: '🥕', seed: 4,  sell: 9,  need: 3, season: 'spring', color: '#ff7043', leaf: '#66bb6a' },
  { id: 'stroberi', name: 'Stroberi Bintang', emoji: '🍓', seed: 7,  sell: 16, need: 4, season: 'spring', color: '#ec407a', leaf: '#43a047' },
  { id: 'tomat',    name: 'Tomat Mentari',   emoji: '🍅', seed: 6,  sell: 14, need: 4, season: 'summer', color: '#e53935', leaf: '#558b2f' },
  { id: 'jagung',   name: 'Jagung Pelangi',  emoji: '🌽', seed: 10, sell: 26, need: 6, season: 'summer', color: '#fdd835', leaf: '#7cb342' },
  { id: 'labu',     name: 'Labu Awan',      emoji: '🎃', seed: 8,  sell: 20, need: 5, season: 'autumn', color: '#fb8c00', leaf: '#689f38' },
  { id: 'bulan',    name: 'Bunga Bulan',     emoji: '🌙', seed: 12, sell: 34, need: 5, season: 'winter', color: '#b39ddb', leaf: '#5c6bc0' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

// Growth stage 0..4 from banked growth points: seed, sprout, young, mature, ripe.
export function growthStage(plot, crop) {
  if (!crop) return 0;
  const ratio = Math.min(1, plot.growth / crop.need);
  return Math.min(4, Math.floor(ratio * 5));
}

export function isRipe(plot, crop) {
  return crop ? plot.growth >= crop.need : false;
}

// Sell price, with the in-season bonus applied.
export function sellPrice(crop, seasonId) {
  return crop.season === seasonId ? Math.round(crop.sell * 1.5) : crop.sell;
}
