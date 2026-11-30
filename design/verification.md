# WARUNG HANTU — verification

## Real measurements
- `openmotion_game_validate`: passed, no diagnostics (warnings: verification.md, then cover — both resolved).
- `openmotion_game_simulate` reference: over=true, winners=[player-1], tick=850, stars=40, dishes=29, freed=29 (7 nights incl. boss).
- `openmotion_game_simulate` idle: over=true, winners=[], tick=528 (<2500), night 1 loss.
- Weak route (wrong dish + idle, local runtime): loss, station wok haunt=5.
- `openmotion_game_playtest` (1 client, scripted cook Pocong Bakso correctly): 9/9 assertions pass, self-tests 5/5, fps 61, console errors 0, mobile 390x844 no overflow; state coins=35 stars=1 dishes=1 freed=1.
- Cover: 1280x720 captured, inspected; candle seconds fixed (21s/52s), tray sizing polished.

## Known gaps (P2)
- Tray fits 2 rows at 40px min-width; smaller phones may wrap to 3 rows.
- Only 2 ghosts seated at once (queue visual) — fuller dining room deferred.
- Drag ingredient→station not implemented; tap-tap only (brief allows drag OR tap).
- Day phase humans are tap-only (no drag serve), boss wish RASA final target simplified to [4,1,0,4].
- Tuyul helper = next-dish speed + auto first ingredient (not full ingredient fetch animation).
