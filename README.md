# gardening-game-4

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Bangzo1708/gardening-game-4/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Bangzo1708/gardening-game-4/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Langit — Taman Terapung di Atas Awan.** Kebun di tiga pulau terapung di atas awan: hujan awan menyiram bedeng gratis, matahari dan bulan bergantian di langit, dan empat musim langit (Semi, Panas, Gugur, Salju) berganti tiap 7 hari — tiap musim punya tanaman bintangnya sendiri.

Owner: Bangzo1708. Entry for make.fun's "Make the best gardening game" bounty.

## Kenapa konsep ini (dari 3 varian yang dinilai)

| Varian | Nempel brief | Orisinal | Kesan pertama |
|---|---|---|---|
| **Kebun Terapung Langit ✔** | ★★★★★ | ★★★★★ | Langit + pulau melayang langsung beda dari semua kebun tanah |
| Kebun Bawah Laut (rumah kaca kaca) | ★★★★ | ★★★★ | Cantik, tapi tanaman bawah air susah dibaca sebagai "berkebun" |
| Kebun Malam Kunang-kunang | ★★★★ | ★★★★ | Suasana kuat, tapi layar gelap melemahkan keterbacaan tanaman |

Kebun Terapung menang di ketiganya: semua fitur wajib brief (bedeng multi-tahap, gembor di tangan, inventory benih + panen, kalender musim) terlihat jelas di langit yang terang, dan tidak ada game berkebun lain yang tinggal di awan.

## Cara main

1. **Pilih benih** di bar bawah (klik kartu benih atau Q/E), lalu klik bedeng kosong dengan alat **Tanam**.
2. **Siram** tiap hari dengan gembor (alat Siram). Tanaman kering tidak tumbuh. Hari hujan menyiram semua bedeng gratis!
3. Tanaman tumbuh 4 tahap (benih → tunas → muda → berbunga → berbuah). Klik tanaman matang dengan alat **Panen**.
4. **Jual panen** lewat tombol "Jual Semua", beli benih baru di **Toko Benih**.
5. **Rahasia menang:** tanam benih di musimnya — tumbuh 2× lebih cepat dan harga jual +50%.
6. Kumpulkan **500 koin sebelum Hari 28** berakhir. Musim berganti tiap 7 hari: Semi (1–7), Panas (8–14), Gugur (15–21), Salju (22–28).

## Kontrol

- **Klik bedeng** — pakai alat yang aktif
- **1** Tanam • **2** Siram • **3** Panen • **4** Cangkul
- **Q / E** — ganti benih • **Spasi** — akhiri hari • **Esc** — tutup panel

## Tanaman

| Tanaman | Hari | Benih | Jual | Musimnya |
|---|---|---|---|---|
| 🥕 Wortel Langit | 3 | 4🪙 | 9🪙 | Semi |
| 🍓 Stroberi Bintang | 4 | 7🪙 | 16🪙 | Semi |
| 🍅 Tomat Mentari | 4 | 6🪙 | 14🪙 | Panas |
| 🌽 Jagung Pelangi | 6 | 10🪙 | 26🪙 | Panas |
| 🎃 Labu Awan | 5 | 8🪙 | 20🪙 | Gugur |
| 🌙 Bunga Bulan | 5 | 12🪙 | 34🪙 | Salju |

## Fitur

- 12 bedeng di 3 pulau terapung (animasi melayang + awan bergerak)
- Kalender musim 28 hari di layar, cuaca harian (cerah / hujan / berangin)
- Gembor selalu di tangan tukang kebun; tetesan air & kilau panen beranimasi
- Toko benih, inventory benih & panen, target koin, layar menang/kalah
- Suara synth WebAudio (tanpa file audio), jalan 100% offline

## Run it

```sh
cd game && python3 -m http.server
```

Buka `game/index.html` lewat server statis apa pun. Screenshot demo: `?shot=cover|water|shop|harvest`.

## Struktur source

- `game/index.html` — kerangka halaman + HUD (kalender, inventory, toko)
- `game/styles.css` — semua tampilan HUD & panel
- `game/js/crops.js` — katalog tanaman & harga
- `game/js/seasons.js` — musim, kalender 28 hari, cuaca
- `game/js/state.js` — state kebun, tanam/siram/panen, preset screenshot
- `game/js/render.js` — gambar canvas: langit, pulau, bedeng, tanaman, tukang kebun
- `game/js/input.js` — klik bedeng, tooltip, keyboard
- `game/js/shop.js` — kartu benih, chip panen, daftar toko
- `game/js/main.js` — loop game, HUD, suara, alur hari
- `main.ts` — hand-in: salin `game/` + `screenshots/` ke output, tulis `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=dkj7ja9h&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
