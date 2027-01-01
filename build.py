# Builds the front page and the three sims that share code. The original taildragger/ is never rebuilt or changed.
import subprocess
open('index.html','w').write(open('front.html').read().replace('/*PROFILES*/',open('shared/profiles.js').read()))
for d in('tug','topdresser','firebomber'):subprocess.run(['python3','dev.py'],cwd=d,check=True)
