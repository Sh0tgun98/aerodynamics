# Builds the front page and all four sims. The original taildragger/ sources are never changed: its page is built from them, then given the Backcountry map, the S-7, a link back to the front page and the headset view.
import subprocess,sys
sys.path.insert(0,'shared');import vr,backcountry,s7
open('index.html','w').write(open('front.html').read().replace('/*PROFILES*/',open('shared/profiles.js').read()))
for d in('tug','topdresser','firebomber'):subprocess.run(['python3','dev.py'],cwd=d,check=True)
subprocess.run(['python3','assemble.py'],cwd='taildragger',check=True)
f='taildragger/index.html';t=s7.add(backcountry.add(open(f).read()))
b='<button id="b-res"';c='#card h1{font:';assert t.count(b)==1 and t.count(c)==1
t=t.replace(b,'<a id="home" href="../">All sims</a>'+b).replace(c,'#home{color:#f6f8fb;opacity:.8;font-size:14px;font-weight:700;padding:12px 4px;margin-left:auto;white-space:nowrap}@media(max-width:480px){#card header h1{font-size:23px}#card header #b-res{padding:0 9px;font-size:14px}}@media(max-height:480px){#home{display:none}}'+c)
open(f,'w').write(vr.inject(t,'taildragger'))
