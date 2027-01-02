# joins the source files into one self-contained index.html
import sys
sh=open('shell.html').read()
# VALID block lives in index generation step; keep it in a separate file
V=open('valid.js').read()
s=sh.replace('/*MODEL*/',open('model.js').read()+'\n'+open('cockpit_s6.js').read()+'\n'+open('model_cub.js').read()+'\n'+open('model_cat.js').read()+'\n'+open('../shared/panel_paw.js').read()+'\n'+open('model_paw.js').read()).replace('/*SOUND*/',open('sound.js').read()).replace('/*VALID*/',V).replace('/*PADS*/',open('../shared/profiles.js').read()+open('pads.js').read()).replace('/*DEBRIEF*/',open('debrief.js').read()).replace('/*TURANGI*/',open('nztn_img.js').read()+open('turangi.js').read()).replace('/*PHYS*/',open('phys2.js').read().split('//PHYS-END')[0].split('//PHYS-START')[1]+open('nztn_data.js').read()+'\n'+open('../shared/air.js').read().split('//AIR-END')[0]+'createSim.air=mkAir;\n')
s=s.replace('/*TUG*/',open('tugpage.js').read()).replace('/*TOWPHYS*/',open('tow.js').read().split('//TOW-END')[0]+open('traffic.js').read().split('//TRAFFIC-END')[0])
sys.path.insert(0,'../shared');import vr
s=vr.inject(s,'tug')
open('index.html','w').write(s)
