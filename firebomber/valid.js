// ---------- automated test flights (same physics, separate instance) ----------
const BOOK={'503':{to:235,roc:500,cr:80,sc:38,sf:33},'582':{to:160,roc:900,cr:95,sc:39,sf:34},'912':{to:190,roc:1000,cr:100,sc:41,sf:36},'912S':{to:180,roc:1400,cr:108,sc:41,sf:36}};
const BOOKS={'912':{to:220,roc:950,cr:105,sc:41,sf:36},'912S':{to:210,roc:1250,cr:110,sc:41,sf:36}};
function testFlights(onProg){
 const MPH=0.44704,dt=1/240,cl=clamp,V3=THREE.Vector3;
 const t=createSim(THREE),T=t.S;Object.assign(t.TUNE,TUNE);const cub=CFG.plane==='cub',cat=CFG.plane==='cat',paw=CFG.plane==='paw',fF=cub||cat||paw?2:3;Object.assign(t.CFG,{plane:CFG.plane,engine:CFG.engine,wing:CFG.wing,pilot:85,fuel:cub?98:paw?136:cat?60:68,bag:0,pax:0,bumps:0,strip:'sealed',psi:100,atrim:0,field:'home',std:1,ctyre:'std',cgear:'std',ceng:'std',styre:'std',btyre:'std',vg:0,tws:'std',fail:0,wet:0,slope:0,local:0,brk:0});
 t.build();if(paw)t.CFG.bag=Math.max(0,t.AC.gross-t.AC.mass);else t.CFG.pax=Math.max(0,t.AC.test-(t.AC.mass-t.CFG.pax));t.build();
 const I={p:0,th:undefined},ang=h=>((h+180)%360+360)%360-180;
 const roll=()=>Math.asin(cl(new V3(1,0,0).applyQuaternion(T.q).y,-1,1));
 const att=()=>{const e=ang(T.tel.hdg??0);T.ctl.r=cl(roll()*2.5+T.w.z*0.8+(T.onGround?0:e*0.02),-1,1);T.ctl.y=cl(-e*0.12+T.w.y*1.2-(T.onGround?0:-T.tel.beta*3),-1,1);};
 const pitchTo=th=>{const e=th-T.tel.pitch;I.p=cl(I.p+e*0.0004,-1,1);T.ctl.p=cl(I.p+e*0.06-T.w.x*0.8,-1,1);};
 const spd=Vt=>{if(T.tel.ias===undefined)return;const e=T.tel.ias-Vt;I.th=cl((I.th||0)+e*0.0015,-15,25);pitchTo(cl(I.th+e*1.2,-20,30));};
 const alt=h=>{if(T.tel.ias===undefined)return;const e=h-T.pos.y;I.th=cl((I.th||0)+e*0.0003,-10,20);pitchTo(cl(I.th+e*0.25-T.vel.y*1.5,-15,20));};
 const run=(secs,f)=>{for(let i=0;i<secs/dt;i++){if(T.tel.hdg!==undefined)att();f&&f(i*dt);t.step(dt);if(T.crashed)return T.crashed;}};
 const air=(V,flap=0)=>{t.place('final');T.flap=flap;T.flapPos=T.FLAPS[flap]*D;T.pos.set(0,300,0);T.vel.set(0,0,-V);T.q.setFromAxisAngle(new V3(1,0,0),-2*D);T.rpm=t.AC.E.rpm*0.8;T.thr=T.thrEff=0.6;T.ctl.trim=0;I.p=0;I.th=undefined;};
 const stall=flap=>{air(paw?38:32,flap);T.thr=0.3;let v=null,lv=T.vel.length(),ti=0;run(90,tt=>{if(v)return;alt(300);const sp=T.vel.length(),ac=(sp-lv)/dt;lv=sp;ti=cl(ti+(-0.35-ac)*0.0005,-0.5,0.5);T.thr=cl(0.3+ti,0,1);if(tt>10&&(T.tel.stall.some(x=>x[1]==='i')||T.pos.y<275))v=T.tel.ias;});return v/MPH;};
 const climb=()=>{let best=[0,0];for(let mph=paw?75:cub?65:50;mph<=(paw?90:cub?80:75);mph+=5){air(mph*MPH);T.thr=1;let a=0,n=0;run(35,tt=>{spd(mph*MPH);if(tt>18){a+=T.vel.y;n++;}});const r=a/n*196.85;if(r>best[0])best=[r,mph];}return best;};
 const level=th=>{air(paw?50:40);T.thr=th;let v=0,n=0;run(80,tt=>{alt(300);if(tt>60){v+=T.tel.ias;n++;}});return v/n/MPH;};
 const takeoffC=()=>{t.place('takeoff',{flap:0});T.ctl.trim=0;const z0=T.pos.z;let lift=null;run(20,tt=>{T.thr=1;const m=(T.tel.ias||0)*2.237;if(m>33)T.flap=2;T.ctl.p=m<12?0:cl(((m<34?3:lift?8:10)-T.tel.pitch)*0.07-T.w.x*0.9,-1,1);if(lift===null&&m>25&&T.ground.L+T.ground.R+T.ground.T===0&&T.tel.agl>0.08)lift=z0-T.pos.z;});return lift||0;};
 const takeoffP=()=>{t.place('takeoff',{flap:0});T.ctl.trim=.6;let I2=0,lift=null;const z0=T.pos.z;run(24,tt=>{T.thr=1;const m=(T.tel.ias||0)*2.237,g=m<60?3:lift?10:12;I2=m<30?0:cl(I2+(g-T.tel.pitch)*.06*dt,-.3,.8);T.ctl.p=m<12?0:cl((g-T.tel.pitch)*.09-T.w.x*.9+I2,-1,1);if(lift===null&&m>25&&T.ground.L+T.ground.R+T.ground.T===0&&T.tel.agl>0.08)lift=z0-T.pos.z;});return lift||0;};
 const takeoff=vr=>{t.place('takeoff',{flap:1});T.ctl.trim=0;I.p=0;const z0=T.pos.z;let lift=null;
  run(40,tt=>{T.thr=1;const ias=T.tel.ias??0;if(T.onGround)T.ctl.p=ias<9?0:ias<vr?cl((-2-T.tel.pitch)*0.12-T.w.x*0.5,-1,1):cl((6-T.tel.pitch)*0.12-T.w.x*0.5,-1,1);
   else if(tt>0.2){if(lift===null)lift=z0-T.pos.z;T.ctl.p=cl((6-T.tel.pitch)*0.1-T.w.x*0.5,-1,1);}});return lift;};
 const glide=()=>{const vg=(paw?83:cub?70:cat?60:55)*MPH;air(vg);T.thr=0;let x0,y0;run(40,tt=>{spd(vg);if(tt>15&&x0===undefined){x0=T.pos.z;y0=T.pos.y;}});return(x0-T.pos.z)/(y0-T.pos.y);};
 const R={};const jobs=[['sc',()=>stall(0)],['sf',()=>stall(fF)],['roc',()=>climb()],['cr',()=>level(cub?0.75:cat||paw?1:0.85)],['to',()=>paw?takeoffP():cub?takeoffC():takeoff(R.sc*MPH)],['gl',()=>glide()]];
 let i=0;const next=()=>{if(i>=jobs.length){onProg(1,R,t.AC);return;}const [k,f]=jobs[i++];R[k]=f();onProg(i/jobs.length,R,t.AC);setTimeout(next,0);};setTimeout(next,30);
}
$('v-run').onclick=()=>{const out=$('v-out');$('v-run').disabled=true;const cub=CFG.plane==='cub',cat=CFG.plane==='cat',paw=CFG.plane==='paw',b=paw?{to:785,roc:700,cr:124,sc:62,sf:61}:cub?{to:200,roc:960,cr:115,sc:47,sf:43}:cat?{to:328,roc:1000,cr:105,sc:48,sf:40}:(CFG.wing==='sport'?BOOKS[CFG.engine]:BOOK[CFG.engine])||{};
 testFlights((p,R,A)=>{if(p<1){out.textContent=`Flying test ${Math.round(p*6)} of 6…`;return;}$('v-run').disabled=false;
  const row=(l,sim,book,u,tol=0.12)=>{const ok=book==null||Math.abs(sim-book)/book<=tol;return `<tr><td>${l}</td><td class="${ok?'ok':'off'}">${Math.round(sim)} ${u}</td><td>${book==null?'–':book+' '+u}</td></tr>`;};
  const w116=CFG.wing==='w116',sp=CFG.wing==='sport';
  out.innerHTML=(paw?`<p class="note">Pawnee, ${Math.round(A.mass)} kg with ${Math.round(A.gross-A.mass+A.items[5].m)} kg in the hopper, CG ${A.cgIn.toFixed(1)} in. Book figures are the handbook's for the clean aircraft at gross.</p>`:cub?`<p class="note">Super Cub, ${Math.round(A.mass)} kg, CG ${A.cgIn.toFixed(1)} in. Takeoff is flown the manual's way: flaps up, then full flap at 33 mph.</p>`:cat?`<p class="note">BushCat, ${Math.round(A.mass)} kg, CG ${A.cgIn.toFixed(1)} in. Stall speeds are from its placard, the rest from published figures.</p>`:'')+`<p class="note"${cub||cat||paw?' hidden':''}>${A.E.name}, ${w116?'116':sp?'Sport':'standard'} wing, ${Math.round(A.mass)} kg, CG ${A.cgIn.toFixed(1)} in.${w116?' Book figures are for the standard wing; RANS says the 116 wing stalls 5 to 8 mph faster, cruises 10 to 15 mph faster and needs 60 to 100 ft more takeoff roll.':sp&&!b.to?' RANS figures for the Sport Wing cover the 912s only.':''}</p>
  <table><tr><th>Test</th><th>Sim</th><th>${cub||paw?'Piper':cat?'Book':'RANS'}</th></tr>${row('Stall, clean',R.sc,b.sc,'mph')}${row(paw?'Stall, 57° flap':cub?'Stall, 50° flap':cat?'Stall, 26° flap':'Stall, 43° flap',R.sf,b.sf,'mph')}${row('Best climb (at '+R.roc[1]+' mph)',R.roc[0],b.roc,'fpm')}
  ${row(cub?'Level speed, 75% throttle':cat||paw?'Top speed, level':'Level speed, 85% throttle',R.cr,b.cr,'mph')}${row(paw?'Takeoff roll, flaps up':cub?'Takeoff roll, flap pulled':cat?'Takeoff roll, 17° flap':'Takeoff roll, 11° flap',R.to*3.281,b.to,'ft',0.25)}${row('Glide ratio, idle',R.gl,cub||paw?null:cat?10:9,':1',0.15)}</table>`;});};

