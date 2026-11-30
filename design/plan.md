# WARUNG HANTU — design plan

Routing: Track `Fast` · 3C `discrete-ui` (tap/drag UI, no free movement) · Core Loop `puzzle-pressure` (+ `skill-flow`) · Runtime `logic.js + simulate` (deterministic night state machine) + DOM/Canvas client.

- First-glance identity: 9:16 portrait night warung, glowing sign BUKA, two rows of ghost customers with candle patience bars facing three kitchen stations, ingredient tray + Rasa buttons at thumb height.
- Native core fun: decode a ghost memory pictogram into an ordered 3-ingredient Indonesian dish, season to 4-bar RASA, beat the candle — cooking-game recipe reading under time pressure.
- Native outcome model: run = 7 nights; night outcome = clear / laos (3 angry ghosts); run outcome = boss fed (win) / night fail with roguelite retry keeping upgrades.

Pitch: Ara (22) inherits Warung Nenek; each midnight a new island-warped night, the dead line up with one forgotten memory each, only one exact dish + RASA frees them. [locked] Genre/format/cast/BUTO IJO boss/Api/Grandma/Tuyul all from brief. [assumption] Boss = 5 sequential wishes ending with Nasi Goreng Pedas Lv10 (Pedas 4 + Gurih 4).

Signature Twist: TUYUL thieves become helpers — feed him Gorengan and he steals ingredients *for* you (next dish starts with its first ingredient). Peak Moment: Buto Ijo burps the moon back (screen shake, month-long glow, slow-mo).

Acceptance invariants (hard fails if broken):
1. `simulate reference` reaches run win (7 nights) with perfect pilot.
2. `simulate idle` (no player actions) ends in loss (ghosts storm off / night fails) < 2500 ticks.
3. Dish rule: exact order + RASA within ±1 = love; exact order + RASA off = okay (no haunt); wrong dish set = angry + haunts a station, cleanse = 5 taps.
4. Systems observable: Api sleep slows cooking & passing ticks with pet restores; Tuyul event spawns, 3 taps catch, Gorengan feed sets helper; Grandma hint capped 3/night; day phase gives 2 humans + 3 upgrades; night fail keeps upgrades on restart.
5. Playtest: Night 1 playable one-thumb, ghost order readable in ≤5s, pause P/Esc, restart works, phase ready, no console errors.

Top config levers: `candleMax` (per-night base patience), `cookTicks` per station, `tolerance` (RASA ±1), `hauntTaps` (5), `upgradeCosts`, `tuyulPeriod`.

Core loop (30s): read bubble → tap 3 ingredients in order → tap RASA to target bars → tap station → tap SERVE → star/tip or haunt. First meaningful interaction ≤2 taps (starter ghost pre-focused, Saran Nenek card shows Bakso).

Retention: near-miss candle tension; island reveal per night; star-collection + upgrade ladder; Tuyul comedy.

Feel: steam/fire particles, wok burst on perfect cook, warm glow flash on love / blue cold wash on haunt, 0.5s slow-mo on perfect serve (client hitStop), Api wiggle on pet, sizzle/ding Web Audio.

Scope must-have: 7 nights/islands, 6 ghosts + boss, 8 dishes, 3 stations, Tuyul/Api/Grandma/haunt, day phase + 3 upgrades, win/lose/restart, localStorage best + unlocked night, procedural art/audio. Not this time: generated art/audio (user: procedural, no external assets), paid media, multiplayer, WeChat.

## Difficulty plan
Night1: 2 ghosts, candle 44s, Pocong+random. N2: 3 ghosts, ojek impatience. N3: 3 slow poetic, 5 wishes. N4: tourists Pedas extra (RASA tolerance ±1 but target Pedas≥3). N5: students rain (visual). N6: sea ghosts + Sundel. N7: boss 5 wishes.

## Brief changes
None yet.

## Follow-up opportunities
- Local-market publication (await user consent).
- Trailers / additional ghost traits per island.
