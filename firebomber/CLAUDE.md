# Firebomber
Drop water on grass and gorse fires from a Piper Pawnee. One hosted file: `index.html` (three.js r128 comes from cdnjs). Copied from Topdresser, which came from the Taildragger sim; those are separate and are not changed from here.

## Build and check
- Needs `npm install`. `python3 assemble.py` makes `index.html`; `python3 dev.py` makes `dev.html` too, with test hooks on `window.T`.
- `./check.sh`: the four stock aircraft must still match `baseline/` exactly.
- `node jobval.js`: fire spread, water on the ground, wet lines, rising air, wires, loading.
- `node heatval.js`: rising air over each fire against the line-plume estimate.
- `node winval.js`: can each fire be won? Loads laid well and fairly well, with no flying. "house dry" must be winnable; "bad" should not be.
- `node lapbot.js`: a scripted pilot flies six whole jobs. `node lapbot.js <case 0-5> [print step] [chars]` for one.
- `node pagejob.js <grass|house|shift|f1..f6> [desk|phone|small|land] [hill]`: the same inside the real page, screenshots `pt_*.png`. Look at them.
- `node look.js <desk|phone|land> <home|hill> <seconds of growth> <mild|dry|bad>`: a grown fire in real time, for pictures of smoke and flame.
- `node pageui.js`: real keys and buttons, wires, ground crew, wind change, 20 minute hand-over.
- `node mt.js`: opens every menu tab at four sizes. ERR or OVERFLOW is a failure. Run it after any page change.

## Files
- `job.js`: everything without graphics. `createBlaze` is the fire on a 120 x 120 grid of 5 m squares; `createJob` is the load, drop, crews, wires, wind change and laps. `job.step(dt)` runs once before each `sim.step(dt)`.
- `jobpage.js`: ground, flames, smoke, trucks, map, calls, score card. `debrief.js`: lessons `f1` to `f6`, replay.
- `phys2.js`: as in Topdresser, plus one line in `windAt` that adds `S.heat`, the rising air over the fire.
- Custom shaders need three's logdepthbuf chunks, or the ground hides them.
- Signs: -z forward, x right, y up. `ctl.p=1` is stick back.

## Rules
- Physics first. Say in "What's modelled" when a number is an estimate. Figures and sources are in `RESEARCH.md`.
- No agency or maker logos. It is a game, not flight or fire training.
