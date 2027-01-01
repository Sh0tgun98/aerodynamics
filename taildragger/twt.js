const mk=require('./vgt.js'),T=require('three');const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=h=>((h+180)%360+360)%360-180;
for(const p of ['s6','cub','cat','paw'])for(const m of ['std','lock','free','big']){const o={tws:m,...(p==='s6'?{styre:'b26'}:p==='cat'?{btyre:'b26'}:{})};const s=mk(p,o),S=s.S;const r=[p,m];
 s.place('takeoff');let mx=0;for(let i=0;i<240*6;i++){S.thr=0;S.ctl.brL=S.ctl.brR=1;s.step(1/240);if(i>960)mx=Math.max(mx,Math.abs(S.vel.y));}r.push('rest '+S.tel.pitch.toFixed(1)+' jit '+mx.toFixed(3));S.ctl.brL=S.ctl.brR=0;
 // rollout from 30 kt tail down, small swing started, no feet; time until 20 deg
 const roll=(feet,stick)=>{s.place('takeoff');for(let i=0;i<240;i++)s.step(1/240);S.vel.set(0,0,-13);S.w.set(0,0.12,0);for(const G of S.gear)G.vw=13;let t=0,pk=0;for(let i=0;i<240*12;i++){t=i/240;S.thr=0;S.ctl.p=stick;const h=ang(S.tel.hdg||0);S.ctl.y=feet?cl(-h*.06+S.w.y*1.2,-1,1):0;s.step(1/240);pk=Math.max(pk,Math.abs(ang(S.tel.hdg||0)));if(Math.abs(ang(S.tel.hdg||0))>25)return (S.crashed||'loops')+' '+t.toFixed(1)+'s';}return 'held '+pk.toFixed(0)+'°';};
 r.push('no feet '+roll(0,1),'feet '+roll(1,1));
 // taxi turn: 1/4 power, full rudder (and inside brake), stick as given
 const turn=(st,br)=>{s.place('takeoff');let h0=0,tot=0,ph=0;for(let i=0;i<240*10;i++){S.thr=i<480?.35:.2;S.ctl.p=i<240?st:Math.abs(st)>.6?st:st;S.ctl.y=i>480?1:0;S.ctl.brR=i>480?br:0;s.step(1/240);const h=S.tel.hdg||0;tot+=ang(h-ph);ph=h;if(S.crashed)return S.crashed;}return tot.toFixed(0)+'°';};
 r.push('taxi rudder '+turn(.3,0),'stick fwd '+turn(-.5,0),'+brake '+turn(-.5,.5));
 console.log(r.join(' | '));}
