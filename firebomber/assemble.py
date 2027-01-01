# joins the source files into one self-contained index.html
import sys
sh=open('shell.html').read()
# VALID block lives in index generation step; keep it in a separate file
V=open('valid.js').read()
s=sh.replace('/*MODEL*/',open('model.js').read()+'\n'+open('cockpit_s6.js').read()+'\n'+open('model_cub.js').read()+'\n'+open('model_cat.js').read()+'\n'+open('model_paw.js').read()+'\n'+open('model_at8.js').read()+'\n'+open('model_ag.js').read()).replace('/*SOUND*/',open('sound.js').read()).replace('/*VALID*/',V).replace('/*VR*/',open('../shared/vr.js').read()).replace('/*PADS*/',open('../shared/profiles.js').read()+open('pads.js').read()).replace('/*DEBRIEF*/',open('debrief.js').read()).replace('/*PHYS*/',open('phys2.js').read().split('//PHYS-END')[0].split('//PHYS-START')[1])
s=s.replace('/*JOBPAGE*/',open('jobpage.js').read()).replace('/*JOB*/',open('job.js').read().split('//JOB-END')[0])
open('index.html','w').write(s)
