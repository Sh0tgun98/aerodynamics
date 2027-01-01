# Taildragger sim: source and handoff

A browser flight sim about tailwheel flying. Low-poly look, detailed aerodynamics and ground handling. This is v32. It builds to one self-contained `index.html` (Three.js r128 from cdnjs is the only outside file). It must work on a phone by touch, and on a computer with keyboard, gamepad, or joystick and pedals.

## Build and check
```
npm install
python3 dev.py        # writes index.html (to share) and dev.html (same page plus a window.T test hook)
sh check.sh           # stock aircraft must match baseline/ exactly
node mt.js </dev/null # opens every menu tab at four screen sizes; any line with ERR is a failure
```
Page tests need Chrome. Set `CHROME=/path/to/chrome` if it is not at /usr/bin/google-chrome. Always run node tests with `</dev/null` and a timeout.

`dev.py` looks for the exact text `sim.place('takeoff');\nrequestAnimationFrame(frame);` in `shell2.html`. Keep it.

## Files
- `phys2.js`: all physics. `createSim(THREE)` returns `{S, step, place, build, hopper, AC, CFG, TUNE, ENV, ground, relief, ...}`. No page code, so it runs in Node.
- `shell2.html`: page, menu, camera, input, HUD and main loop. Other files are spliced in at `/*MODEL*/`, `/*PHYS*/` and similar markers.
- `model.js` (S-6 and shared parts), `model_cub.js`, `model_cat.js`, `model_paw.js`, `cockpit_s6.js`: aircraft drawings.
- `turangi.js`, `nztn_data.js`, `nztn_img.js`: Turangi aerodrome from LiDAR and aerial photos. About 1.4 MB of the build. Drop them if a new sim doesn't use Turangi.
- `debrief.js`: landing scoring, lessons and replay. `sound.js`, `pads.js` (controllers), `valid.js` (in-page test flights against book figures).

## Physics
- 240 Hz fixed step, separate from drawing. Runway runs along -z, x is right, y is up, heading 0 is -z. SI units inside, mph/kt/ft on screen.
- `S` is the state: `pos, vel, q` (attitude), `w` (body rates), `thr, rpm, flap, ctl{p,r,y,trim,brL,brR}, tel` (readouts), `gear, surf, crashed`. `ctl.p = 1` is stick fully back.
- `PLANES` holds each aircraft's data. `fit(P)` applies options (tyres, gear, VGs, tailwheel). `build()` works out mass, CG, inertia and surfaces.
- Forces: wing, tail and fin panels with stall, prop wash and swirl, P-factor, gyroscopic effect, ground effect, downwash, tail buffet, and tyre and leg springs in series.
- Forces are summed inside `step()`: world-frame force in `Fw`, body-frame moment in `Mb`. A new outside force (such as a tow rope) goes in at its attachment point the same way the gear forces do.
- `hopper(dt, open)` drops load from the Pawnee and takes it off `AC.mass`. It does not yet move the CG or change inertia as it empties.
- `STD=1` (or `CFG.std`) uses sea-level air everywhere, which the baselines need.

## Lessons learned
- After changing anything on the page, run `mt.js`. One apostrophe in a quoted string broke the whole page once.
- Change physics without changing stock results unless that is the point, and say so when it is.
- Test pilots in the scripts are crude. When a test fails, check the script's flying before blaming the physics.
- The test machine draws at about 11 fps, so page tests need long presses (0.7 s) and waits.
- Pull full back stick at flying speed and it balloons and drops a wing. That is right.
- Phones: check at 360 x 640 and 390 x 780, and in landscape.
- Mark estimates as estimates in the "What's modelled" list.

## Rules
- Real aircraft are the S-6, Super Cub ZK-BKA, BushCat ZK-PAW and Pawnee ZK-TPO. No club or maker logos.
- Keep the Turangi map credit (LINZ, WRAPS, Waikato Regional Council, CC BY 4.0) if any of that data is used.
- It is a game, not flight training. Keep that line.
