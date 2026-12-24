const THREE=require('three');const mk=require('./phys2.js');
const D=Math.PI/180,dt=1/240,MPH=0.44704,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ang=h=>((h+180)%360+360)%360-180;
function make(engine,wing,gross=true,extra={}){
 const sim=mk(THREE);const C=sim.CFG;C.engine=engine;C.wing=wing;C.fuel=68;C.pilot=85;C.bumps=0;C.brk=0;
 sim.build();const E=sim.S.ENG[engine];
 if(gross){const empty=sim.AC.mass-85-68*0.72;C.pax=Math.max(0,sim.AC.test-empty-85-49);}
 Object.assign(C,extra);sim.build();return sim;}
const roll=S=>{const r=new THREE.Vector3(1,0,0).applyQuaternion(S.q);return Math.asin(cl(r.y,-1,1));};
function att(S){ // wings level + heading hold 360
 const e=ang(S.tel.hdg??0);S.ctl.r=cl(roll(S)*2.5+S.w.z*0.8+ (S.onGround?0:e*0.02),-1,1);
 S.ctl.y=cl(-e*0.12+S.w.y*1.2 - (S.onGround?0:S.tel.beta*-3),-1,1);}
function air(sim,V,alt=300,flap=0){const S=sim.S;sim.place('final');S.flap=flap;S.flapPos=sim.S.FLAPS[flap]*D;
 S.pos.set(0,alt,0);S.vel.set(0,0,-V);S.q.setFromAxisAngle(new THREE.Vector3(1,0,0),-2*D);S.rpm=sim.AC.E.rpm*0.8;S.thr=S.thrEff=0.6;S.ctl.trim=0;return S;}
let I={p:0};
function pitchTo(S,th){const e=th-S.tel.pitch;I.p=cl(I.p+e*0.0004,-1,1);S.ctl.p=cl(I.p+e*0.06-S.w.x*0.8,-1,1);}
function spdHoldElev(S,Vt){if(S.tel.ias===undefined)return;const e=S.tel.ias-Vt;I.th=cl((I.th||0)+e*0.0015,-15,25);pitchTo(S,cl(I.th+e*1.2,-20,30));}
function altHold(S,h){if(S.tel.ias===undefined)return;const e=h-S.pos.y;I.th=cl((I.th||0)+e*0.0003,-10,20);pitchTo(S,cl(I.th+e*0.25-S.vel.y*1.5,-15,20));}
function run(sim,secs,f){const S=sim.S;for(let i=0;i<secs/dt;i++){S.tel.hdg!==undefined&&att(S);f&&f(S,i*dt);sim.step(dt);if(S.crashed)return S.crashed;}return null;}
function stall(sim,flap){const S=air(sim,32,300,flap);I.p=0;I.th=undefined;S.thr=0.3;let v=null,lv=S.vel.length(),ti=0;
 run(sim,90,(S,t)=>{if(v)return;altHold(S,300);const sp=S.vel.length(),ac=(sp-lv)/dt;lv=sp;ti=cl(ti+(-0.35-ac)*0.0005,-0.5,0.5);S.thr=cl(0.3+ti,0,1);
  if(t>10&&(S.tel.stall.some(x=>x[1]==='i')||S.pos.y<275))v=S.tel.ias;});return v/MPH;}
function climb(sim){let best=[0,0];for(let mph=45;mph<=75;mph+=5){const S=air(sim,mph*MPH);I.p=0;I.th=undefined;S.thr=1;let acc=0,n=0;
 run(sim,40,(S,t)=>{spdHoldElev(S,mph*MPH);if(t>20){acc+=S.vel.y;n++;}});const r=acc/n*196.85;if(r>best[0])best=[r,mph];}return best;}
function level(sim,thr){const S=air(sim,40);I.p=0;I.th=undefined;S.thr=thr;let v=0,n=0,rpm=0;run(sim,90,(S,t)=>{altHold(S,300);if(t>70){v+=S.tel.ias;rpm+=S.rpm;n++;}});return[v/n/MPH,rpm/n];}
function glide(sim,mph){const S=air(sim,mph*MPH);I.p=0;I.th=undefined;S.thr=0;let x0,y0,t0;run(sim,40,(S,t)=>{spdHoldElev(S,mph*MPH);if(t>15&&x0===undefined){x0=S.pos.z;y0=S.pos.y;}});return (x0-S.pos.z)/(y0-S.pos.y);}
function rollRate(sim,mph){const S=air(sim,mph*MPH);I.p=0;I.th=undefined;S.thr=0.7;let mx=0;const sim2=sim;
 for(let i=0;i<4/dt;i++){if(i*dt<1)att(S);else{S.ctl.r=1;S.ctl.y=0.3;}sim.step(dt);if(i*dt>1)mx=Math.max(mx,Math.abs(S.w.z));}return mx/D;}
function takeoff(sim,flap,vr){const S=sim.S;sim.place('takeoff',{flap});S.ctl.trim=0;I.p=0;I.th=undefined;const z0=S.pos.z;let lift=null,t0=null;
 const r=run(sim,40,(S,t)=>{S.thr=1;const ias=S.tel.ias??0;
  if(S.onGround){S.ctl.p= ias<9?0: ias<vr? cl((-2-S.tel.pitch)*0.12-S.w.x*0.5,-1,1) : cl((6-S.tel.pitch)*0.12-S.w.x*0.5,-1,1);}
  else if(t>0.2){if(lift===null)lift=z0-S.pos.z;S.ctl.p=cl((6-S.tel.pitch)*0.1-S.w.x*0.5,-1,1);}
  if(S.tel.agl>15&&t0===null)t0=1;});
 return [lift,r];}
function landRoll(sim,v){const S=sim.S;sim.place('takeoff',{flap:3});S.vel.set(0,0,-v);S.thr=0;S.thrEff=0;let z0=S.pos.z,stop=null;
 const r=run(sim,40,(S,t)=>{S.ctl.p=1;if(t>0.5){S.ctl.brL=S.ctl.brR=0.55;}if(stop===null&&S.tel.gs<0.3&&t>1)stop=z0-S.pos.z;});return [stop,r,S.tel.pitch];}
const book={'503':{to:235,roc:500,cr:80,sc:38,sf:33},'582':{to:160,roc:900,cr:95,sc:39,sf:34},'912':{to:190,roc:1000,cr:100,sc:41,sf:36},'912S':{to:180,roc:1400,cr:108,sc:41,sf:36}};
module.exports={make,air,run,spdHoldElev,altHold,I,att,level,climb,stall,takeoff,glide,rollRate,landRoll};
if(require.main!==module)return;
const which=process.argv[2]?process.argv[2].split(','):['503','582','912','912S'];
const wing=process.argv[3]||'std';
for(const e of which){const sim=make(e,wing);const b=book[e];
 const sc=stall(sim,0),sfl=stall(sim,3);const [roc,vy]=climb(sim);
 const [crz,rpmc]=level(sim,0.85),[vmax,rpmx]=level(sim,1);
 const [to,tr]=takeoff(sim,1,sc*MPH*1.0);
 const gl=glide(sim,55);const rr=rollRate(sim,75);const [lr,lrr,lp]=landRoll(sim,sfl*MPH*1.1);
 console.log(`${e} ${wing} mass ${sim.AC.mass.toFixed(0)}kg cg ${sim.AC.cgIn.toFixed(1)}in ${(sim.AC.cgPct*100).toFixed(0)}% thrIdle ${sim.AC.thrIdle.toFixed(2)}`);
 console.log(` stall clean ${sc.toFixed(0)} mph (book ${b.sc}) flaps ${sfl.toFixed(0)} (book ${b.sf})`);
 console.log(` climb ${roc.toFixed(0)} fpm @${vy} mph (book ${b.roc})`);
 console.log(` cruise thr85 ${crz.toFixed(0)} mph ${rpmc.toFixed(0)}rpm (book ${b.cr}) | WOT level ${vmax.toFixed(0)} mph ${rpmx.toFixed(0)} rpm`);
 console.log(` takeoff roll flap11 ${(to*3.28).toFixed(0)} ft ${tr||''} (book ${b.to}) | glide@55 ${gl.toFixed(1)}:1 | roll rate ${rr.toFixed(0)}°/s (book 70) | landing roll ${(lr*3.28).toFixed(0)} ft (book 250) ${lrr||''}`);
}
