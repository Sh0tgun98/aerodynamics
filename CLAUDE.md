# Aerodynamics
One site, hosted from `main` with GitHub Pages: a front page and four sims, each one self-contained `index.html`. Pushing to `main` publishes, so push only finished work there.

- `taildragger/`: the original sim, kept as it was. Do not change it.
- `tug/`, `topdresser/`, `firebomber/`: each has its own `CLAUDE.md`. Read it before working there.
- `front.html`: source of the front page. `shared/profiles.js`: control profiles, built into the front page and the three newer sims.
- `python3 build.py` builds everything except the original. `npm install` at the top is needed for tests; `dev.html` looks for `node_modules` in the sim's own folder, so link it there.
- `node profval.js`: the shared profiles, across the real pages from a local web server. Run it after touching `shared/profiles.js`, `pads.js` or the front page.

## Control profiles
- Kept in the browser under `aero-controls-1`. A sim reads and writes only the functions in its own `CTLK` list and keeps the rest.
- The original has its own copy (`td-cfg2`). `Ctl.original()` on the front page carries changes both ways.
- Function keys (`p`, `r`, `y`, `t`, `spr`, `rel`...) are shared names. Give a new control a new key unless it means the same thing everywhere.

## Rules
- Physics first. Say when a number is an estimate.
- Manuals, drawings and photos the user supplied are copyright: cite figures, never commit the files. No agency or maker logos.
- Keep the Turangi credit (LINZ, WRAPS, Waikato Regional Council, CC BY 4.0).
- Works by touch on a phone and with stick and pedals on a computer.
