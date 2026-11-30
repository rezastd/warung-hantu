import * as L from './logic.js';
const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
const els = { card: $('card'), cardTitle: $('card-title'), cardSub: $('card-sub'), start: $('start'),
  top: $('topbar'), ghosts: $('ghosts'), tray: $('tray'), rasaPanel: $('rasaPanel'),
  rasaBars: $('rasaBars'), buf: $('bufSlots'), bufDish: $('bufDish'), serve: $('serve'), hint: $('hint'), hintN: $('hintN'),
  api: $('api'), apiEnergy: $('apiEnergy'), tuyul: $('tuyul'), tuyulTaps: $('tuyulTaps'), toast: $('toast'),
  flash: $('flash'), hintBubble: $('hintBubble'), dayCard: $('dayCard'), dayHumans: $('dayHumans'), dayShop: $('dayShop'), dayNext: $('dayNext') };
const stations = { wok: $('st-wok'), grill: $('st-grill'), racik: $('st-racik') };
const STORE = 'warung-hantu:v1';
let best = { stars: 0, dishes: 0, night: 1 };
try { best = Object.assign(best, JSON.parse(localStorage.getItem(STORE)) || {}); } catch {}
function saveBest() { try { localStorage.setItem(STORE, JSON.stringify(best)); } catch {} }
const ctx = { tick: 0, now: 0 };
let state = L.setup(ctx, ['player-1']);
let running = false, paused = false, lastEvent = 0, clientSlow = 0;
// audio: procedural Web Audio (no samples)
const audio = { ac: null, muted: false, musicAt: 0,
  unlock() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); this.ac.resume(); } catch {} },
  tone(f, dur = .12, type = 'triangle', vol = .07, slide = 0) { if (!this.ac || this.muted) return; const t = this.ac.currentTime, o = this.ac.createOscillator(), v = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(this.ac.destination); o.start(t); o.stop(t + dur); },
  noise(dur = .2, vol = .05, freq = 800) { if (!this.ac || this.muted) return; const t = this.ac.currentTime, len = this.ac.sampleRate * dur, buf = this.ac.createBuffer(1, len, this.ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = this.ac.createBufferSource(); s.buffer = buf;
    const f = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; const v = this.ac.createGain();
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(v); v.connect(this.ac.destination); s.start(t); },
  music() { // gamelan-ish pentatonic plucks + lo-fi bass, one note per beat
    if (!this.ac || this.muted) return; const step = state?.tick || 0; if (step === this.musicAt) return; this.musicAt = step;
    if (step % 2) return; const notes = [262, 294, 330, 392, 440]; const f = notes[(step >> 1) % notes.length] * (state.night === 7 ? 2 : 1);
    this.tone(f, .25, 'triangle', .035); if (step % 8 === 0) this.tone(131, .4, 'sine', .05); },
};
function say(t) { els.toast.textContent = t; clearTimeout(say._t); say._t = setTimeout(() => els.toast.textContent = '', 2200); }
function flash(blue) { els.flash.className = blue ? 'blue show' : 'show'; setTimeout(() => els.flash.className = '', blue ? 700 : 450); }
function begin() { if (!running) { running = true; audio.unlock(); els.card.hidden = true; } }
function send(a) { ctx.now = ctx.tick * 1000 / L.meta.tickRate; if (L.validateAction(state, state.selfId, a)) state = L.applyAction(state, state.selfId, a, ctx); if (a.type === 'restart') { lastEvent = 0; running = true; } }
function onEvent(e) {
  if (e.kind === 'love') { say('⭐ ' + (GHOST_NAMES[e.gid] || e.gid) + ' senang! +' + e.tip + '🪙'); flash(false); clientSlow = 5; audio.tone(880, .3, 'sine', .09, 350); audio.noise(.15, .03, 1800); navigator.vibrate?.(40); }
  if (e.kind === 'ok') { say('😋 Oke… +' + e.tip + '🪙'); audio.tone(520, .2, 'triangle', .07); }
  if (e.kind === 'angry') { say('😡 Hantu marah! Station terhantui — tap 5x!'); flash(true); audio.tone(140, .3, 'sawtooth', .08, -60); navigator.vibrate?.(80); }
  if (e.kind === 'cooked') { say('🔥 Matang! Tap SAJI!'); audio.noise(.25, .05, 1200); }
  if (e.kind === 'burned') { say('🤧 Api bersin! Hidangan hangus ☠️'); audio.tone(90, .4, 'sawtooth', .09, -40); }
  if (e.kind === 'tuyulSteal') { say('⚠️ TUYUL MENCURI CABE! -5🪙 (tap dia 3x!)'); audio.tone(1200, .1, 'square', .06); }
  if (e.kind === 'tuyulTap') { els.tuyulTaps.textContent = e.taps + '/3'; audio.tone(600 + e.taps * 150, .08, 'square', .05); }
  if (e.kind === 'tuyulCaught') say('👶🏻 Kena! +10🪙');
  if (e.kind === 'tuyulHelper') say('😇 Tuyul jadi helper! Bahan datang sendiri.');
  if (e.kind === 'haunt') say('👻 Station terhantui! Tap ' + e.station.toUpperCase() + ' 5x.');
  if (e.kind === 'kuntilanakHauntClean') say('👸 Kuntilanak mengusir hantui! ✨');
  if (e.kind === 'dayCoin') { say('☀️ +' + e.coins + '🪙'); audio.tone(660, .15, 'sine', .07, 200); }
  if (e.kind === 'upgrade') say('⬆️ Upgrade! ' + (L.UPGRADES[e.id]?.name || e.id) + ' Lv' + e.lv);
  if (e.kind === 'nightStart') say('🌙 Malam ' + e.night + '/7 — ' + L.ISLANDS[e.night - 1].name);
  if (e.kind === 'win') { showEnd(true); }
  if (e.kind === 'loss') { showEnd(false); }
}
const GHOST_NAMES = {}; for (const k of Object.keys(L.GHOSTS)) GHOST_NAMES[k] = L.GHOSTS[k].name;
// tray + rasa buttons
let traySig = '';
function buildTray() {
  const sig = Object.keys(L.INGREDIENTS).join(',');
  if (sig === traySig) return; traySig = sig; els.tray.innerHTML = ''; els.rasaPanel.innerHTML = '';
  for (const [id, ing] of Object.entries(L.INGREDIENTS)) {
    const b = document.createElement('button'); b.textContent = ing.emoji + ' ' + ing.name; b.setAttribute('aria-label', ing.name);
    b.onclick = () => { audio.unlock(); send({ type: 'ing', id }); audio.tone(440, .06, 'triangle', .05); };
    els.tray.appendChild(b);
  }
  for (const r of L.RASAS) { const b = document.createElement('button'); b.textContent = L.RASA_NAMES[r] + ' +'; b.onclick = () => { send({ type: 'rasa', id: r }); audio.tone(330, .06, 'triangle', .05); }; els.rasaPanel.appendChild(b); }
  const rst = document.createElement('button'); rst.textContent = '↩ Rasa'; rst.onclick = () => send({ type: 'rasaReset' }); els.rasaPanel.appendChild(rst);
}
buildTray();
for (const st of Object.keys(stations)) stations[st].onclick = () => { if (state.stations[st].haunt > 0) { send({ type: 'cleanse', station: st }); if (state.stations[st].haunt > 0) say('💧 Bersihkan ' + st.toUpperCase() + '! (' + state.stations[st].haunt + ' lagi)'); else say('✨ ' + st.toUpperCase() + ' bersih!'); } else send({ type: 'station', id: st }); };
els.serve.onclick = () => { // serve to selected or lowest-patience ghost
  const gid = getTargetGhost(); send({ type: 'serve', gid }); };
function getTargetGhost() { if (state.selected && state.seated.some(x => x.gid === state.selected)) return state.selected;
  if (!state.seated.length) return null; return state.seated.slice().sort((a, b) => a.patience - b.patience)[0].gid; }
els.hint.onclick = () => { send({ type: 'hint' }); hintsNow = state.hints; };
let hintsNow = 99;
$('pause').onclick = togglePause;
els.api.onclick = () => { send({ type: 'petApi' }); say('🐉 Api: "grok!" ❤️'); audio.tone(300, .15, 'sine', .06, 200); };
els.tuyul.onclick = () => { if (state.cook && state.cook.done && state.cook.dish === 'gorengan') { send({ type: 'feedTuyul' }); } else send({ type: 'tapTuyul' }); };
els.start.onclick = () => { if (state.result) { send({ type: 'restart' }); els.card.hidden = true; } else { begin(); els.card.hidden = true; } };
els.dayNext.onclick = () => { if (state.mode === 'nightEnd') { state.mode = 'day'; send({ type: 'next' }); } else send({ type: 'next' }); };
function togglePause() { if (!running || state.result) return; paused = !paused; showCard(paused ? '⏸ Istirahat' : '▶ Lanjut', paused ? 'P/Esc untuk lanjut.' : 'Masak lagi sebelum lilin habis!'); }
function showCard(t, s, btn) { els.cardTitle.textContent = t; els.cardSub.textContent = s; els.start.textContent = btn || '▶ Lanjut'; els.card.hidden = false; }
function showEnd(won) {
  best.stars = Math.max(best.stars, state.stars); best.dishes = Math.max(best.dishes, state.dishesServed); best.night = Math.max(best.night, state.bestNight || state.night); saveBest();
  const t = won ? '🌕 BULAN KEMBALI! 🎉' : '🌑 Malam Gagal — Lilin Padam';
  const s = won ? 'Buto Ijo sendawa, bulan keluar lagi. Nenek: "Warungnya sudah aman, nak." Kamu Legend Chef Nusantara! ⭐' + state.stars + ' 🍛' + state.dishesServed : '3 hantu marah satu malam. Kamu bangun jadi chef hantu berikutnya… Upgrade tersimpan! Coba malam ' + state.night + ' lagi.';
  showCard(t, s, won ? '🍳 Masak Lagi?' : '🔁 Coba Malam Ini Lagi');
}
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); if (!running) { els.start.click(); return; } if (state.result || paused) return; els.serve.click(); }
  if (e.code === 'Digit1') stations.wok.click(); if (e.code === 'Digit2') stations.grill.click(); if (e.code === 'Digit3') stations.racik.click();
  if (e.code === 'KeyR') { if (state.result) els.start.click(); else { send({ type: 'hint' }); } }
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'Enter' && (!running || state.result || paused)) els.start.click();
});
addEventListener('blur', () => { if (running && !state.result && !paused) paused = true; });
let hudSig = '';
function renderHUD() {
  const n = Math.min(7, state.night), isl = L.ISLANDS[n - 1];
  const sig = JSON.stringify([state.mode, state.result, state.night, state.coins, state.stars, state.seated, state.queue, state.buffer, state.cook && state.cook.done, state.cook && Math.ceil(state.cook.progress), state.hints, state.api.energy && Math.round(state.api.energy / 10), state.tuyul.active, state.tuyul.taps, state.stations, state.selected, state.day && (state.day.ticksLeft, state.day.humans), state.hintUntil > state.tick, state.night]);
  if (sig === hudSig) return; hudSig = sig;
  $('hudNight').textContent = '🌙 Malam ' + n + '/7'; $('hudIsland').textContent = isl.name; $('hudCoins').textContent = '🪙 ' + state.coins; $('hudStars').textContent = '⭐ ' + state.stars;
  const showCard = !running || !!state.result || paused;
  els.card.hidden = !showCard;
  // ghosts
  els.ghosts.innerHTML = '';
  for (const gSeated of state.seated) {
    const G = L.GHOSTS[gSeated.gid]; const want = state.night === 7 ? L.config.bossWishes[gSeated.wish] : G.love; const D = L.DISHES[want];
    const div = document.createElement('button'); div.className = 'ghost' + (getTargetGhost() === gSeated.gid ? ' active' : '');
    const candlePct = Math.max(0, Math.round(gSeated.patience * 100));
    const bossWish = state.night === 7 ? ' — Wish ' + (gSeated.wish + 1) + '/5' : '';
    div.innerHTML = '<div class="face">' + G.emoji + ' <b>' + G.name + bossWish + '</b></div><div class="memory">💭 ' + G.memory + '</div><div class="dish">' + D.emoji + ' <b>' + D.name + '</b> → ' + D.station.toUpperCase() + '</div><div class="candle"><i style="width:' + candlePct + '%"></i></div><small>🕯️ ' + Math.max(1, Math.ceil(gSeated.patience * (gSeated.maxTicks || 440) / 10)) + 's · tap untuk pilih</small>';
    div.onclick = () => { send({ type: 'select', gid: gSeated.gid }); }; els.ghosts.appendChild(div);
  }
  if (state.queue.length) { const q = document.createElement('div'); q.className = 'ghost'; const G = L.GHOSTS[state.queue[0].gid]; q.innerHTML = '<div class="face">' + G.emoji + ' <b>ANTRI</b></div><small>' + G.name + ' menunggu…</small>'; els.ghosts.appendChild(q); }
  // stations haunt badges
  for (const st of Object.keys(stations)) { const h = state.stations[st].haunt > 0; stations[st].querySelector('.haunt').hidden = !h; stations[st].querySelector('.haunt').textContent = h ? ('Haunt ' + state.stations[st].haunt + 'x tap!') : ''; }
  // buffer preview
  const slots = [0, 1, 2].map(i => state.buffer.ing[i] ? L.INGREDIENTS[state.buffer.ing[i]].emoji : '·').join(' ');
  els.buf.textContent = '🍽️ ' + slots + (state.cook ? ' → ' + (state.cook.done ? '✅ ' + L.DISHES[state.cook.dish].emoji : '🔥 ' + Math.round((state.cook.progress / state.cook.need) * 100) + '%') : '');
  const dish = state.buffer.ing.length === 3 ? L.dishIdOfIng(state.buffer.ing) : null;
  const tgtGhost = state.seated.find(x => x.gid === getTargetGhost());
  const want = tgtGhost ? (state.night === 7 ? L.config.bossWishes[tgtGhost.wish] : L.GHOSTS[tgtGhost.gid].love) : null;
  const wantRasa = tgtGhost ? L.wantRasa(state, tgtGhost) : null;
  els.bufDish.textContent = dish ? (L.DISHES[dish].emoji + ' ' + L.DISHES[dish].name + (want && dish !== want ? ' ❌ (minta: ' + L.DISHES[want].name + ')' : ' ✅')) : (state.buffer.ing.length ? state.buffer.ing.map(x => L.INGREDIENTS[x].name).join(' + ') : 'Tap bahan berurutan… (Rasa di bawah)');
  // rasa bars: current vs target
  els.rasaBars.innerHTML = '';
  for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'rb'; const cur = state.buffer.rasa[i], tgt = wantRasa ? wantRasa[i] : 0;
    d.innerHTML = L.RASA_ICONS[i] + ' ' + cur + '/4 <span style="opacity:.7">target ' + tgt + '</span><div class="tracks">' +
      [0, 1, 2, 3].map(k => '<span class="dot' + (k < cur ? ' on' : '') + (k < tgt ? ' tgt' : '') + '"></span>').join('') + '</div>'; els.rasaBars.appendChild(d); }
  // api + tuyul + hint
  els.apiEnergy.textContent = state.api.energy < 30 ? '😴 lemot!' : '❤️ ' + Math.round(state.api.energy);
  els.tuyul.hidden = !state.tuyul.active; els.tuyulTaps.textContent = state.tuyul.taps + '/3';
  els.hintN.textContent = state.hints >= 99 ? '∞' : state.hints;
  // hint bubble
  if (state.hintUntil > state.tick && tgtGhost) { const D = L.DISHES[want]; els.hintBubble.hidden = false;
    els.hintBubble.textContent = '👵 Nenek: ' + D.name + ' = ' + D.ing.map(x => L.INGREDIENTS[x].name).join(' + ') + ' di ' + D.station.toUpperCase() + ', Rasa ' + (wantRasa || D.rasa).join('-') + ' (P-M-A-G)'; }
  else els.hintBubble.hidden = true;
  // day
  els.dayCard.hidden = !(state.mode === 'day' || state.mode === 'nightEnd');
  if (!els.dayCard.hidden && state.day) {
    $('day-title').textContent = (state.mode === 'nightEnd' ? '🌙 Malam ' + (state.night + 1) + '/7 di ' + L.ISLANDS[state.night].name : '☀️ Siang — ' + L.ISLANDS[state.night - 1].name + ' ⏱ ' + Math.ceil(state.day.ticksLeft / L.meta.tickRate) + 's');
    els.dayHumans.innerHTML = ''; els.dayShop.innerHTML = '';
    for (const h of state.day.humans) { const b = document.createElement('button'); b.innerHTML = h.emoji + '<small>' + h.name + ' ' + (h.met ? '✅ +' + h.coins + '🪙' : 'Tap! +' + h.coins + '🪙') + '</small>'; b.disabled = h.met; b.onclick = () => send({ type: 'dayTap', who: h.id }); els.dayHumans.appendChild(b); }
    for (const [id, u] of Object.entries(L.UPGRADES)) { const lv = state.upgrades[id] || 0; const cost = Math.round(L.config.upBase[id] * Math.pow(L.config.upMult, lv)); const b = document.createElement('button'); b.textContent = u.emoji + ' ' + u.name + ' Lv' + lv + ' — ' + (lv >= 2 ? 'MAX' : cost + '🪙'); b.disabled = lv >= 2 || state.coins < cost; b.onclick = () => send({ type: 'upgrade', id }); els.dayShop.appendChild(b); }
  }
}
// canvas ambience
let dpr = 1;
function resize() { dpr = Math.min(2, devicePixelRatio || 1); const r = canvas.parentElement.getBoundingClientRect(); canvas.width = r.width * dpr; canvas.height = r.height * dpr; }
addEventListener('resize', resize); resize();
const parts = [];
function burst(x, y, color, n) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 2, vy: -(Math.random() * 2 + .5), l: 1, c: color }); }
function drawAmbience(now) {
  const W = canvas.width, H = canvas.height, night = state.night || 1, isl = L.ISLANDS[night - 1];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, isl.palette[0]); gr.addColorStop(.6, isl.palette[1]); gr.addColorStop(1, '#120e2b');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // moon
  g.fillStyle = '#fff8d6'; g.beginPath(); g.arc(W * .78, H * .1, 26 * dpr, 0, 7); g.fill();
  g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(W * .78 - 8 * dpr, H * .1, 20 * dpr, 0, 7); g.fill();
  // string lights
  g.strokeStyle = '#ffb703'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 60 * dpr); g.quadraticCurveTo(W / 2, 100 * dpr, W, 60 * dpr); g.stroke();
  for (let i = 0; i <= 10; i++) { const x = W * i / 10, y = 60 * dpr + Math.sin(i / 10 * Math.PI) * 40 * dpr; g.fillStyle = '#ffd60a'; g.beginPath(); g.arc(x, y, 4 * dpr, 0, 7); g.fill(); }
  // wayang shadows (simple silhouettes)
  g.fillStyle = '#00000055';
  for (const wx of [.18, .45, .72]) { g.beginPath(); g.ellipse(W * wx, H * .3, 26 * dpr, 46 * dpr, Math.sin(now * .001 + wx * 9) * .2, 0, 7); g.fill(); }
  // counter
  g.fillStyle = '#3a2415'; g.fillRect(0, H * .66, W, H * .34); g.fillStyle = '#5c3a22'; g.fillRect(0, H * .66, W, 8 * dpr);
  g.fillStyle = '#fff7e0aa'; g.font = 'bold ' + 22 * dpr + 'px system-ui'; g.textAlign = 'center'; g.fillText('WARUNG NENEK', W / 2, H * .66 + 30 * dpr);
  // Api dragon by wok
  const fire = state.fire; const wag = Math.sin(now * .01) * 3 * dpr;
  g.fillStyle = state.api.energy < 30 ? '#e0a100' : '#ff6b35'; g.beginPath(); g.ellipse(W * .3 + wag, H * .62, 18 * dpr, 20 * dpr, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(W * .3 - 6 * dpr, H * .6, 4 * dpr, 0, 7); g.arc(W * .3 + 6 * dpr, H * .6, 4 * dpr, 0, 7); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.arc(W * .3 - 6 * dpr, H * .6, 2 * dpr, 0, 7); g.arc(W * .3 + 6 * dpr, H * .6, 2 * dpr, 0, 7); g.fill();
  if (fire && Math.random() < .4) burst(W * .3, H * .6, '#ffb703', 2);
  // steam while cooking
  if (state.cook && !state.cook.done && Math.random() < .25) burst(W * .5, H * .62, '#ffffff', 1);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.l -= .02; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.fillRect(p.x * dpr, p.y, 4 * dpr, 4 * dpr); }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].l <= 0) parts.splice(i, 1);
  g.globalAlpha = 1;
  if (night === 5) { g.strokeStyle = '#7ec8e355'; g.lineWidth = 1; for (let i = 0; i < 30; i++) { const x = (now * .2 + i * 37) % W, y = (now * .6 + i * 53) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 10 * dpr); g.stroke(); } }
  if (night === 7 && state.result === 'win') { g.fillStyle = '#fff7e0'; g.font = 'bold ' + 18 * dpr + 'px system-ui'; g.fillText('🌕 BULAN KEMBALI! 🌕', W / 2, H * .2); }
}
// loop: fixed step (meta.tickRate)
const step = 1000 / L.meta.tickRate; let acc = 0, last = performance.now(), frames = 0, fps = 0, fpsT = last;
function frame(now) {
  const dt = Math.min(100, now - last); last = now; frames++; if (now - fpsT > 1000) { fps = frames; frames = 0; fpsT = now; }
  if (running && !paused) {
    acc += dt;
    while (acc >= step) {
      acc -= step;
      if (clientSlow > 0) { clientSlow--; continue; }
      ctx.tick++; ctx.now = ctx.tick * 1000 / L.meta.tickRate;
      if (!state.result) state = L.applyAction(state, null, { type: 'tick' }, ctx);
      for (const e of state.events) if (e.id > lastEvent) { lastEvent = e.id; onEvent(e); }
      if (!state.result && lastEvent > (state.events.at(-1)?.id ?? 0)) lastEvent = 0;
    }
  }
  audio.music();
  renderHUD(); drawAmbience(now); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (new URLSearchParams(location.search).has('autostart')) { begin(); els.card.hidden = true; }
if (state.mode === 'title') { /* card visible by default */ }
// test hook (read by openmotion_game_playtest / capture_cover)
window.__omGame = {
  getState: () => Object.assign({}, state, { rules: L.config, phase: state.result || state.phase }),
  getStats: () => ({ fps, tick: state.tick, entities: state.seated.length }),
  sendAction: a => { if (!running) { els.start.click(); } send(a); },
  runSelfTests() {
    const res = {}; const t = (n, ok, d) => { res[n] = { pass: !!ok, detail: String(d) }; };
    t('dish-match', L.dishIdOfIng(['nasi', 'telur', 'kecap']) === 'nasiG', 'nasi telur kecap→nasiG');
    t('order-matters', L.dishIdOfIng(['kecap', 'nasi', 'telur']) === null, 'wrong order→null');
    t('rasa-tolerance', L.rasaOk([2, 1, 1, 4], [1, 1, 0, 4]) && !L.rasaOk([0, 0, 0, 0], [1, 1, 0, 4]), '±1 toleransi');
    t('islands-7', L.ISLANDS.length === 7 && L.ISLANDS[6].pool[0] === 'buto', '7 pulau, boss m7');
    t('boss-final-rasa', (() => { const s = { night: 7, upgrades: { candle: 0 } }; return L.wantRasa(s, { gid: 'buto', wish: 4 }).join(',') === '4,1,0,4'; })(), 'pedas 4');
    return res;
  },
};
document.title = 'Warung Hantu';
