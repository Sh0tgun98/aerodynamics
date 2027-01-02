// ---------- headset view: sit at the pilot's eye in any WebXR browser (Quest on its own, or a PC headset through Chrome) ----------
// Uses the sim's own R, scene, cam, S, thr, paused. A real stick and pedals keep working; the Touch controllers add to them.
const VR=(()=>{const o={on:false,ended:false},V3=THREE.Vector3,Q=THREE.Quaternion,own=/Quest|OculusBrowser/i.test(navigator.userAgent);let C={},ses=null,n=0,rc=0,sc=own?.9:1,slow=0,tick=0,bT=0,was='',out=false;
 const rig=new THREE.Group(),off=new THREE.Group(),eye=new THREE.PerspectiveCamera(70,1,.05,14000);scene.add(rig);rig.add(off);off.add(eye);rig.visible=false;
 const q1=new Q(),q2=new Q(),v1=new V3(),UP=new V3(0,1,0),e1=new THREE.Euler(0,0,0,'YXZ');
 // two flat signs: a kneeboard, and messages above the windscreen
 const sign=(w,h,pw,ph,x,y,z)=>{const c=document.createElement('canvas');c.width=pw;c.height=ph;const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.position.set(x,y,z);m.lookAt(0,0,0);m.renderOrder=999;m.frustumCulled=false;rig.add(m);return{m,t,g:c.getContext('2d'),w:pw,h:ph};};
 const knee=sign(.25,.365,520,760,-.24,-.57,-.27),note=sign(.62,.155,1024,256,0,.26,-1.08);note.m.visible=false;
 // hands, so you can see where the controllers are
 const hands=[0,1].map(i=>{const g=R.xr.getControllerGrip(i),m=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.08),new THREE.MeshLambertMaterial({color:0x2a3138}));m.renderOrder=998;g.add(m);off.add(g);return g;});
 const st={left:{b:[],g:null},right:{b:[],g:null}},dz=v=>Math.abs(v||0)<.12?0:(v-Math.sign(v)*.12)/.88;
 // the menu: the page's own menu buttons, drawn on a panel. Point and pull the trigger, or use a thumbstick and A
 const PW=900,RH=66,menu=sign(.84,1.0267,PW,1100,0,-.03,-1.2),pts=[0,1].map(i=>{const g=R.xr.getController(i),l=new THREE.Mesh(new THREE.BoxGeometry(.004,.004,1.2),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.7,depthTest:false,fog:false}));l.position.z=-.6;l.renderOrder=1002;l.frustumCulled=false;g.add(l);off.add(g);g.userData.l=l;return g;}),dot=new THREE.Mesh(new THREE.CircleGeometry(.009,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,fog:false}));
 menu.m.renderOrder=1001;menu.m.visible=false;dot.renderOrder=1003;rig.add(dot);const ray=new THREE.Raycaster(),v2=new V3();let sel='',hov='',mw='',hx=0,ph='right';
 const open=()=>!$('menu').hidden,shown=e=>{for(let x=e;x&&x.tagName!=='SECTION';x=x.parentElement)if(x.hidden)return false;return true;};
 const rows=()=>{const L=[];if(S.crashed||o.ended)L.push({t:'Fly again',go:()=>{o.ended=false;(C.again||again)();}});if(canRes)L.push({t:'Resume flight',go:()=>{o.ended=false;closeMenu();}});
  for(const r of C.menu){if(r.go){L.push({t:r.t,go:()=>{o.ended=false;r.go();}});continue;}const e=$(r.id);if(!shown(e))continue;
   if(r.out){L.push({t:r.t,v:$(r.out).textContent,d:k=>{e.value=+e.value+k*(r.by||1);e.dispatchEvent(new Event('input',{bubbles:true}));}});continue;}
   const B=[...e.children].filter(b=>!b.hidden&&!b.disabled),i=B.findIndex(b=>b.getAttribute('aria-checked')==='true');if(B.length)L.push({t:r.t,v:i<0?'':B[i].firstChild.textContent,d:k=>B[(Math.max(0,i)+k+B.length)%B.length].click()});}
  L.push({t:'Recentre seat',go:o.recentre},{t:'Leave VR',go:()=>ses.end()});return L;};
 const menuDraw=L=>{const h=JSON.stringify([L,sel]);if(h===mw)return;mw=h;const g=pane(menu,'rgba(11,27,40,.96)');g.textBaseline='middle';g.textAlign='left';g.font='900 52px Nunito,sans-serif';g.fillText($('menu').querySelector('h1').textContent,40,56);
  L.forEach((r,i)=>{const y=104+i*RH,on=r.t===sel;if(on){g.fillStyle='#1d6fa5';g.fillRect(20,y,PW-40,RH-6);}g.fillStyle=r.go?'#ffd24a':'#f6f8fb';g.font='800 36px Nunito,sans-serif';g.textAlign='left';g.fillText(r.t,40,y+31);
   if(r.d){g.fillStyle='#f6f8fb';g.textAlign='center';g.font='900 44px Nunito,sans-serif';g.fillText('\u2039',410,y+28);g.fillText('\u203a',850,y+28);let z=37;do g.font=`800 ${--z}px Nunito,sans-serif`;while(z>20&&g.measureText(r.v).width>390);g.fillText(r.v,630,y+31);}});
  g.textAlign='center';g.fillStyle='#a9bccb';g.font='700 25px Nunito,sans-serif';g.fillText('Point and pull the trigger, or thumbstick and A. Y closes.',PW/2,1072);menu.t.needsUpdate=true;};
 // returns the row under a controller's beam
 const aim=(i,L)=>{const g=pts[i];if(!g.visible)return null;g.updateWorldMatrix(true,false);ray.ray.origin.setFromMatrixPosition(g.matrixWorld);ray.ray.direction.set(0,0,-1).transformDirection(g.matrixWorld);menu.m.updateWorldMatrix(true,false);const k=ray.intersectObject(menu.m)[0];if(!k)return null;dot.visible=true;dot.position.copy(rig.worldToLocal(v2.copy(k.point)));dot.quaternion.copy(menu.m.quaternion);hx=k.uv.x*PW;const y=(1-k.uv.y)*1100-104;return y<0?null:L[Math.floor(y/RH)]||null;};
 const menuPad=(s,p,h,i,hit,dt)=>{const L=rows();let at=L.findIndex(r=>r.t===sel);if(at<0){at=0;sel=L[0].t;}h.g=null;const tr=hit(0),a=hit(4),y=hit(5);hit(3);if(ses.inputSources.length<2)ph=s.handedness;const me=s.handedness===ph;pts[i].userData.l.visible=me; // one hand points; pulling the other trigger swaps
  if(me)dot.visible=false;else if(tr){ph=s.handedness;hov='';return;}
  const r=me?aim(i,L):null;if(me&&(r?r.t:'')!==hov){hov=r?r.t:'';if(r)sel=r.t;}const ax=dz(p.axes[2]),ay=dz(p.axes[3]),big=Math.max(Math.abs(ax),Math.abs(ay))>.5;if(!big)h.nav=0;else if((h.nav=(h.nav||0)-dt)<=0){h.nav=h.nx?.16:.4;h.nx=1;if(Math.abs(ay)>Math.abs(ax)){at=(at+Math.sign(ay)+L.length)%L.length;sel=L[at].t;}else{const q=L.find(r=>r.t===sel);if(q&&q.d)q.d(Math.sign(ax));}}if(!big)h.nx=0;
  const act=(q,k)=>{if(!q)return;o.buzz([20]);(q.go||q.d)(k);};if(tr)act(r||L.find(q=>q.t===sel),r&&r.d&&hx<520&&hx>340?-1:1);else if(a&&s.handedness==='right')act(L.find(q=>q.t===sel),1);else if(y&&s.handedness==='left'&&canRes){o.ended=false;closeMenu();}};
 const wrap=(g,t,x,y,w,lh,max)=>{let l='',k=0;for(const s of t.split(' ')){const u=l?l+' '+s:s;if(l&&g.measureText(u).width>w){g.fillText(l,x,y);y+=lh;l=s;if(++k>=max-1)break;}else l=u;}g.fillText(l,x,y);return y+lh;};
 const pane=(s,c)=>{const g=s.g;g.clearRect(0,0,s.w,s.h);g.fillStyle=c;g.beginPath();const r=28;g.moveTo(r,0);g.arcTo(s.w,0,s.w,s.h,r);g.arcTo(s.w,s.h,0,s.h,r);g.arcTo(0,s.h,0,0,r);g.arcTo(0,0,s.w,0,r);g.fill();g.fillStyle='#f6f8fb';return g;};
 const HELP=[['Right grip','hold and tilt: the stick'],['','and thumbstick: trim'],['Right thumb','the stick, without the grip'],['Left grip','hold, push forward: throttle'],['Left thumb','rudder. Click: recentre'],['Left trigger','brakes'],['A, B','flaps down, flaps up'],['Y','menu and pause']];
 const board=()=>{const g=pane(knee,'rgba(11,27,40,.94)'),L=C.lines();let y=58;g.textBaseline='alphabetic';
  for(const [a,b] of L){g.font='800 40px Nunito,sans-serif';g.textAlign='left';g.fillText(a,28,y);g.textAlign='right';g.fillText(b,492,y);y+=50;}g.textAlign='left';y+=4;
  const map=C.map();if(map){const z=Math.min(464,knee.h-y-20);g.drawImage(map,(520-z)/2,y-26,z,z);}
  else for(const [a,b] of [...HELP,...C.help]){g.font='900 24px Nunito,sans-serif';g.fillStyle='#ffd24a';g.fillText(a,28,y);g.fillStyle='#f6f8fb';let z=25;do g.font=`700 ${--z}px Nunito,sans-serif`;while(z>16&&g.measureText(b).width>296);g.fillText(b,198,y);y+=36;}
  if(o.fps){g.font='700 20px Nunito,sans-serif';g.fillStyle='#a9bccb';g.textAlign='right';g.fillText(o.fps+' frames a second',492,knee.h-16);}
  knee.t.needsUpdate=true;};
 const msg=()=>{const el=$('cap'),onn=el.classList.contains('on'),h=onn?el.innerHTML+o.ended:'';if(h===was)return;was=h;note.m.visible=!!h;if(!h)return;const d=document.createElement('div');d.innerHTML=el.innerHTML;d.querySelectorAll('button').forEach(b=>b.remove());const sm=[...d.querySelectorAll('small')].map(s=>{const t=s.textContent;s.remove();return t;}).join(' ').replace(/Controls still live.*$/,'');
  const g=pane(note,'rgba(9,22,33,.86)');g.textAlign='center';g.fillStyle='#ffd24a';g.font='900 54px Nunito,sans-serif';const big=d.textContent.trim(),y=big?wrap(g,big,512,sm?78:130,960,58,sm?1:2):90;g.fillStyle='#f6f8fb';g.font='700 38px Nunito,sans-serif';wrap(g,S.crashed||o.ended?'A: fly again. Y: menu. '+sm:sm,512,y+4,970,44,3);note.t.needsUpdate=true;};
 o.recentre=()=>{e1.setFromQuaternion(eye.quaternion);off.quaternion.setFromAxisAngle(UP,-e1.y);off.position.copy(eye.position).applyQuaternion(off.quaternion).negate();};
 // controllers into the same place the gamepad values go
 o.pad=(gp,dt)=>{if(!ses)return;gp.on=true;const src=ses.inputSources;for(let i=0;i<src.length&&i<2;i++){const s=src[i],p=s.gamepad,h=st[s.handedness];if(!p||!h)continue;const b=k=>p.buttons[k]?p.buttons[k].value||(p.buttons[k].pressed?1:0):0,hit=k=>{const d=b(k)>.5,e=d&&!h.b[k];h.b[k]=d;return e;},ax=dz(p.axes[2]),ay=dz(p.axes[3]),g=hands[i];
   if(open()){menuPad(s,p,h,i,hit,dt);continue;}
   q1.copy(off.quaternion).multiply(g.quaternion);const held=b(1)>.5;if(!held)h.g=null;
   if(s.handedness==='right'){if(held){if(!h.g)h.g=q1.clone();v1.copy(UP).applyQuaternion(q2.copy(h.g).invert().premultiply(q1));gp.p+=clamp(Math.asin(clamp(v1.z,-1,1))/.44,-1,1);gp.r+=clamp(Math.asin(clamp(v1.x,-1,1))/.44,-1,1);gp.tr+=ay;}else{gp.p+=ay;gp.r+=ax;}
    if(hit(0))C.act.trigger();if(C.act.hold&&b(0)>.5)C.act.hold(gp);if(hit(3))C.act.stick();if(hit(4)){if(S.crashed||o.ended){o.ended=false;(C.again||again)();}else setFlap(S.flap+1);}if(hit(5))setFlap(S.flap-1);o.hr=p;}
   else{v1.copy(g.position).applyQuaternion(off.quaternion);if(held){if(!h.g)h.g={z:v1.z,t:thr};thr=clamp(h.g.t+(h.g.z-v1.z)/.16,0,1);}else if(ay)thr=clamp(thr-ay*dt*.6,0,1);
    gp.y+=ax;if(b(0)>.1){gp.bl=Math.max(gp.bl,b(0));gp.br=Math.max(gp.br,b(0));}C.act.x(b(4)>.5,hit(4),gp);if(hit(3))o.recentre();if(hit(5)){sel=hov='';openMenu();}o.hl=p;}}};
 o.buzz=p=>{const t=Array.isArray(p)?p[0]:p;if(t)for(const h of[o.hr,o.hl]){const a=h&&h.hapticActuators&&h.hapticActuators[0];if(a&&a.pulse)a.pulse(.7,Math.min(200,t+30));}};
 o.finish=(a,b)=>{o.ended=true;say(`<em>${a}</em><small>${b}</small>`,1e9);};
 o.pointK=()=>{const b=ses.renderState.baseLayer,c=R.xr.getCamera(eye).cameras[0];return(b?b.framebufferHeight:1584)*(c?c.projectionMatrix.elements[5]:1)/2;}; // pixels per unit at one metre, for smoke
 o.draw=dt=>{if(!ses)return;const wk=S.crashed&&S.wk&&S.wk.out;
  if(wk){if(!out){out=true;v1.set(0,0,-1).applyQuaternion(S.q);const a=Math.atan2(-v1.x,-v1.z);rig.quaternion.setFromAxisAngle(UP,a);rig.position.set(S.pos.x+Math.sin(a)*16,Math.max(S.pos.y,relief(S.pos.x,S.pos.z))+5,S.pos.z+Math.cos(a)*16);rig.position.y=Math.max(rig.position.y,relief(rig.position.x,rig.position.z)+2);}} // a crash is watched from a still point outside
  else{out=false;rig.position.copy(cam.position);rig.quaternion.copy(S.q);}
  n++;if(rc&&--rc===0)o.recentre();
  eye.near=cam.near;eye.far=cam.far;msg();{const k=open();menu.m.visible=k;if(k){note.m.visible=false;was='';menuDraw(rows());}else dot.visible=false;if(!k)for(const q of pts)q.userData.l.visible=false;}if((bT-=dt)<=0){bT=.2;board();}
  // if the headset can't hold its frame rate, shadows go first, then sharpness the next time it starts
  tick+=dt;if(n>150){slow+=dt>1/55?1:-.5;slow=Math.max(0,slow);if(slow>90){if(C.sun.castShadow)C.sun.castShadow=false;else if(own)sc=.7;slow=0;}}if(tick>1){o.fps=Math.round((n-(o.n0||0))/tick);o.n0=n;tick=0;}
  R.render(scene,eye);};
 const stop=()=>{ses=null;o.on=false;rig.visible=false;R.setAnimationLoop(null);R.xr.enabled=false;$('b-vr').textContent='Fly in VR';last=performance.now();resize();raf=requestAnimationFrame(frame);};
 o.enter=async()=>{if(ses||o.busy)return;o.busy=true;let s=null;try{s=await navigator.xr.requestSession('immersive-vr');cancelAnimationFrame(raf);o.on=true; // from here the headset asks for the frames, not the page
   R.xr.enabled=true;R.xr.setReferenceSpaceType('local');R.xr.setFramebufferScaleFactor(sc);
   s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible'){if(!paused){paused=true;o.held=true;}}else if(o.held){o.held=false;paused=false;}});
   await R.xr.setSession(s);const bl=s.renderState.baseLayer;if(own){if(bl&&'fixedFoveation'in bl)bl.fixedFoveation=.7;if(s.updateTargetFrameRate&&s.supportedFrameRates&&[...s.supportedFrameRates].includes(72))s.updateTargetFrameRate(72).catch(()=>{});}
   R.xr.getReferenceSpace().addEventListener('reset',()=>{rc=3;});
   ses=s;o.ended=o.held=false;o.cam=camMode;camMode=1;look.yaw=look.pitch=0;n=slow=tick=0;rc=4;o.n0=0;was='';out=false;rig.visible=true;closeDeb();if(!$('menu').hidden){if(canRes)closeMenu();else C.menu.find(r=>r.go).go();}paused=false;snap=true;$('b-vr').textContent='Leave VR';last=performance.now();R.xr.setAnimationLoop(frame);}
  catch(e){if(s){stop();s.end().catch(()=>{});}say('<em>Could not start the headset.</em><small>Check it is connected and awake, then try again.</small>',5);}o.busy=false;};
 R.xr.addEventListener('sessionend',()=>{if(!ses)return;const e=o.ended;o.ended=false;stop();camMode=o.cam||0;C.sun.castShadow=true;snap=true;if(e&&!S.crashed)openDeb();if(!DB)openMenu();});
 let found=false;const look4=async()=>{try{found=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr');}catch(e){found=false;}$('b-vr').hidden=$('h-vr').hidden=!found&&isTouch;return found;};
 // no headset: say what is missing and open the steps
 const why=()=>{const e=$('vr-st');e.hidden=false;e.textContent=!window.isSecureContext||location.protocol==='file:'?'VR only works from the website, not from a downloaded file.':!navigator.xr?'This browser cannot do VR. Use Edge or Chrome on the PC.':'The browser cannot find a headset. Connect it first, check the steps below, then close every browser window and open this page again.';tab('help');$('h-vr').open=true;$('h-vr').scrollIntoView({block:'start'});};
 o.setup=c=>{C=c;$('b-vr').onclick=async()=>{if(ses){ses.end();return;}if(found||await look4()){$('vr-st').hidden=true;o.enter();}else why();};look4();if(navigator.xr&&navigator.xr.addEventListener)navigator.xr.addEventListener('devicechange',look4);};
 o.leave=()=>ses&&ses.end();o.ready=()=>!!ses&&n>6&&!rc;o.eye=eye;o.off=off;o.rig=rig;o.rows=rows;o.sel=()=>sel;o.pane=menu.m;return o;})();
