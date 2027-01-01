//JOB-START
// ---------- the fire: a 5 m grid, no graphics ----------
// kinds of ground: 0 track or bare, 1 cured grass, 3 gorse, 4 green pasture or lawn. Only 1 and 3 burn.
const FN_=120,FCS=5,HC=18000,FUEL={1:{load:.35,need:.35,block:.25,res:20},3:{load:3,need:1.1,block:1.1,res:90}}; // kg/m2; litres/m2 to put out, and to stop it spreading in; seconds of flame after the edge has moved on
const DAYS={mild:{C:60,M:13,ev:.6,n:'Mild'},dry:{C:65,M:12,ev:1,n:'Dry'},bad:{C:90,M:6,ev:1.6,n:'Tinder dry'}}; // curing %, dead grass moisture %, how fast water dries
// head fire speed in m/s from the 10 m wind in km/h
function headRate(f,U,d){const {C,M}=d;if(f===1){const pc=1.036/(1+103.99*Math.exp(-.0996*(C-20))),pm=M<12?Math.exp(-.108*M):Math.max(0,U<10?.684-.0342*M:.547-.0228*M);return(U<5?.054+.209*U:1.1+.715*Math.pow(U-5,.844))*pm*pc/3.6;}
 const m=M+6;return m>=19?.0:5.67*Math.pow(.67*Math.max(U,3),.912)*1.096*Math.exp(-.0762*m)/60;}
const shape=(f,U)=>Math.min(4,U<1?1:f===1?Math.max(1,1.1*Math.pow(U,.464)):1+8.729*Math.pow(1-Math.exp(-.03*U),2.155)); // length to breadth
const NB=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[2,1],[1,2],[-1,2],[-2,1],[-2,-1],[-1,-2],[1,-2],[2,-1]].map(([x,z])=>{const d=Math.hypot(x,z);return{x,z,d:d*FCS,ux:x/d,uz:z/d,o:z*FN_+x,m:d<1.1?null:d<2?[x,z*FN_]:Math.abs(x)>Math.abs(z)?[Math.sign(x),Math.sign(x)+z*FN_]:[Math.sign(z)*FN_,Math.sign(z)*FN_+x]};});
function createBlaze(kind,h,day,seed=7){const n=FN_*FN_,s=new Uint8Array(n),p=new Float32Array(n),w=new Float32Array(n),I=new Float32Array(n),age=new Float32Array(n),mop=new Float32Array(n),q=new Float32Array(n);let act=[],kn=[],sd=seed*7919+1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 // s: 0 unburnt, 1 burning edge, 2 burnt out, 3 knocked down but still hot
 const B={s,w,I,kind,mop,burnt:0,gorse:0,knock:0,spots:0,act:()=>act,kn:()=>kn,day};
 B.edge=()=>{let n=0;for(const c of act)if(s[c]===1&&(!s[c+1]&&burns(c+1)||!s[c-1]&&burns(c-1)||!s[c+FN_]&&burns(c+FN_)||!s[c-FN_]&&burns(c-FN_)))n++;return n;};
 const burns=c=>kind[c]===1||kind[c]===3;
 const lit=(c,a)=>{if(s[c]!==0||!burns(c))return;s[c]=1;age[c]=0;I[c]=200;B.burnt++;if(kind[c]===3)B.gorse++;a.push(c);};
 B.ignite=(x,z,r)=>{const a=[];for(let j=1;j<FN_-1;j++)for(let i=1;i<FN_-1;i++)if(Math.hypot((i+.5)*FCS-x,(j+.5)*FCS-z)<=r)lit(j*FN_+i,a);act=act.concat(a);};
 B.need=c=>FUEL[kind[c]].need*(.6+Math.min(4,I[c]/2500));
 B.water=(c,L)=>{w[c]+=L;if(s[c]===1&&w[c]>=B.need(c)){s[c]=3;B.knock++;mop[c]=w[c]>2.2*B.need(c)?.7:0;age[c]=0;I[c]=0;kn.push(c);return true;}return false;};
 B.tick=(dt,spd,dir)=>{const U=spd*3.6,tx=-Math.sin(dir),tz=Math.cos(dir),R={};for(const f of [1,3]){const Rh=headRate(f,U,day),lb=shape(f,U),e=Math.sqrt(1-1/lb/lb);R[f]=NB.map(k=>Rh*(1-e)/(1-e*(k.ux*tx+k.uz*tz)));}
  const tch=[],nw=[],keep=[];
  for(const c of act){if(s[c]!==1)continue;let live=0,Im=0;for(let k=0;k<16;k++){if(k===8&&!live)break;const K=NB[k],m=c+K.o;if(k<8&&w[m]>0)w[m]=Math.max(0,w[m]-dt*.0015*I[c]/1000);if(s[m]!==0||!burns(m))continue;
     if(K.m&&K.m.every(o=>!burns(c+o)||w[c+o]>=FUEL[kind[c+o]].block))continue;
     const F=FUEL[kind[m]],wet=1-w[m]/F.block;if(wet<=0)continue;const dg=Math.max(-20,Math.min(20,Math.atan((h[m]-h[c])/K.d)*57.3)),r=R[kind[m]][k]*Math.exp(.0693*dg)*wet;if(r<2e-4)continue;live=1;Im=Math.max(Im,HC*F.load*r);if(q[m]===0)tch.push(m);q[m]=Math.max(q[m],r/K.d);}
   if(live){I[c]+=(Im-I[c])*Math.min(1,dt/4);age[c]=0;}else{I[c]*=Math.max(0,1-dt/25);age[c]+=dt;if(age[c]>FUEL[kind[c]].res){s[c]=2;I[c]=0;continue;}}
   keep.push(c);
   if(kind[c]===3&&I[c]>4000&&rnd()<dt*I[c]*2e-7*(day.M<8?2:1)){const D=15+45*rnd(),a=(rnd()-.5)*.7,X=Math.round((tx*Math.cos(a)-tz*Math.sin(a))*D/FCS),Z=Math.round((tz*Math.cos(a)+tx*Math.sin(a))*D/FCS),i=c%FN_+X,j=Math.floor(c/FN_)+Z,m=j*FN_+i;if(i>1&&j>1&&i<FN_-2&&j<FN_-2&&s[m]===0&&burns(m)&&w[m]<.1){lit(m,nw);B.spots++;}}}
  for(const m of tch){let nb=0;for(let k=0;k<8;k+=2)if(s[m+NB[k].o])nb++;if(nb>2&&w[m]<FUEL[kind[m]].block)q[m]=Math.max(q[m],.04);p[m]+=q[m]*dt;q[m]=0;if(p[m]>=1)lit(m,nw);}
  const ev=.00028*day.ev*dt;for(let c=0;c<n;c++)if(w[c]>0)w[c]=Math.max(0,w[c]-ev);
  const k2=[];for(const c of kn){if(s[c]!==3)continue;age[c]+=dt;if(mop[c]>=1||age[c]>900){s[c]=2;continue;}if(w[c]<.03&&rnd()<dt/300*(1-mop[c])){s[c]=1;age[c]=0;p[c]=1;I[c]=100;nw.push(c);B.rek=(B.rek||0)+1;continue;}k2.push(c);}kn=k2;act=keep.concat(nw);};
 return B;}

// ---------- the job: base, tanker truck, drops, ground crew, wires. job.step(dt) runs once before each sim.step(dt)
function createJob(T,sim){
const S=sim.S,D=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rel=sim.relief,V3=T.Vector3;
const O={load:400,foam:1,day:'dry',fire:'house',crew:1,wires:1,chg:0,laps:0,r0:0,dist:0,turn:1,cover:2,part:1/3}; // litres (= kg) a load; cover and part are the Air Tractor's gate settings
const FB=()=>S.PLANES[sim.CFG.plane].fb,big=()=>!!FB(); // FB: what the turbine aircraft can do with water, kept with their other figures in phys2.js
const N=FN_,CS=FCS,SZ_=N*CS,SITE={topdress:{x0:-740,z0:30},home:{x0:-820,z0:-640}};
const HOUSE=[430,440],GOR=[[345,300,95,38,-30],[190,425,36,30,0],[480,320,34,46,0]]; // on the fire ground: metres east and south of its corner
const FIRES={grass:{r0:9,dist:320},house:{r0:9,dist:310},shift:{r0:10,dist:310,chg:1}}; // the turbine aircraft get called to fires that have had longer to grow: see fb.r
const yq=new T.Quaternion(),yx=new V3(0,1,0);
const G={x0:0,z0:0,N,CS,size:SZ_,kind:new Uint8Array(N*N),h:new Float32Array(N*N),house:{x:0,z:0,heat:0,lost:false}};
const st={ph:'ready',lap:0,t:0,run:false,dump:false,park:true,put:0,on:0,lands:[],ev:[],truck:0,flow:0,acc:0,at:0,done:false,laps:[],lapT:0,drops:[],cur:null,wind0:{spd:0,dir:0},k:0,calm:0,ctrl:false};
const say=(k,v)=>st.ev.push([k,v,S.t]);
let F=null,F0=null,W=[],site='',tk=0,plumes=[],crs=[];
function ground(){const id=sim.CFG.field==='home'?'home':'topdress';if(id===site)return;site=id;const s=SITE[id];G.x0=s.x0;G.z0=s.z0;G.house.x=s.x0+HOUSE[0];G.house.z=s.z0+HOUSE[1];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i+.5)*CS,v=(j+.5)*CS,c=j*N+i;G.h[c]=rel(s.x0+u,s.z0+v);let k=1;const wob=8*Math.sin(u*.031)+6*Math.sin(v*.043+1);
  if(u<30+wob*.6||v<30+wob*.6||u>SZ_-40+wob*.6||v>SZ_-34+wob*.5)k=4;
  for(const [a,b,ra,rb,an] of GOR){const x=u-a,y=v-b,q=an*D,xx=(x*Math.cos(q)+y*Math.sin(q))/ra,yy=(-x*Math.sin(q)+y*Math.cos(q))/rb;if(xx*xx+yy*yy<1+.22*Math.sin(u*.13+v*.09))k=3;}
  const d=Math.max(Math.abs(u-HOUSE[0]),Math.abs(v-HOUSE[1]));if(d<17)k=4;if(Math.abs(v-HOUSE[1]-2-(u>HOUSE[0]?0:1e3))<3)k=0;G.kind[c]=k;}
 W=[[50,542],[155,550],[260,556],[365,552],[470,540]].map(([u,v])=>({x:s.x0+u,z:s.z0+v,y:rel(s.x0+u,s.z0+v)+11}));}
const wireY=(a,b,u)=>a.y+(b.y-a.y)*u-1.4*4*u*(1-u);
const inGrid=(x,z)=>{const i=Math.floor((x-G.x0)/CS),j=Math.floor((z-G.z0)/CS);return i>=0&&j>=0&&i<N&&j<N?j*N+i:-1;},cx=c=>G.x0+(c%N+.5)*CS,cz=c=>G.z0+(Math.floor(c/N)+.5)*CS;
function reset(){ground();Object.assign(st,{relief:false,lap:0,t:0,run:false,dump:false,put:0,on:0,lands:[],truck:0,flow:0,acc:0,at:0,done:false,laps:[],lapT:0,drops:[],cur:null,calm:0,ctrl:false,warned:0,shifted:0,crewHit:0,near:0,shortSaid:0,saidG:0,saidH:0,peak:0});st.ev.length=0;st.wind0={spd:S.wind.spd,dir:S.wind.dir};tk=0;
 const f=FIRES[O.fire],day=DAYS[O.day],a=(S.wind.spd<.3?330:S.wind.dir)*D,ds=O.dist||f.dist,r=O.r0||(big()?FB().r[O.fire]:f.r0),x=cl(HOUSE[0]+Math.sin(a)*ds,70,SZ_-80),z=cl(HOUSE[1]-Math.cos(a)*ds,70,SZ_-80);
 F=createBlaze(G.kind,G.h,day);F0=createBlaze(G.kind,G.h,day);F.ignite(x,z,r);F0.ignite(x,z,r);st.start=F.burnt;G.house.heat=G.house.heat0=0;G.house.lost=G.house.lost0=false;st.ig=[G.x0+x,G.z0+z];
 crs=O.crew?[150,240].map((t,i)=>({x:G.house.x+30+i*8,z:G.house.z-6,t,tgt:-1,w:0,out:0,yaw:0,on:false})):[];for(let i=0;i<20;i++){F.tick(.5,S.wind.spd,S.wind.dir*D);F0.tick(.5,S.wind.spd,S.wind.dir*D);}plume();}
// where to stand: the pad at the top of the hill strip facing down it, or the south end of the flat strip
const home=()=>site==='home';
function spot(){home()?sim.stand(0,-14,0):sim.stand(0,-sim.fld().L+14,Math.PI);}
function begin(first=true){ground();spot();if(first)reset();sim.setLoad(O.load);spot();st.ph='ready';st.park=true;st.yaw=home()?0:Math.PI;S.heat=heat;}
const onPad=()=>{if(home())return Math.abs(S.pos.x)<13&&S.pos.z<6&&S.pos.z>5-sim.fld().L;const P=sim.fld().pad;return !!P&&Math.abs(S.pos.x-P[0])<P[2]&&S.pos.z<-246&&S.pos.z>-327;};
// ---- rising air over the fire. Heat is gathered into 75 m squares, and each lifts a leaning column
function plume(){const b={};for(const c of F.act()){if(F.I[c]<150)continue;const k=Math.floor(c%N/15)+','+Math.floor(c/N/15),o=b[k]||(b[k]={q:0,x:0,z:0});const Q=F.I[c]*CS;o.q+=Q;o.x+=cx(c)*Q;o.z+=cz(c)*Q;}plumes=Object.values(b).map(o=>({q:o.q,x:o.x/o.q,z:o.z/o.q})).sort((a,b)=>b.q-a.q).slice(0,8);plumes.forEach(o=>o.y=rel(o.x,o.z));}
// plumes that overlap share their heat, so speeds combine as cubes, not as a plain sum
function heat(p,v,t){const d=S.wind.dir*D;let c3=0;for(const o of plumes){const z=p.y-o.y;if(z<1||z>500)continue;const b=28+z*.18,w=Math.min(9,Math.cbrt(9.81*.7*o.q*1000*Math.min(z,120)/(1.2*1005*300*Math.PI*b*b))),ln=Math.min(z*1.2,z*S.wind.spd/Math.max(1,w)),dx=p.x-o.x+Math.sin(d)*ln,dz=p.z-o.z-Math.cos(d)*ln,r2=(dx*dx+dz*dz)/(b*b);if(r2>4)continue;c3+=(w*Math.exp(-r2))**3;}if(c3>0)v.y+=Math.cbrt(c3)*(1+.4*Math.sin(p.x*.21+t*2.3)*Math.sin(p.z*.17-t*1.9));}
// ---- water. Three sizes: share, falling speed m/s, spread by the wake m, share lost as mist
const SZ=[[.55,11,1.1,.02],[.3,7,2,.08],[.15,2.6,4.2,.4]],LT=[-1,-.75,-.5,-.25,0,.25,.5,.75,1],LW=[.045,.115,.135,.135,.14,.135,.135,.115,.045],VY=4.4,fw=new V3(),pt=new V3();
function traj(vt,w){const tau=vt/9.81,y0=S.pos.y-.6,H0=Math.max(.5,y0-rel(S.pos.x,S.pos.z)),ds=(H0/vt+tau*.6)/7;let x=S.pos.x,z=S.pos.z,t=0,thr=0,h=H0;for(let it=0;it<18;it++){const t1=t+ds,q=tau*(1-Math.exp(-t1/tau)),x1=S.pos.x+w.x*(t1-q)+S.vel.x*.85*q,z1=S.pos.z+w.z*(t1-q)+S.vel.z*.85*q,h1=y0-vt*(t1-q)-rel(x1,z1);if(h1<=0){const k=h/(h-h1);x+=(x1-x)*k;z+=(z1-z)*k;thr=q;break;}x=x1;z=z1;t=t1;h=h1;thr=q;}return[x,z,thr,H0];}
const COV=[1,2,3,4,0]; // the strip each lays is fb.lane metres wide
// coverage levels, US gallons per 100 sq ft (0.41 L/m2 each). 0 is salvo: doors wide open
// Pawnee: a made-up gate, a full hopper in about two seconds. Turbine aircraft: a computer sets a steady flow from the coverage level and the ground speed
const flowAt=(hop,cv=O.cover)=>{if(!big())return Math.max(25,380*Math.pow(hop/500,.35));const q=FB(),salvo=Math.max(300,q.peak*Math.pow(hop/q.hop,.35));return cv?Math.min(salvo,cv*.41*q.lane*Math.max(25,Math.hypot(S.vel.x,S.vel.z))):salvo;},meanF=()=>big()&&O.cover?1:.72;
function put(x,z,L){const dr=st.cur,c=inGrid(x,z);st.put+=L;if(dr)dr.L+=L;if(c<0)return;const i=(x-G.x0)/CS-.5,j=(z-G.z0)/CS-.5,a=Math.floor(i),b=Math.floor(j),u=i-a,v=j-b;
 for(const [p,q,k] of [[a,b,(1-u)*(1-v)],[a+1,b,u*(1-v)],[a,b+1,(1-u)*v],[a+1,b+1,u*v]]){if(p<1||q<1||p>N-2||q>N-2||k<=0)continue;const m=q*N+p;let hot=F.s[m]===1||F.s[m]===3;if(!hot&&F.s[m]===0&&F.kind[m]!==4&&F.kind[m]!==0)for(let e=0;e<8&&!hot;e++)hot=F.s[m+NB[e].o]===1||F.s[m+NB[e].o]===3;if(hot){st.on+=L*k;if(dr)dr.on+=L*k;}
  if(F.water(m,L*k/(CS*CS)*(O.foam?1.5:1))&&dr)dr.kn++;if(dr)dr.hit.add(m);}
 if(L>0&&crs.some(q=>q.on&&Math.hypot(x-q.x,z-q.z)<7)){st.crewL=(st.crewL||0)+L;if(st.crewL>12&&dr&&!dr.crew){dr.crew=1;st.crewHit++;say('crewhit');}}}
function lay(kg){const sp=Math.hypot(S.vel.x,S.vel.z)||1;fw.set(S.vel.x/sp,0,S.vel.z/sp);const w=sim.windAt(S.pos,S.t);st.k++;for(const [sh,vt,wk,ls] of SZ){const [x,z,thr,h]=traj(vt,w),half=(VY*thr+wk*Math.min(4,.5+h/25))*(big()?FB().wid:1),L=kg*sh*(1-Math.min(.9,ls*(.6+h/60)));
  for(let i=0;i<9;i++){const y=LT[i]*half+(((st.k*7+i*5)%9)/9-.5)*half*.25;put(x-fw.z*y,z+fw.x*y,L*LW[i]);}}}
// where a drop started now would land: first and last point of the wet strip
function aim(part=1){if(S.onGround||!(S.hop>0))return null;const w=sim.windAt(S.pos,S.t),[x,z]=traj(9.5,w),gs=Math.hypot(S.vel.x,S.vel.z)||1,L=gs*(Math.min(S.hop,Math.max(60,O.load*part))/flowAt(S.hop)/meanF());return{x,z,x1:x+S.vel.x/gs*L,z1:z+S.vel.z/gs*L,L};}
function drop(part=1){if(st.dump||!(S.hop>0)||S.onGround&&(S.tel.gs||0)<3)return;st.dump=true;st.to=part<1?Math.max(0,S.hop-O.load*part):0;if(st.to<O.load*.06)st.to=0;st.crewL=0;st.cur={L:0,on:0,kn:0,crew:0,hit:new Set(),agl:S.tel.agl||0,kt:(S.tel.ias||0)*1.944,t:S.t,x:S.pos.x,z:S.pos.z};}
function pour(dt){st.flow=0;if(!st.dump)return;const kg=Math.min(S.hop-st.to,flowAt(S.hop)*dt);S.hop-=kg;sim.AC.mass-=kg;if(Math.abs((st.ld??1e9)-S.hop)>(big()?24:4)||S.hop<=st.to+.01){sim.setLoad(S.hop);st.ld=S.hop;}
 st.flow=kg/dt;st.acc+=kg;st.at+=dt;const end=S.hop<=st.to+.01;if(st.at>.04||end){lay(st.acc);st.acc=0;st.at=0;}
 if(end){st.dump=false;const d=st.cur;st.drops.push(d);say('drop',d);}}
function wires(){if(!O.wires||S.pos.z<W[0].z-40||S.pos.z>W[0].z+50)return;pt.set(1,0,0).applyQuaternion(S.q);
 for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1];const ws=big()?FB().wire:1;for(const k of [-5*ws,-2.5*ws,0,2.5*ws,5*ws]){const x=S.pos.x+pt.x*k,y=S.pos.y+pt.y*k,z=S.pos.z+pt.z*k,u=(x-a.x)/(b.x-a.x);if(u<0||u>1)continue;const wz=a.z+(b.z-a.z)*u,wy=wireY(a,b,u);if(Math.abs(z-wz)<1.4&&Math.abs(y-wy)<(k?.5:1.1)){S.crashed='Hit the wires';return;}
   if(!st.near&&Math.abs(z-wz)<3&&y-wy>0&&y-wy<6){st.near=1;say('nearwire',y-wy);}}}}
// ---- ground crew: one appliance working along the edge, only where flames are low enough to stand beside
function crew(dt){for(const cr of crs)crewOne(cr,dt);}
function crewOne(cr,dt){if(st.t<cr.t)return;if(!cr.on){cr.on=true;say('crew',crs.indexOf(cr)+1);}if((cr.w-=dt)<=0||cr.tgt<0||!(F.s[cr.tgt]===1||F.s[cr.tgt]===3)){cr.w=2;let b=1e9,g=-1;const o=crs.find(q=>q!==cr&&q.on&&q.tgt>=0);for(const l of [F.act(),F.kn()])for(const c of l){if(F.s[c]!==1&&F.s[c]!==3||F.I[c]>700)continue;const d=Math.hypot(cx(c)-cr.x,cz(c)-cr.z)*(F.s[c]===1?1:1.6)+(c===cr.tgt?-6:0)+(o?Math.max(0,45-Math.hypot(cx(c)-o.x,cz(c)-o.z)):0);if(d<b){b=d;g=c;}}cr.tgt=g;}
 cr.busy=false;if(cr.tgt<0)return;const dx=cx(cr.tgt)-cr.x,dz=cz(cr.tgt)-cr.z,d=Math.hypot(dx,dz);if(d>6){const v=Math.min(d-5,3.2*dt);cr.x+=dx/d*v;cr.z+=dz/d*v;cr.yaw=Math.atan2(-dx,-dz);return;}
 cr.busy=true;const c=cr.tgt,k=F.s[c]===1?1/18:1/8;F.mop[c]+=dt*k;if(F.mop[c]>=1){if(F.s[c]===1)F.I[c]=0;F.s[c]=2;cr.out++;cr.tgt=-1;}}
function house(f,k,l,dt){const H=G.house;if(H[l])return;let q=0;for(const c of f.act()){const d=Math.hypot(cx(c)-H.x,cz(c)-H.z);if(d<60)q+=f.I[c]/1000/((d/10)**2);}H[k]=Math.max(0,H[k]+(q-.4)*dt);if(H[k]>60){H[l]=true;if(l==='lost')say('house');}}
function burn(dt){tk+=dt;if(tk<.5)return;const d=tk;tk=0;const sw=S.wind,dir=(sw.dir+9*Math.sin(st.t*.021))*D;F.tick(d,sw.spd,dir);F0.tick(d,sw.spd,dir);house(F,'heat','lost',d);house(F0,'heat0','lost0',d);plume();
 let I=0;for(const c of F.act())I=Math.max(I,F.I[c]);st.maxI=I;st.peak=Math.max(st.peak,I);
 if(F.gorse&&!st.saidG){st.saidG=1;say('gorse');}
 if(st.t>1200&&!st.relief&&F.act().length){st.relief=true;say('relief');}if(!F.act().length){st.calm+=d;if(!st.ctrl&&st.calm>2){st.ctrl=true;st.ctT=st.t;say('ctrl');}}else{if(st.ctrl&&F.act().length>0){st.ctrl=false;say('again');}st.calm=0;}}
function shift(dt){if(!(O.chg||FIRES[O.fire].chg)||!st.run)return;const t=st.t-300;if(t>-60&&!st.warned){st.warned=1;say('warn');}if(t>0&&!st.shifted){st.shifted=1;say('shift');}if(t>0){const k=cl(t/60,0,1);S.wind.dir=(st.wind0.dir-75*k+360)%360;S.wind.spd=st.wind0.spd+2*k;S.wind.gust=Math.max(S.wind.gust,.2*k);}}
const wrap=a=>((a%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;
function step(dt){if(!F)return;if(S.crashed){st.dump=false;st.flow=0;return;}const gs=S.tel.gs||0,thr=S.thr||0;
 if(st.run&&!st.done){st.t+=dt;burn(dt);crew(dt);shift(dt);}
 pour(dt);wires();
 if(!S.onGround&&S.tel.agl>5&&st.ph!=='fly'&&!st.done){st.ph='fly';st.lap++;st.lapT=st.t;st.park=false;st.near=0;say('up',st.lap);}
 if(st.ph==='fly'&&S.onGround&&gs<.5&&thr<.25){if(onPad()){say('pad',S.hop||0);st.laps.push(st.t-st.lapT);if(st.ctrl&&st.calm>15||st.relief||O.laps&&st.lap>=O.laps){st.done=true;st.ph='end';st.park=true;say('done');}else{st.ph='truck';st.pt=0;st.park=true;st.tx=S.pos.x;st.tz=S.pos.z;const q=S.q;st.yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x));}}
  else if(!st.shortSaid){st.shortSaid=1;say('short');}}else if(gs>3)st.shortSaid=0;
 if(st.ph==='truck'){st.pt+=dt;st.truck=cl(st.pt/4,0,1);if(st.pt>4){st.ph='load';st.pt=0;}}
 else if(st.ph==='load'){const want=O.load,n=Math.min(want,(S.hop||0)+(big()?FB().fill:20)*dt);if(Math.abs(n-(st.ld2??-9))>(big()?20:5)||n>=want){sim.setLoad(n);st.ld2=n;}else S.hop=n;if((S.hop||0)>=want){st.ph='back';st.pt=0;st.ld2=-9;say('loaded',S.hop);}}
 else if(st.ph==='back'){st.pt+=dt;st.truck=cl(1-st.pt/4,0,1);if(st.pt>4){st.pt=0;st.to_=home()?(st.tz<-sim.fld().L/2?Math.PI:0):Math.PI;const off=Math.abs(wrap(st.yaw-st.to_));st.ph=O.turn&&off>.35?'turn':'ready';st.y0=st.yaw;say(st.ph==='turn'?'turn':'ready');}}
 else if(st.ph==='turn'){st.pt+=dt;const k=cl(st.pt/4,0,1),s=k*k*(3-2*k);st.yaw=st.y0+wrap(st.to_-st.y0)*s;sim.stand(st.tx,st.tz,st.yaw);if(k>=1){st.ph='ready';say('ready');}}
 if(st.ph==='ready'&&thr>.5){st.run=true;st.park=false;}
 if((st.ctrl&&st.calm>15||st.relief)&&!st.done&&st.lap>0&&/truck|load|back|turn|ready/.test(st.ph)&&S.onGround&&gs<.5){st.done=true;st.ph='end';st.park=true;st.truck=0;say('done');}
 if(st.park&&S.onGround){S.ctl.brL=S.ctl.brR=1;if(st.ph!=='turn'&&gs<.6){S.vel.x*=.9;S.vel.z*=.9;const q=S.q,e=wrap(st.yaw-Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x)));if(Math.abs(e)<.3)q.premultiply(yq.setFromAxisAngle(yx,e*.05));}}}
function figures(){const ha=CS*CS/1e4;return{ha:F.burnt*ha,alone:F0.burnt*ha,start:st.start*ha,edge:F.edge()*CS,hot:F.kn().length*CS,gorse:F.gorse*ha,gorse0:F0.gorse*ha,house:!G.house.lost,house0:!G.house.lost0,knock:F.knock*CS,on:st.put>5?st.on/st.put*100:0,ctrl:st.ctrl,ctT:st.ctT,I:st.maxI||0};}
// what the person overhead would tell you: nearest thing at risk, and which side has most fire
function call(){const a=F.act();if(!a.length)return null;const d=S.wind.dir*D,tx=-Math.sin(d),tz=Math.cos(d);let gx=0,gz=0;for(const c of a){gx+=cx(c);gz+=cz(c);}gx/=a.length;gz/=a.length;let L=0,R=0,hd=-1e9,dG=1e9,dH=1e9;for(const c of a){const x=cx(c)-gx,z=cz(c)-gz,s=x*tz*-1+z*tx;if(s<0)L++;else R++;hd=Math.max(hd,x*tx+z*tz);dH=Math.min(dH,Math.hypot(cx(c)-G.house.x,cz(c)-G.house.z));}
 if(!F.gorse)for(let c=0;c<N*N;c+=2)if(G.kind[c]===3)for(let i=0;i<a.length;i+=3)dG=Math.min(dG,Math.hypot(cx(c)-cx(a[i]),cz(c)-cz(a[i])));
 return{L,R,dG,dH,n:a.length,gx,gz,hx:gx+tx*hd,hz:gz+tz*hd};}
return{O,st,G,W:()=>W,fire:()=>F,wireY,begin,reset,step,drop,aim,figures,onPad,lay,put,call,crew:()=>crs,cx,cz,FIRES,DAYS,home,heat,flowAt,big,FB,plane:()=>sim.CFG.plane,COV,N,CS,inGrid,ground};}
//JOB-END
if(typeof module!=='undefined'){module.exports=createJob;Object.assign(module.exports,{createBlaze,headRate,shape,DAYS,FN_,FCS});}
