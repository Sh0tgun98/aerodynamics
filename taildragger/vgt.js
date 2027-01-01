const V=require('./val.js'),T=require('three'),mk=require('./phys2.js');const MPH=.44704;
const L={s6:{pilot:85,pax:0,fuel:40},cub:{pilot:85,pax:0,fuel:70},cat:{pilot:85,pax:0,fuel:40},paw:{pilot:85,pax:0,fuel:70,bag:0}};
module.exports=(p,o)=>{const s=mk(T);Object.assign(s.CFG,{plane:p,bumps:0,brk:0,...L[p],...o});s.build();return s;};
if(require.main===module){const [p,...sets]=process.argv.slice(2);for(const j of sets){const o=JSON.parse(j),s=module.exports(p,o),fm=s.S.FLAPS.length-1,r=[p,j,'m'+s.AC.mass.toFixed(0),'cg '+s.AC.cgIn.toFixed(1)+' ['+s.S.LIM.fwd.toFixed(1)+'-'+s.S.LIM.aft+']','3pt '+(s.AC.pitch3*57.3).toFixed(1)];
 try{r.push('stall '+V.stall(s,0).toFixed(1)+'/'+V.stall(s,fm).toFixed(1));r.push('Vmax '+V.level(s,1)[0].toFixed(1));
 let best=[0,0];for(const m of(p==='paw'?[70,75,80,85,90]:p==='cub'?[60,65,70,75,80]:[50,55,60,65,70])){const S=V.air(s,m*MPH);V.I.p=0;V.I.th=undefined;S.thr=1;let a=0,n=0;V.run(s,40,(S,t)=>{V.spdHoldElev(S,m*MPH);if(t>20){a+=S.vel.y;n++;}});const q=a/n*196.85;if(q>best[0])best=[q,m];}r.push('climb '+best[0].toFixed(0)+'@'+best[1]);r.push('roll60 '+V.rollRate(s,60).toFixed(0));}catch(e){r.push(e.message);}
 console.log(r.join(' | '));}}
