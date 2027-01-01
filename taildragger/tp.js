const T=require('three'),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),X=new T.Vector3(1,0,0);
const LOAD={s6:{pax:0,fuel:40},cub:{},cat:{},paw:{bag:0}};
function run(file,p,fl){const mk=require(file),mkS=()=>{const s=mk(T);Object.assign(s.CFG,{plane:p,field:'home',local:0,strip:'grass',bumps:0,atrim:0},LOAD[p]);s.S.wind={spd:0,dir:0,gust:0};s.place('final',{trim:0});return s;};
 const q=mkS(),Q=q.S,A=q.AC,p3=A.pitch3*57.3,V0=Q.vel.length();if(fl>=Q.FLAPS.length)return null;
 const set=(s,V,al,e)=>{const S=s.S;S.flap=fl;S.flapPos=S.FLAPS[fl]*Math.PI/180;S.thr=S.thrEff=0;S.pos.set(0,A.h0+.35,-60);S.q.setFromAxisAngle(X,al);S.vel.set(0,0,-V);S.w.set(0,0,0);S.rpm=A.E.idle*1.3;S.ctl.p=e;S.ctl.r=S.ctl.y=0;S.crashed=null;};
 const tab=[];for(let V=V0*1.05;V>V0*.55;V-=.4){let al,e=.2;for(let n=0;n<12;n++){let lo=-.25,hi=.30;for(let i=0;i<16;i++){al=(lo+hi)/2;set(q,V,al,e);q.S.t=.3;q.step(1/240);q.S.vel.y<0?lo=al:hi=al;}lo=-1;hi=1.4;for(let i=0;i<16;i++){e=(lo+hi)/2;set(q,V,al,e);q.S.t=.3;q.step(1/240);q.S.w.x<0?lo=e:hi=e;}}tab.push([V,al*57.3,e]);}
 const at=V=>{let i=0;while(i<tab.length-2&&tab[i+1][0]>V)i++;const a=tab[i],b=tab[i+1],k=cl((a[0]-V)/(a[0]-b[0]),0,1);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
 const s=mkS(),S=s.S,V1=V0*1.02,[a1,e1]=at(V1);set(s,V1,a1/57.3,e1);let mx=0,go=0,t=0;
 for(let i=0;i<240*30&&!S.crashed;i++){t=i/240;const h=S.tel.agl??.35,V=S.vel.length(),[th,e]=at(V),rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1)),pit=S.tel.pitch??a1;if(pit>p3-.8)go=1;
  const vd=go?-.35:cl((.32-h)*1.2,-.5,.5),tc=Math.min(p3+.3,th+cl((vd-S.vel.y)*5,-4,4));S.ctl.p=cl(e+(tc-pit)*.05-S.w.x*.5,-1,1);S.ctl.r=cl(rl*3+S.w.z*.8,-1,1);S.ctl.y=cl(-((S.tel.hdg+180)%360-180||0)*.06+S.w.y*1.2,-1,1);S.thr=0;mx=Math.max(mx,S.ctl.p);const pk=pit,ik=V;
  s.step(1/240);if(S.onGround&&i>2){const G=S.ground,f=G.T>0?(G.L+G.R>0?'3-point':'tail first'):'mains first';let tt=G.T>0?0:null;for(let k=1;k<72&&tt===null;k++){S.ctl.p=1;s.step(1/240);if(S.ground.T>0)tt=k/240;}return`${f}${tt?' (tail '+tt.toFixed(2)+' s later)':tt===null?' (tail stays up)':''}, nose ${pk.toFixed(1)} of ${p3.toFixed(1)}, ${(S.touchV*196.85)|0} fpm, ${(ik*1.944).toFixed(0)} kt, most stick ${mx.toFixed(2)}, floated ${t.toFixed(1)} s`;}}
 return S.crashed||'still flying';}
for(const f of process.argv.slice(2)){console.log(f);for(const p of['s6','cub','cat','paw'])for(const fl of[0,1,2]){const r=run(f,p,fl);if(r)console.log(' ',p,'flap step',fl,r);}}
