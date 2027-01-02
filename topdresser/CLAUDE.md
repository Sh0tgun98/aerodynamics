# Topdresser
Fly topdressing loads off a steep hill strip in a Piper Pawnee. One hosted file: `index.html` (three.js r128 comes from cdnjs). Copied from the Taildragger sim; that project is separate and is not changed from here.

## Build and check
- Needs `npm install`. `python3 assemble.py` makes `index.html`; `python3 dev.py` makes `dev.html` too, with test hooks on `window.T`.
- `./check.sh`: the four stock aircraft must still match `baseline/` exactly.
- `node jobval.js`: load, balance, swath width, evenness, drift, emergency dump, wires.
- `node lapbot.js`: a scripted pilot flies the whole job in four winds. `node lapbot.js <wind 0-3> <load> <target kg>` for one.
- `node pagejob.js <one|tonne|j1..j5> [phone|small|land]`: the same inside the real page, screenshots `pt_*.png`. Look at them.
- `node pageui.js`: real keys and buttons, sun glare, sheep.
- `node ../shared/panelshot.js`: pictures of the Pawnee's panel (`shared/panel_paw.js`, shared with Tug).
- `node mt.js`: opens every menu tab at four sizes. ERR or OVERFLOW is a failure. Run it after any page change.

## Files
- `job.js`: the job without graphics: loader, laps, outlet, where product lands, wires, sheep, building breeze. `job.step(dt)` runs once before each `sim.step(dt)`.
- `jobpage.js`: paddock, map, loader drawing, sky, buttons, calls, score card. `debrief.js`: lessons `j1` to `j5`, replay.
- `phys2.js`: the original physics plus `setLoad(kg)` (mass, CG and inertia as the hopper changes) and `stand(x,z,yaw)`.
- Signs: -z forward, x right, y up. `ctl.p=1` is stick back.

## Rules
- Physics first. Say in "What's modelled" when a number is an estimate. Figures and sources are in `RESEARCH.md`.
- No club or maker logos. It is a game, not flight training.
