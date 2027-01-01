exec(open('assemble.py').read())
s=open('index.html').read().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','node_modules/three/build/three.min.js')
s=s.replace("sim.place('takeoff');\nraf=requestAnimationFrame(frame);","sim.place('takeoff');\nwindow.T={JB,JS,JO,jobCard,jobWatch,spreadBtn,dumpBtn,W,lesson,LESSONS,deb:()=>DB,lesson,openDeb,closeDeb,analyse,LESSONS,deb:()=>DB,crT:()=>crT,parts:()=>[wingL.visible,wingR.visible,blades.scale.x,debris.length,debris.filter(d=>d.g.visible).length],rec:()=>REC,ld:()=>LD,DT,resetAir:v=>{air=v;},sim,S,start,CFG,W,snd,setFlap,look,cam,R,scene,applyStrip,applyLand,applyField,setW,frame,say,watch,setThr:v=>thr=v,VR,relief,paused:()=>paused,setCam:v=>{camMode=v;snap=true},pause:v=>paused=v};\nraf=requestAnimationFrame(frame);")
assert 'window.T=' in s
open('dev.html','w').write(s)
