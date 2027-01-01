# Firebomber
Drop water on grass and gorse fires from a Piper Pawnee, Air Tractor AT-502B or AT-802F, Thrush 510P2+ or PAC Cresco. One hosted file: `index.html` (three.js r128 comes from cdnjs). Copied from Topdresser, which came from the Taildragger sim; those are separate and are not changed from here.

## Build and check
- Needs `npm install`. `python3 assemble.py` makes `index.html`; `python3 dev.py` makes `dev.html` too, with test hooks on `window.T`.
- `./check.sh`: the four stock aircraft must still match `baseline/` exactly.
- `node jobval.js`: fire spread, water on the ground, wet lines, rising air, wires, loading.
- `node heatval.js`: rising air over each fire against the line-plume estimate.
- `node agval.js <at8|at5|s2r|cre> [mass|stall|climb|level|glide|takeoff|land]`: a turbine aircraft against its published figures. Run the parts side by side.
- `node nwval.js`: Cresco nosewheel: steering, over-rotating, full brakes.
- `node hillval.js`: Cresco landings and takeoffs on the hill strip.
- `node pageag.js`: picks each turbine aircraft in the page, starts a job, tries the Cresco landing lessons.
- `node revval.js`: what reverse does on the roll-out in each turbine aircraft. `node pagerev.js`: getting it from the button, with the throttle cracked open and held from before touchdown.
- `node pageat8.js`: the 802's buttons and keys, reverse, gate levels, lessons, and swapping back to the Pawnee.
- `node winval.js paw` or `node winval.js <at5|s2r|cre|at8> <level>`: can each fire be won? Loads laid well and fairly well, with no flying. "house dry" must be winnable; "bad" should not be.
- `node lapbot.js`: a scripted pilot flies sixteen whole jobs: 0-5 Pawnee, 6-8 the 802, 9-10 the 502, 11-12 Thrush, 13-15 Cresco (15 off the hill). `node lapbot.js <case 0-15> [print step] [chars]` for one.
- `node pagejob.js <grass|house|shift|f1..f6> [desk|phone|small|land] [hill|at5|s2r|cre|at8]`: the same inside the real page, screenshots `pt_*.png`. Look at them.
- `node look.js <desk|phone|land> <home|hill> <seconds of growth> <mild|dry|bad>`: a grown fire in real time, for pictures of smoke and flame.
- `node pageui.js`: real keys and buttons, wires, ground crew, wind change, 20 minute hand-over.
- `node mt.js`: opens every menu tab at four sizes. ERR or OVERFLOW is a failure. Run it after any page change.

## Files
- `job.js`: everything without graphics. `createBlaze` is the fire on a 120 x 120 grid of 5 m squares; `createJob` is the load, drop, crews, wires, wind change and laps. `job.step(dt)` runs once before each `sim.step(dt)`.
- `jobpage.js`: ground, flames, smoke, trucks, map, calls, score card. `debrief.js`: lessons `f1` to `f6`, replay.
- `phys2.js`: as in Topdresser, plus one line in `windAt` that adds `S.heat`, the rising air over the fire.
- Turbine aircraft: `PLANES.at8|at5|s2r|cre`, `momT` and `turbine` in `phys2.js`. `fb` in the entry holds its fire gear; `JB.big()` is true when one is flying. `model_at8.js` is the 802 and the shared panel and cockpit, `model_ag.js` the other three. `HV` in `shell.html` holds loads and speeds for the page. Flat strip only (1,400 m) except the Cresco, which can use the hill, locking tailwheel (the Cresco has a nosewheel, `nw`), bigger fires (`FIRES.*.big`). `ctl.rev` is reverse, ground only.
- Custom shaders need three's logdepthbuf chunks, or the ground hides them.
- Signs: -z forward, x right, y up. `ctl.p=1` is stick back.

## Rules
- Physics first. Say in "What's modelled" when a number is an estimate. Figures and sources are in `RESEARCH.md`.
- The manuals, brochure, drawings and photos the user supplied are copyright: cite figures, never commit the files.
- No agency or maker logos. It is a game, not flight or fire training.
