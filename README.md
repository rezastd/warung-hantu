# WARUNG HANTU 👻

Cozy-horror cooking + time-management game, 9:16 portrait, one-thumb mobile play.

You are **Ara, 22**, who just inherited **Warung Nenek**. By day it is normal.
At midnight, the wooden sign flips itself to **BUKA**, the lanterns turn blue,
and the dead come to eat. Each ghost has forgotten one memory, and only one
specific Indonesian dish can bring it back.

![cover](assets/cover.png)

## Play

Open `index.html` in a browser (or serve the folder, e.g. `npx serve .`).
No build step, no dependencies — `client.js` + `logic.js` are plain ES modules.

## Deploy (Cloudflare Worker + Static Assets)

```sh
mkdir -p dist/assets
cp index.html client.js logic.js style.css dist/
cp assets/cover.png assets/icon.svg dist/assets/
npx wrangler deploy
```

Live: https://warung-hantu.reza-setiadibs.workers.dev
(`wrangler.json` sets `assets.directory = ./dist`; `dist/` is gitignored.)

## How to play

1. A ghost shows a **memory bubble** (memory + dish + station).
2. Tap **3 ingredients in the right order**.
3. Tap **RASA** buttons (🌶️ Pedas / 🍯 Manis / 🍋 Asam / 🧂 Gurih) to match the target bars.
4. Tap the station (**WOK / GRILL / RACIK**), wait for it to cook, then **SAJI!**
5. Serve before the **candle** burns out. Perfect dish + RASA = ⭐ Memory Star + tip.
   Wrong dish = 👻 the station gets **haunted** (tap 5× to cleanse).

**Keys:** `1/2/3` stations · `Space` serve · `R` Grandma hint (3/night) · `P/Esc` pause.

**Systems:** 👵 Grandma's ghost hints · 🐉 **Api**, the baby-dragon stove (pet him, or overwork = sneeze burns the dish) · 👶🏻 **Tuyul** steals coins — tap 3× to catch him, or feed him Gorengan to make him your helper · **7 islands, 7 nights** (Desa, Jakarta, Yogyakarta, Bali, Bandung, Makassar, Boss night) · ☀️ day phase with 2 humans + upgrades (Wok Kilat, Gerobak Besar, Lilin Ajaib) · **BUTO IJO** boss on night 7 — feed him Nasi Goreng Pedas Lv10 to burp the moon back.

**Win:** survive 7 nights and feed Buto Ijo.
**Lose:** 3 angry ghosts in one night — restart the night, keep your upgrades (roguelite).

## Files

| File | About |
|---|---|
| `index.html` | DOM UI (HUD, ghost cards, tray, RASA, cards) |
| `style.css` | 9:16 portrait layout, batik borders |
| `logic.js` | Deterministic rules (dishes, ghosts, nights, Tuyul/Api/haunting) — shared by browser + simulator |
| `client.js` | Rendering (canvas warung scene + particles), Web Audio (gamelan-lofi + sizzle + ding), input |
| `design/` | Brief, style, asset manifest, verification notes |

## Verification (OpenGame)

- Rules simulate: perfect pilot wins 7 nights in 850 ticks (29 dishes, 40 ⭐); idle loses at tick 528.
- Browser playtest: 9/9 checks, 5/5 self-tests, 61 fps, 0 console errors, no mobile overflow.
- Published locally in OpenGame Studio (single-player, procedural, no external assets).

Best score / unlocked nights are stored in `localStorage`.
