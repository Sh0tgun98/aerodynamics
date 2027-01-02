# Tug
Fly a Piper Pawnee glider tug. `index.html` holds everything but two maps, which load from `maps/` when picked (three.js r128 comes from cdnjs). Copied from the Taildragger sim; that project is separate and is not changed from here.

## Build and check
- Needs `npm install`. `python3 assemble.py` makes `index.html`; `python3 dev.py` makes `dev.html` too, with test hooks on `window.T`.
- `./check.sh`: the four stock aircraft must still match `baseline/` exactly. The tow is off by default, so they must never move.
- `./towval.sh` (`-v` for figures): rope, dead weight, glide, tow, climb, heat, rough air, upset, signals, soaring, fence.
- `node fulltow.js`: a scripted pilot flies the whole job, tow to stop, in five winds.
- `node pagetow.js <free|t1|t4|t5|t6> [phone|small|land]`: the same inside the real page, with screenshots `pt_*.png`. Look at them.
- `node trafval.js`: released gliders as traffic, eight weather and field cases plus the tug. `node pagetraf.js [phone|small|land]`: four tows running in the page, handover, replay, launch hold.
- `node ../shared/panelshot.js`: pictures of the Pawnee's panel (`shared/panel_paw.js`, laid out from the owner's photo and shared with Topdresser).
- `node mt.js`: opens every menu tab at four sizes. ERR or OVERFLOW is a failure. Run it after any page change.

## Files
- `tow.js`: rope, glider, glider pilot, signals, lift for the glider, engine temperature. `tow.step(dt)` runs once before each `sim.step(dt)`; its forces reach the tug through `S.ext`.
- `traffic.js`: gliders after release. The rigid-body glider in `tow.js` is handed over 45 s after release (or at the next start) to a lighter point model; `tow.st.ent` links the two until the next tow. `S.tb` carries thermal time across `sim.place`, which resets `S.t`. `TR.step(dt)` runs after `TW.step(dt)`. Lessons and a change of field clear the sky.
- `tugpage.js`: glider, rope and signaller drawing, mirror, calls, score card. `debrief.js`: lessons `t1` to `t7`, replay (records the glider and rope).
- `phys2.js`: the original physics, plus `S.ext`, `S.pk` (engine wear), `CFG.ridge` (hill lift), `CFG.soar` (thermal spacing).
- `../shared/air.js`: gusts and thermals. `windAt` in `phys2.js` calls it. `cellsNear(x,z,t,n,y)` gives each thermal's core at height `y`; keep hold of one by its `id`, not its place. `node airval.js` checks it against the standard; run it, `towval.sh`, `fulltow.js` and `trafval.js` after any change.
- `towbot.js`, `fulltow.js`: scripted pilots for tests only.
- `maps/nzcg.js` (Centennial Park), `maps/lakestn.js` (Lake Station): ground, lakes, trees, roofs and photos, about 1.3 MB each. Their layout is in `FIELDS` in `phys2.js`; `turangi.js` draws all three measured fields. Use `FAR.wet(x,z)` to ask if a place is lake: at these two the lake is not the lowest ground. `node mapshot.js <field> [phone]` loads one in the page and takes pictures; `fulltow.js`, `trafval.js` and `pagetow.js` take a field too.
- `mapmaker/`: how those files were made, from LINZ open data (Python, rasterio, pyproj, scipy). `mk.py` fetches, `pack.py` packs; copy the result to `maps/`.
- Signs: -z forward, x right, y up. `ctl.p=1` is stick back.

## Rules
- Physics first. An upset is never scripted: only the glider pilot's lapse is, and the rope does the rest.
- Say in "What's modelled" when a number is an estimate. Figures and sources are in `RESEARCH.md`.
- Keep the map credits in `shell.html` (Turangi: LINZ, WRAPS, Waikato Regional Council; the other two are listed beside it; all CC BY 4.0). No club or maker logos. It is a game, not flight training.
