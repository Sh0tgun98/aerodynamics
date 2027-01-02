# Aerodynamics
One site, hosted from `main` with GitHub Pages: a front page and four sims, each one self-contained `index.html`. Pushing to `main` publishes, so push only finished work there.

- `taildragger/`: the original sim, kept as it was. Do not change it. The exceptions, asked for by the user: `build.py` builds its `index.html` from the untouched sources, then adds an All sims link and the headset view.
- `tug/`, `topdresser/`, `firebomber/`: each has its own `CLAUDE.md`. Read it before working there.
- `front.html`: source of the front page. `shared/air.js`: gusts and thermals, in Tug only so far. `shared/profiles.js`: control profiles, built into the front page and the three newer sims.
- `python3 build.py` builds everything. `npm install` at the top is needed for tests; `dev.html` looks for `node_modules` in the sim's own folder, so link it there.
- `node profval.js`: the shared profiles, across the real pages from a local web server. Run it after touching `shared/profiles.js`, `pads.js` or the front page.

## Headset view
- `shared/backcountry.py` and `.patch`: the Backcountry map, copied from the owner's S-6 and S-7 sim (`Rans-Sim`). `build.py` adds it to the built Taildragger page before the headset view; the sources stay as they are. The patch is pairs of whole lines, and a changed source line stops the build and names the pair. `node shared/bushval.js phys` proves the other strips still fly exactly as the sources do; `page` and `fly` `[phone|small|land]` check the page.
- `shared/s7.py`, `s7_data.js`, `s7_model.js`: the RANS S-7S and early S-7 from the same sim, added after the Backcountry. `RANS=<its index.html> node shared/bushval.js phys` also proves they fly exactly as they do there; `node shared/bushval.js s7 [phone|small|land]` checks their menus, book flights and pictures.
- `shared/vr.js`, WebXR, in every sim. `shared/vr.py` puts it into the built pages of Tug, Topdresser and the original (menu lines, kneeboard lines, buttons and Help are there, one entry a sim); Firebomber has its own hooks in `shell.html`. Needs https, so it never shows on a downloaded file. It uses the sim's own frame loop, `S`, `thr` and cockpit eye point, and adds the Touch controllers to what `readPad` returns. The debrief in VR is the page's own `openDeb` and replay: `vr.js` only reads `#deb`, draws it on the tablet, and clicks its buttons, so a change to a debrief shows in both. Outside views keep the horizon level; `By the strip` stands still.
- three.js r128: use `R.xr.setAnimationLoop`, not `R.setAnimationLoop`, or the page and the headset both run the loop.
- `firebomber/vrval.js [aircraft] [1 for pictures] [1 or 2]` and `shared/vrval.js <tug|topdresser|taildragger> [1 for pictures] [airfield or -] [1 or 2 for half of it]` fly it on an emulated Quest 2 (`iwer`). That proves the controls and the geometry, not the frame rate. The kneeboard shows the real one.

## Control profiles
- Kept in the browser under `aero-controls-1`. A sim reads and writes only the functions in its own `CTLK` list and keeps the rest.
- The original has its own copy (`td-cfg2`). `Ctl.original()` on the front page carries changes both ways.
- Function keys (`p`, `r`, `y`, `t`, `spr`, `rel`...) are shared names. Give a new control a new key unless it means the same thing everywhere.

## Rules
- Physics first. Say when a number is an estimate.
- Manuals, drawings and photos the user supplied are copyright: cite figures, never commit the files. No agency or maker logos.
- Keep the Turangi credit (LINZ, WRAPS, Waikato Regional Council, CC BY 4.0).
- Works by touch on a phone and with stick and pedals on a computer.
