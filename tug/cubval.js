const V=require('./val.js'),THREE=require('three');const mk=require('./phys2.js');
const MPH=.44704,dt=1/240;
module.exports.make=(o={})=>{const s=mk(THREE);Object.assign(s.CFG,{plane:'cub',fuel:98,pilot:85,pax:85,bag:0,bumps:0,brk:0,...o});s.build();if(o.pax===undefined){s.CFG.pax=0;s.CFG.pax=Math.max(0,794-s.AC.mass-85);s.build();s.CFG.pax=Math.max(0,s.CFG.pax+794-s.AC.mass);s.build();}return s;};
if(require.main!==module)return;
const s=module.exports.make();const A=s.AC;console.log('mass',A.mass.toFixed(0),'pax',s.CFG.pax.toFixed(0),'cg',A.cgIn.toFixed(1),s.S.LIM,'I',A.I.toArray().map(x=>x.toFixed(0)).join(),'CP0',A.CP0.toFixed(3),'pitch3',(A.pitch3*57.3).toFixed(1));
{s.place('takeoff');s.S.ctl.p=1;s.S.ctl.brL=s.S.ctl.brR=1;const S=s.S;for(let i=0;i<240*6;i++){S.thr=1;S.vel.z=0;S.pos.z=-15;S.pos.x=0;S.w.set(0,0,0);s.step(dt);}console.log('static rpm',S.rpm.toFixed(0),'(2350-2450) thrust lb',(S.tel.T/4.448).toFixed(0));}
s.S.ctl.brL=s.S.ctl.brR=0;
const sc=V.stall(s,0),sh=V.stall(s,1),sf=V.stall(s,2);console.log('stall',sc.toFixed(1),'(47) half',sh.toFixed(1),'full',sf.toFixed(1),'(43)');
let best=[0,0];for(const m of [60,65,70,75,80,85]){const S=V.air(s,m*MPH);V.I.p=0;V.I.th=undefined;S.thr=1;let a=0,n=0;V.run(s,40,(S,t)=>{V.spdHoldElev(S,m*MPH);if(t>20){a+=S.vel.y;n++;}});const r=a/n*196.85;if(r>best[0])best=[r,m];}console.log('climb',best[0].toFixed(0),'@',best[1],'(960@75)');
for(const t of [1,.75,.6]){const [v,r]=V.level(s,t);console.log('thr',t,'level',v.toFixed(0),'mph rpm',r.toFixed(0),t===1?'(130)':'(115 @2430)');}
console.log('glide 70',V.glide(s,70).toFixed(1),'roll',V.rollRate(s,80).toFixed(0));
const tko=(f0,pop,vr,label,sim=s)=>{const S=sim.S;sim.place('takeoff',{flap:f0});S.ctl.trim=0;let lift=null,fifty=null;const z0=S.pos.z;const r=V.run(sim,25,(S,t)=>{S.thr=1;const m=S.tel.ias*2.237||0;if(pop&&m>pop)S.flap=2;const tgt=m<vr?3:lift?8:10;S.ctl.p=m<12?0:Math.max(-1,Math.min(1,(tgt-S.tel.pitch)*0.07-S.w.x*0.9));const N=S.ground.L+S.ground.R+S.ground.T;if(lift===null&&m>25&&N===0&&S.tel.agl>0.08)lift=z0-S.pos.z;if(fifty===null&&S.tel.agl>15.2)fifty=z0-S.pos.z;});console.log(label,((lift||0)*3.28).toFixed(0),'ft, over 50 ft',((fifty||0)*3.28).toFixed(0),r||'');};
tko(0,0,47,'flaps up');tko(1,0,43,'half');tko(0,33,34,'pop full at 33 (200 / 500)');
{const l=module.exports.make({pax:0,fuel:50});tko(0,30,30,'solo, pop full',l);console.log('solo mass',l.AC.mass.toFixed(0),'cg',l.AC.cgIn.toFixed(1),l.S.LIM);}
{const S=s.S;s.place('takeoff',{flap:2});S.vel.set(0,0,-sf*MPH*1.1);S.thr=S.thrEff=0;const z=S.pos.z;let st=null;const r=V.run(s,40,(S,t)=>{S.ctl.p=1;if(t>.5)S.ctl.brL=S.ctl.brR=.55;if(st===null&&S.tel.gs<.3&&t>1)st=z-S.pos.z;});console.log('land roll',((st||0)*3.28).toFixed(0),'(350)',r||'');}
