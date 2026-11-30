// WARUNG HANTU — deterministic night state machine (browser + simulate share this file).
// No Math.random / Date.now / import: time = ctx.tick, randomness = seeded state.rng.
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 10, serverTick: true };

// RASA order everywhere: Pedas, Manis, Asam, Gurih (bars 0..4).
export const RASAS = ['pedas', 'manis', 'asam', 'gurih'];
export const INGREDIENTS = {
  nasi: { name: 'Nasi', emoji: '🍚' }, mie: { name: 'Mie', emoji: '🍜' },
  telur: { name: 'Telur', emoji: '🥚' }, ayam: { name: 'Ayam', emoji: '🍗' },
  bakso: { name: 'Bakso', emoji: '🧆' }, cabe: { name: 'Cabe', emoji: '🌶️' },
  bawang: { name: 'Bawang', emoji: '🧅' }, kecap: { name: 'Kecap', emoji: '🍶' },
  tahu: { name: 'Tahu', emoji: '🍥' }, kopi: { name: 'Kopi', emoji: '☕' },
  es: { name: 'Es', emoji: '🧊' }, teh: { name: 'Teh', emoji: '🍵' }, gula: { name: 'Gula', emoji: '🍬' },
};
export const DISHES = {
  nasiG: { name: 'Nasi Goreng', emoji: '🍛', station: 'wok', ing: ['nasi', 'telur', 'kecap'], rasa: [1, 1, 0, 4], clue: 'Nasi + telur + kecap' },
  mieG: { name: 'Mie Goreng', emoji: '🍝', station: 'wok', ing: ['mie', 'telur', 'bawang'], rasa: [2, 2, 0, 3], clue: 'Mie kaki lima manis pedas' },
  bakso: { name: 'Bakso', emoji: '🍲', station: 'racik', ing: ['bakso', 'mie', 'cabe'], rasa: [3, 0, 1, 3], clue: 'Gerobak langganan depan gang' },
  sate: { name: 'Sate Ayam', emoji: '🍢', station: 'grill', ing: ['ayam', 'bawang', 'kecap'], rasa: [1, 3, 1, 2], clue: 'Arang + ombak kenangan' },
  gorengan: { name: 'Gorengan', emoji: '🍤', station: 'grill', ing: ['tahu', 'bawang', 'cabe'], rasa: [2, 1, 1, 2], clue: 'Tahu anget habis digoreng' },
  esTeh: { name: 'Es Teh Manis', emoji: '🧋', station: 'racik', ing: ['teh', 'gula', 'es'], rasa: [0, 4, 1, 0], clue: 'Panas... dinginkan saja' },
  kopi: { name: 'Kopi Tubruk', emoji: '☕', station: 'racik', ing: ['kopi', 'gula', 'es'], rasa: [0, 3, 0, 1], clue: 'Tubruk pekat tengah malam' },
  nasiUduk: { name: 'Nasi Uduk', emoji: '🍙', station: 'racik', ing: ['nasi', 'telur', 'tahu'], rasa: [0, 1, 0, 4], clue: 'Pagi buta, santan gurih' },
};
export const BOSS_FINAL_RASA = [4, 1, 0, 4];
export const STATIONS = { wok: { name: 'WOK', key: '1', cook: 18 }, grill: { name: 'GRILL', key: '2', cook: 26 }, racik: { name: 'RACIK', key: '3', cook: 15 } };
export const GHOSTS = {
  pocong: { name: 'POCONG', emoji: '👻', love: 'bakso', mul: 0.5, tip: 1, seats: 1, color: '#e8f6ff', memory: 'Gerobak bakso depan gang 🍲' },
  kuntilanak: { name: 'KUNTILANAK', emoji: '👸', love: 'esTeh', mul: 1.0, tip: 1.5, seats: 1, color: '#ffe9f4', memory: 'Tertawa keras, lalu dinginkan 🧋' },
  genderuwo: { name: 'GENDERUWO', emoji: '🦍', love: 'nasiUduk', mul: 1.6, tip: 3, seats: 2, color: '#d8f3dc', memory: 'Butuh santan yang banyak 🍙' },
  sundel: { name: 'SUNDEL BOLONG', emoji: '🧜‍♀️', love: 'sate', mul: 1.2, tip: 2, seats: 1, color: '#cffafe', memory: 'Arang, ombak, kecap 🌊' },
  buto: { name: 'BUTO IJO', emoji: '👹', love: 'nasiG', mul: 2.5, tip: 5, seats: 2, color: '#bbf7d0', memory: 'MAKAN SEMUA! 🌕' },
};
export const ISLANDS = [
  { name: 'Desa (Kampung)', sub: 'Malam pertama...', palette: ['#1b2340', '#3a2b5c', '#f5a65b'], mul: 1.0, pool: ['pocong', 'sundel', 'kuntilanak'] },
  { name: 'Jakarta', sub: 'Ojek hantu, semua terburu-buru', palette: ['#141b34', '#5c2b3a', '#ff6b6b'], mul: 0.85, pool: ['pocong', 'kuntilanak', 'genderuwo'] },
  { name: 'Yogyakarta', sub: 'Pelan, puitis, wayang di dinding', palette: ['#241a2e', '#4a2b3a', '#f0c75e'], mul: 1.15, pool: ['kuntilanak', 'sundel', 'pocong'] },
  { name: 'Bali', sub: 'Turis minta EXTRA PEDAS', palette: ['#2a1520', '#5c2b2b', '#ff9f43'], mul: 1.0, pool: ['genderuwo', 'kuntilanak', 'sundel', 'pocong'] },
  { name: 'Bandung', sub: 'Hujan, kos-kosan, kopi tubruk', palette: ['#1a2438', '#2b3d5c', '#7ec8e3'], mul: 1.2, pool: ['sundel', 'kuntilanak', 'genderuwo'] },
  { name: 'Makassar', sub: 'Hantu laut, ombak di atap', palette: ['#0f2a2e', '#144d4d', '#5eead4'], mul: 1.1, pool: ['sundel', 'sundel', 'genderuwo', 'kuntilanak'] },
  { name: 'Desa - BOSS', sub: 'BUTO IJO lapar! 🌕', palette: ['#2a0a2e', '#4b1450', '#e879f9'], mul: 1.3, pool: ['buto'] },
];
export const UPGRADES = {
  wok: { name: 'Wok Kilat', emoji: '🔥', desc: 'Masak WOK 20% lebih cepat / lvl' },
  gerobak: { name: 'Gerobak Besar', emoji: '🛒', desc: 'Tip +25% / lvl' },
  candle: { name: 'Lilin Ajaib', emoji: '🕯️', desc: 'Lilin +20% / lvl' },
};
export const config = {
  W: 9, H: 16, candleTicks: 440, cookMulSleepy: 1.6, hauntTaps: 5, dayTicks: 120,
  guestCap: 2, seatCap: 4, angersToFail: 3, tolerance: 1,
  upBase: { wok: 60, gerobak: 80, candle: 80 }, upMult: 1.5, dayCoins: 15,
  tuyulPeriod: 150, tuyulLife: 120, bossWishes: ['bakso', 'sate', 'esTeh', 'nasiUduk', 'nasiG'],
};
export const RASA_NAMES = { pedas: '🌶️ Pedas', manis: '🍯 Manis', asam: '🍋 Asam', gurih: '🧂 Gurih' };
export const RASA_ICONS = ['🌶️', '🍯', '🍋', '🧂'];

function rnd(s) { let t = (s.rng = (s.rng + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(s, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function newPlayer(id) { return { id, x: 0, z: 0, connected: true }; }
function freshBuffer() { return { ing: [], rasa: [0, 0, 0, 0] }; }
const emptyStations = () => ({ wok: { haunt: 0 }, grill: { haunt: 0 }, racik: { haunt: 0 } });
function event(s, kind, extra) { s.events.push(Object.assign({ id: ++s.serial, kind, tick: s.tick }, extra || {})); if (s.events.length > 60) s.events.shift(); }
function planNight(s) {
  const isl = ISLANDS[s.night - 1]; let order;
  if (s.night === 7) order = ['buto'];
  else if (s.night === 1) order = ['pocong', 'sundel'];
  else order = shuffle(s, isl.pool.concat([isl.pool[Math.floor(rnd(s) * isl.pool.length)]]));
  s.queue = order.map(gid => ({ gid, wish: 0 })); s.seated = []; s.angers = 0; s.satisfied = 0; s.queueTotal = order.length;
  s.hints = s.night === 1 ? 999 : 3; s.hintUntil = 0; s.stations = emptyStations();
  s.api = { energy: 90 }; s.fast = 0; s.fire = false; s.cook = null; s.buffer = freshBuffer(); s.selected = null; s.kuntilAura = false;
  s.tuyul = { active: false, taps: 0, life: 0, timer: 90 + Math.floor(rnd(s) * 60) };
}
function seatUp(s) {
  while (s.seated.length < config.guestCap && s.queue.length > 0) {
    const used = s.seated.reduce((n, g) => n + GHOSTS[g.gid].seats, 0);
    const nxt = s.queue[0];
    if (used + GHOSTS[nxt.gid].seats > config.seatCap && s.seated.length > 0) break;
    s.queue.shift();
    const mul = GHOSTS[nxt.gid].mul * ISLANDS[s.night - 1].mul;
    let ticks = Math.round(config.candleTicks * mul * (1 + 0.2 * (s.upgrades.candle || 0)));
    if (s.kuntilAura) { ticks = Math.round(ticks * 0.8); s.kuntilAura = false; }
    s.seated.push({ gid: nxt.gid, wish: nxt.wish || 0, patience: 1, ticksLeft: ticks, maxTicks: ticks, seatedAt: s.tick });
  }
}
function wantOf(s, g) { return s.night === 7 ? config.bossWishes[g.wish] : GHOSTS[g.gid].love; }
export function wantRasa(s, g) { const w = wantOf(s, g); if (s.night === 7 && g.wish === config.bossWishes.length - 1) return BOSS_FINAL_RASA.slice(); return DISHES[w].rasa.slice(); }
export function dishIdOfIng(ing) { for (const id of Object.keys(DISHES)) if (DISHES[id].ing.join(',') === ing.join(',')) return id; return null; }
export function rasaOk(rasa, target) { return rasa.every((v, i) => Math.abs(v - target[i]) <= config.tolerance); }
function endRunWin(s) { s.result = 'win'; s.phase = 'win'; s.mode = 'win'; s.stars += 3; event(s, 'win', {}); }
function clearCook(s) { s.cook = null; s.buffer = freshBuffer(); s.fire = false; }
function checkNightClear(s) {
  if (s.mode !== 'night' || s.result) return;
  if (s.queue.length > 0 || s.seated.length > 0) return;
  const need = Math.max(1, (s.queueTotal || 2) - 1);
  if (s.satisfied >= need) {
    if (s.night >= 7) { endRunWin(s); return; }
    s.mode = 'day';
    s.day = { ticksLeft: config.dayTicks, humans: [{ id: 'ojek', name: 'Ojek', emoji: '🛵', coins: config.dayCoins, met: false }, { id: 'siswa', name: 'Siswa', emoji: '🧑‍🎓', coins: config.dayCoins, met: false }] };
    s.bestNight = Math.max(s.bestNight || 1, s.night + 1);
    event(s, 'dayStart', { night: s.night });
  } else { s.result = 'loss'; s.phase = 'loss'; event(s, 'loss', { night: s.night, reason: 'night-fail' }); }
}
function serveTo(s, idx) {
  const g = s.seated[idx]; if (!g || !s.cook) return;
  const want = wantOf(s, g); const setOk = s.cook.dish === want; const love = setOk && s.cook.orderOk && rasaOk(s.cook.rasa, wantRasa(s, g));
  const quick = s.tick - g.seatedAt <= 80;
  if (!setOk) {
    s.angers++; s.dishesServed++; event(s, 'angry', { gid: g.gid });
    s.stations[s.cook.station].haunt = Math.min(10, s.stations[s.cook.station].haunt + config.hauntTaps);
    event(s, 'haunt', { station: s.cook.station });
    if (g.gid !== 'buto') s.seated.splice(idx, 1);
    clearCook(s);
    if (s.angers >= config.angersToFail) { s.result = 'loss'; s.phase = 'loss'; event(s, 'loss', { night: s.night }); }
    seatUp(s); checkNightClear(s); return;
  }
  const tipBase = love ? 20 + s.cook.rasa.filter((v, i) => v === wantRasa(s, g)[i]).length * 5 : 8;
  let tip = Math.round(tipBase * GHOSTS[g.gid].tip * (1 + 0.25 * (s.upgrades.gerobak || 0)));
  s.coins += tip; s.dishesServed++; s.satisfied++;
  event(s, love ? 'love' : 'ok', { gid: g.gid, dish: s.cook.dish, tip });
  if (love) { s.stars += (g.gid === 'sundel' ? 2 : 1); s.ghostsFreed++; }
  if (g.gid === 'kuntilanak') { s.kuntilAura = true; if (quick) { const h = Object.keys(s.stations).find(k => s.stations[k].haunt > 0); if (h) { s.stations[h].haunt = 0; event(s, 'kuntilanakHauntClean', { station: h }); } } }
  if (s.night === 7 && g.gid === 'buto') { g.wish++; if (g.wish >= config.bossWishes.length) { s.seated.splice(idx, 1); endRunWin(s); } }
  else s.seated.splice(idx, 1);
  if (s.helper > 0) s.helper--;
  clearCook(s); seatUp(s); checkNightClear(s);
}
export function setup(ctx, players) {
  const id = (players && players[0]) || 'player-1';
  const s = { selfId: id, players: Object.fromEntries([[id, newPlayer(id)]]), events: [], tick: (ctx && ctx.tick) || 0,
    phase: 'playing', mode: 'night', result: null, rng: 20261127, serial: 0,
    night: 1, coins: 0, stars: 0, best: 0, dishesServed: 0, ghostsFreed: 0, bestNight: 1,
    upgrades: { wok: 0, gerobak: 0, candle: 0 }, buffer: freshBuffer(), cook: null, selected: null,
    queue: [], seated: [], day: null, helper: 0, kuntilAura: false, angers: 0, satisfied: 0, queueTotal: 0,
    hints: 999, hintUntil: 0, stations: emptyStations(), api: { energy: 90 }, fast: 0, fire: false,
    tuyul: { active: false, taps: 0, life: 0, timer: 120 } };
  planNight(s); seatUp(s); event(s, 'nightStart', { night: 1 });
  return s;
}
function startRun(s) { s.night = 1; s.coins = 0; s.stars = 0; s.dishesServed = 0; s.ghostsFreed = 0; s.upgrades = { wok: 0, gerobak: 0, candle: 0 }; s.helper = 0; s.mode = 'night'; planNight(s); seatUp(s); event(s, 'nightStart', { night: 1 }); }
function doTuyul(s) {
  const t = s.tuyul;
  if (!t.active) { t.timer--; if (t.timer <= 0 && s.mode === 'night') { t.active = true; t.life = config.tuyulLife; t.taps = 0; s.coins = Math.max(0, s.coins - 5); event(s, 'tuyulSteal', { coins: 5 }); } }
  else { t.life--; if (t.life <= 0) { t.active = false; t.timer = config.tuyulPeriod; event(s, 'tuyulGone', {}); } }
}
function nightTick(s) {
  for (const g of s.seated) g.patience -= 1 / (g.maxTicks || config.candleTicks);
  const expired = s.seated.filter(g => g.patience <= 0);
  for (const g of expired) {
    if (g.gid === 'buto') { g.patience = 0.9; continue; }
    s.seated.splice(s.seated.indexOf(g), 1); s.angers++; event(s, 'angry', { gid: g.gid, reason: 'wait' });
  }
  if (expired.length) { seatUp(s); if (s.angers >= config.angersToFail) { s.result = 'loss'; s.phase = 'loss'; event(s, 'loss', { night: s.night }); return; } checkNightClear(s); }
  if (s.cook && !s.cook.done) {
    let mul = 1;
    if (s.api.energy < 30) mul *= config.cookMulSleepy;
    if (s.stations[s.cook.station].haunt > 0) mul *= 2;
    if (s.upgrades.wok && s.cook.station === 'wok') mul *= Math.pow(0.8, s.upgrades.wok);
    s.cook.progress += 1 / mul; s.api.energy = Math.max(0, s.api.energy - 0.35); s.fire = true;
    if (s.cook.progress >= STATIONS[s.cook.station].cook) { s.cook.done = true; s.fire = false; event(s, 'cooked', { dish: s.cook.dish }); }
  } else s.fire = false;
  doTuyul(s); s.api.energy = Math.min(100, s.api.energy + (s.tick % 10 === 0 ? 1 : 0));
}
export function validateAction(s, playerId, action) {
  if (!action || typeof action !== 'object') return false;
  if (action.type === 'restart') return true;
  const p = s.players[playerId]; if (!p) return false;
  if (action.type === 'start') return !s.result;
  if (action.type === 'next') return s.mode === 'day' || s.mode === 'nightEnd';
  if (s.result) return false;
  if (s.mode === 'day' || s.mode === 'nightEnd') return action.type === 'dayTap' || action.type === 'upgrade' || (action.type === 'next' && s.mode === 'nightEnd');
  if (s.mode !== 'night') return false;
  const T = action.type;
  if (T === 'select') return s.seated.some(g => g.gid === action.gid);
  if (T === 'ing') return !!INGREDIENTS[action.id] && s.buffer.ing.length < 3 && !s.cook;
  if (T === 'rasa') return RASAS.includes(action.id);
  if (T === 'rasaReset') return true;
  if (T === 'station') return !!STATIONS[action.id] && s.buffer.ing.length === 3 && !(s.cook && !s.cook.done);
  if (T === 'serve') return !!s.cook && s.cook.done;
  if (T === 'hint' || T === 'petApi') return true;
  if (T === 'tapTuyul') return !!s.tuyul.active;
  if (T === 'feedTuyul') return !!s.tuyul.active && !!s.cook && s.cook.done && s.cook.dish === 'gorengan';
  if (T === 'cleanse') return !!s.stations[action.station] && s.stations[action.station].haunt > 0;
  return false;
}
export function applyAction(s, playerId, action, ctx) {
  if (!ctx) ctx = { tick: s.tick + 1 };
  s.tick = ctx.tick;
  if (action.type === 'restart') {
    if (s.result === 'win') { const b = s.best; const bn = s.bestNight; const f = setup(ctx, [s.selfId]); f.best = b; f.bestNight = bn; event(f, 'restarted', {}); return f; }
    const night = s.night || 1; const keep = { coins: s.coins, upgrades: { wok: s.upgrades.wok, gerobak: s.upgrades.gerobak, candle: s.upgrades.candle }, stars: s.stars, dishesServed: s.dishesServed, ghostsFreed: s.ghostsFreed, bestNight: s.bestNight, best: s.best, helper: s.helper, rng: s.rng, serial: s.serial, events: s.events };
    const f = setup(ctx, [s.selfId]); Object.assign(f, keep); f.night = night; f.mode = 'night'; planNight(f); seatUp(f); event(f, 'nightStart', { night }); return f;
  }
  if (playerId === null && action.type === 'membership') { const p = s.players[action.player]; if (p) p.connected = action.connected; return s; }
  if (playerId !== null && !validateAction(s, playerId, action)) return s;
  if (playerId !== null) {
    const T = action.type;
    if (T === 'start') { startRun(s); return s; }
    if (T === 'next') { s.night++; s.mode = 'night'; planNight(s); seatUp(s); event(s, 'nightStart', { night: s.night }); return s; }
    if (T === 'select') { s.selected = action.gid; return s; }
    if (T === 'ing') { s.buffer.ing.push(action.id); return s; }
    if (T === 'rasa') { const i = RASAS.indexOf(action.id); s.buffer.rasa[i] = Math.min(4, s.buffer.rasa[i] + 1); return s; }
    if (T === 'rasaReset') { s.buffer.rasa = [0, 0, 0, 0]; return s; }
    if (T === 'station') {
      const dish = dishIdOfIng(s.buffer.ing);
      let cookTime = STATIONS[action.id].cook;
      if (s.helper > 0 && dish) cookTime = Math.round(cookTime * 0.85);
      s.cook = { station: action.id, dish: dish || 'nasiG', ing: s.buffer.ing.slice(), rasa: s.buffer.rasa.slice(), orderOk: !!dish, known: !!dish, progress: 0, need: cookTime, done: false };
      s.fast++; if (s.fast >= 3) { s.fast = 0; event(s, 'burned', {}); clearCook(s); return s; }
      return s;
    }
    if (T === 'serve') { const idx = action.gid ? s.seated.findIndex(g => g.gid === action.gid) : (s.selected ? s.seated.findIndex(g => g.gid === s.selected) : 0); serveTo(s, idx >= 0 ? idx : 0); return s; }
    if (T === 'hint') { if (s.hints > 0) { s.hints--; s.hintUntil = s.tick + 60; } return s; }
    if (T === 'petApi') { s.api.energy = Math.min(100, s.api.energy + 25); s.fast = 0; return s; }
    if (T === 'tapTuyul') { s.tuyul.taps++; event(s, 'tuyulTap', { taps: s.tuyul.taps }); if (s.tuyul.taps >= 3) { s.tuyul.active = false; s.tuyul.timer = config.tuyulPeriod; s.coins += 10; event(s, 'tuyulCaught', {}); } return s; }
    if (T === 'feedTuyul') { s.tuyul.active = false; s.tuyul.timer = config.tuyulPeriod; s.helper += 2; const g = s.seated[0]; if (g && !s.cook && s.buffer.ing.length === 0) { const w = wantOf(s, g); s.buffer.ing.push(DISHES[w].ing[0]); } event(s, 'tuyulHelper', {}); clearCook(s); return s; }
    if (T === 'cleanse') { s.stations[action.station].haunt = Math.max(0, s.stations[action.station].haunt - 1); return s; }
    if (T === 'dayTap') { const h = s.day && s.day.humans.find(x => x.id === action.who); if (h && !h.met) { h.met = true; s.coins += h.coins; event(s, 'dayCoin', { who: action.who, coins: h.coins }); } return s; }
    if (T === 'upgrade') { const lv = s.upgrades[action.id] || 0; const cost = Math.round(config.upBase[action.id] * Math.pow(config.upMult, lv)); if (lv < 2 && s.coins >= cost) { s.coins -= cost; s.upgrades[action.id] = lv + 1; event(s, 'upgrade', { id: action.id, lv: lv + 1 }); } return s; }
    return s;
  }
  if (action.type !== 'tick') return s;
  if (!s.result) {
    if (s.mode === 'night') nightTick(s);
    else if (s.mode === 'day') { s.day.ticksLeft--; if (s.day.ticksLeft <= 0) { s.mode = 'nightEnd'; event(s, 'dayEnd', {}); } }
  }
  return s;
}
export function isGameOver(s) { return { over: !!s.result, winners: s.result === 'win' ? [s.selfId] : [] }; }
export function viewFor(s) { return Object.assign({}, s, { rules: config, tickRate: meta.tickRate }); }
export function summarize(s) { return { result: s.result, mode: s.mode, night: s.night, coins: s.coins, stars: s.stars, dishes: s.dishesServed, freed: s.ghostsFreed, ticks: s.tick }; }
export function pilot(s) {
  if (s.mode === 'title') return { type: 'start' };
  if (s.result === 'loss') return { type: 'restart' };
  if (s.result === 'win') return { type: 'petApi' };
  if (s.mode === 'day' || s.mode === 'nightEnd') {
    if (s.day) { const unmet = s.day.humans.find(h => !h.met); if (unmet) return { type: 'dayTap', who: unmet.id }; }
    for (const id of Object.keys(UPGRADES)) { const lv = s.upgrades[id] || 0; const cost = Math.round(config.upBase[id] * Math.pow(config.upMult, lv)); if (lv < 2 && s.coins >= cost) return { type: 'upgrade', id }; }
    return { type: 'next' };
  }
  if (s.mode !== 'night') return { type: 'start' };
  if (s.cook && s.cook.done) return { type: 'serve', gid: s.seated[0] ? s.seated[0].gid : null };
  if (s.cook) return { type: 'petApi' };
  const g = s.seated[0]; if (!g) return { type: 'petApi' };
  const dish = DISHES[wantOf(s, g)]; const target = wantRasa(s, g);
  if (s.buffer.ing.length < 3) return { type: 'ing', id: dish.ing[s.buffer.ing.length] };
  for (let i = 0; i < 4; i++) if (s.buffer.rasa[i] < target[i]) return { type: 'rasa', id: RASAS[i] };
  return { type: 'station', id: dish.station };
}
export function referenceRoute(playerIndex) {
  const ctx = { tick: 0, now: 0 }; let s = setup(ctx, ['player-1']); const route = [];
  for (let tick = 1; tick <= 6000 && !s.result; tick++) {
    ctx.tick = tick; const a = pilot(s); const key = JSON.stringify(a); const last = route.at(-1);
    if (last && JSON.stringify(last.action) === key && last.toTick === tick - 1) last.toTick = tick;
    else route.push({ fromTick: tick, toTick: tick, action: a });
    s = applyAction(s, s.selfId, a, ctx); s = applyAction(s, null, { type: 'tick' }, ctx);
  }
  return route.slice(0, 1000);
}
