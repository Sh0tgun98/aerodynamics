const v=require('./val.js'),T=require('three'),mk=require('./phys2.js');const D=57.3;
module.exports=function(mod,verbose){let ok=0,n=0,rows=[];
for(const [e,w,x] of [['582','std',{pax:0,fuel:40}],['912','sport',{pax:80,fuel:40}]])for(const dir of [1,-1])for(const rate of [2.5,0.4])for(const td of ['break',0.8,2.5]){
 const sim=v.make(e,w,false,x);mod&&mod(sim);sim.build();const S=sim.S;S.wind={spd:3,dir:300,gust:0.2};sim.place('spin',{trim:-0.06});let psi=0,ts=null,tb=null,p2=0,sk=0,c=0;
 for(let i=0;i<240*26;i++){const t=i/240;S.thr=0;if(t>1)S.ctl.p=Math.min(1,S.ctl.p+rate/240);if(tb===null&&S.tel.stall.length)tb=t;
  const go=td==='break'?tb!==null&&t>tb+0.2:t>1+1/rate+td;if(go)S.ctl.y=dir*Math.min(1,Math.abs(S.ctl.y)+2/240);
  const wy=-new T.Vector3().copy(S.w).applyQuaternion(S.q).y;if(go)psi+=wy/240;if(t>16){p2+=wy/240;sk+=S.vel.y;c++;}
  sim.step(1/240);}
 const r=p2*dir/10*D;const good=r>75&&r<170;ok+=good;n++;rows.push(`${e} ${dir>0?'R':'L'} pull${rate} rud@${td}: late rate ${r.toFixed(0)}°/s sink ${(-sk/c*197).toFixed(0)} ${good?'spin':'NO'}`);}
 if(verbose)console.log(rows.join('\n'));return[ok,n];};
if(require.main===module)console.log(module.exports(null,1));
