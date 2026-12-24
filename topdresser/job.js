//JOB-START
// The topdressing job: loader, laps, paddock and where the product lands, wires, sheep and the building breeze. job.step(dt) runs once before each sim.step(dt)
function createJob(T,sim){
const S=sim.S,D=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rel=sim.relief,V3=T.Vector3;
const O={load:300,rate:125,out:'disc',tgt:1000,mins:0,crew:1,wires:1,sheep:1,build:1}; // kg a load, kg/ha, outlet, kg to spread (0 = open), time limit, crew swings the tail round
const PD={x0:-560,x1:-360,z0:130,z1:530},M=60,CS=5,NX=(PD.x1-PD.x0+2*M)/CS,NZ=(PD.z1-PD.z0+2*M)/CS,HA=(PD.x1-PD.x0)*(PD.z1-PD.z0)/1e4;
const C=new Float32Array(NX*NZ);
// outlets. disc: ram-air spreader, about 20 m bout, no more than 750 kg a minute. gate: plain opening, 12 m, can pour faster
const OUT={disc:{sw:20,max:12.5,vy:13.5},gate:{sw:12,max:25,vy:5.5}};
// three sizes of particle: share, falling speed m/s, extra sideways spread from the wake m. Estimated for superphosphate
const SZ=[[.35,9,1.5],[.5,6.2,2.5],[.15,1.9,5.5]];
const LT=[-1,-.75,-.5,-.25,0,.25,.5,.75,1],LW=[.045,.115,.135,.135,.14,.135,.135,.115,.045];
const st={ph:'ready',lap:0,t:0,run:false,on:false,dump:false,park:true,put:0,inP:0,outP:0,dumped:0,lands:[],ev:[],truck:0,flow:0,rateNow:0,k:0,over:false,wind0:{spd:0,dir:0},acc:0,done:false,sheepAt:null,peakG:0,dmg:0,lapT:0,laps:[]};
const say=(k,v)=>st.ev.push([k,v,S.t]);
// wires across the far end of the paddock
const W=[[-690,572],[-585,580],[-480,586],[-375,582],[-270,570]].map(([x,z])=>({x,z,y:rel(x,z)+11}));
const wireY=(a,b,u)=>a.y+(b.y-a.y)*u-1.4*4*u*(1-u);
let mob=null;
function reset(){C.fill(0);Object.assign(st,{lap:0,t:0,run:false,on:false,dump:false,put:0,inP:0,outP:0,dumped:0,lands:[],truck:0,flow:0,rateNow:0,over:false,acc:0,done:false,sheepAt:null,dmg:0,lapT:0,laps:[],hit:0});st.ev.length=0;st.wind0={spd:S.wind.spd,dir:S.wind.dir};W.forEach(p=>p.y=rel(p.x,p.z)+11);
 const B=sim.ENV.blocks;if(!B.mob){B.mob=B.length;for(let i=0;i<3;i++)B.push([-40,-120+i*3,.28,.6,.95,0,'sheep']);}mob=[0,1,2].map(i=>B[B.mob+i]);mob.forEach((m,i)=>{m[0]=-46-i*2;m[1]=-125+i*4;m[5]=1;});st.mobTo=null;}
// stand on the pad, facing down the strip, hopper full. first=true starts a fresh job
function begin(first=true){sim.stand(0,-sim.fld().L+14,Math.PI);if(first)reset();sim.setLoad(O.load);sim.stand(0,-sim.fld().L+14,Math.PI);st.ph='ready';st.park=true;st.yaw=Math.PI;}
const onPad=()=>{const P=sim.fld().pad;return !!P&&Math.abs(S.pos.x-P[0])<P[2]&&S.pos.z<-246&&S.pos.z>-327;};
// where a parcel lands: thrown sideways and carried forward until air drag stops it, then falling and drifting with the wind
const fw=new V3(),wv=new V3(),pt=new V3();
function put(x,z,kg){const i=(x-PD.x0+M)/CS-.5,j=(z-PD.z0+M)/CS-.5,a=Math.floor(i),b=Math.floor(j),u=i-a,v=j-b,inn=x>PD.x0&&x<PD.x1&&z>PD.z0&&z<PD.z1;if(inn)st.inP+=kg;else st.outP+=kg;
 for(const [p,q,w] of [[a,b,(1-u)*(1-v)],[a+1,b,u*(1-v)],[a,b+1,(1-u)*v],[a+1,b+1,u*v]])if(p>=0&&q>=0&&p<NX&&q<NZ)C[q*NX+p]+=kg*w;}
function lay(kg,vy){const sp=Math.hypot(S.vel.x,S.vel.z)||1;fw.set(S.vel.x/sp,0,S.vel.z/sp);const w=sim.windAt(S.pos,S.t);st.k++;
 for(const [sh,vt,wk] of SZ){const tau=vt/9.81;const y0=S.pos.y-.6,H0=Math.max(.5,y0-rel(S.pos.x,S.pos.z)),ds=(H0/vt+tau*.6)/7;let x=S.pos.x,z=S.pos.z,t=0,thr=0,h=H0;
  for(let it=0;it<16;it++){const t1=t+ds,q=tau*(1-Math.exp(-t1/tau)),x1=S.pos.x+w.x*(t1-q)+S.vel.x*.85*q,z1=S.pos.z+w.z*(t1-q)+S.vel.z*.85*q,h1=y0-vt*(t1-q)-rel(x1,z1);if(h1<=0){const k=h/(h-h1);x+=(x1-x)*k;z+=(z1-z)*k;thr=q;break;}x=x1;z=z1;t=t1;h=h1;thr=q;}
  h=H0;
  const half=vy*thr+wk*Math.min(1.6,.6+h/40);
  for(let i=0;i<9;i++){const y=LT[i]*half+(((st.k*7+i*5)%9)/9-.5)*half*.25;put(x-fw.z*y,z+fw.x*y,kg*sh*LW[i]);}}}
function figures(){let n=0,s=0,s2=0,mis=0,hv=0;const need=O.rate*CS*CS/1e4;for(let j=M/CS;j<NZ-M/CS;j++)for(let i=M/CS;i<NX-M/CS;i++){const v=C[j*NX+i];n++;s+=v;s2+=v*v;if(v<need*.4)mis++;if(v>need*1.7)hv++;}
 // evenness only over the ground that has been covered
 let m=0,q=0,q2=0;for(let j=M/CS;j<NZ-M/CS;j++)for(let i=M/CS;i<NX-M/CS;i++){const v=C[j*NX+i];if(v>need*.25){m++;q+=v;q2+=v*v;}}
 const a=m?q/m:0;return{mean:s/n/CS/CS*1e4,cv:m>20?Math.sqrt(Math.max(0,q2/m-a*a))/a*100:0,miss:mis/n*100,heavy:hv/n*100,done:m/n*100,out:st.put?st.outP/st.put*100:0,tph:st.t>5?st.inP/1000/(st.t/3600):0};}
function spread(on){if(st.dump)return;st.on=on??!st.on;if(st.on&&!(S.hop>0)){st.on=false;say('empty');}}
function dump(){if(st.dump||!(S.hop>0)||S.onGround&&S.tel.gs<3)return;st.dump=true;st.on=false;say('dump',S.hop);}
function pour(dt){st.flow=0;if(!(S.hop>0)){if(st.on||st.dump){st.on=st.dump=false;say('hopempty');}return;}
 let kg=0;if(st.dump)kg=sim.hopper(dt,true);
 else if(st.on&&!S.onGround){const o=OUT[O.out],want=O.rate*1e-4*o.sw*(S.tel.gs||0),f=Math.min(want,o.max);st.rateNow=f/(1e-4*o.sw*Math.max(10,S.tel.gs||0));kg=Math.min(S.hop,f*dt);S.hop-=kg;sim.AC.mass-=kg;if(Math.abs((st.ld??1e9)-S.hop)>4||S.hop<=0){sim.setLoad(S.hop);st.ld=S.hop;}}
 st.flow=kg/dt;if(st.dump)st.dumped+=kg;st.put+=kg;st.acc+=kg;st.at=(st.at||0)+dt;if(st.at>.05||S.hop<=0){lay(st.acc,st.dump?2:OUT[O.out].vy);st.acc=0;st.at=0;}}
function wires(){if(!O.wires||S.pos.z<540||S.pos.z>620)return;pt.set(1,0,0).applyQuaternion(S.q);
 for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1];for(const k of [-5,-2.5,0,2.5,5]){const x=S.pos.x+pt.x*k,y=S.pos.y+pt.y*k,z=S.pos.z+pt.z*k,u=(x-a.x)/(b.x-a.x);if(u<0||u>1)continue;const wz=a.z+(b.z-a.z)*u,wy=wireY(a,b,u);if(Math.abs(z-wz)<1.4&&Math.abs(y-wy)<(k?.5:1.1)){S.crashed='Hit the wires';return;}
   if(!st.near&&Math.abs(z-wz)<3&&y-wy>0&&y-wy<6){st.near=1;say('nearwire',y-wy);}}}}
function sheep(dt){if(!mob||!O.sheep)return;const air=S.tel.agl>8,sc=S.tel.gs>14&&!st.wasG;
 if(st.sheepAt!==null&&S.t>st.sheepAt&&!st.mobTo){st.mobTo='on';}
 if(!st.mobTo)return;let on=0;mob.forEach((m,i)=>{const dx=m[0]-S.pos.x,dz=m[1]-S.pos.z,d=Math.hypot(dx,dz);if(st.mobTo==='on'&&S.tel.agl<45&&S.tel.gs>14&&d<120)st.mobTo='off';
  const gx=st.mobTo==='on'?(i-1)*2.6:(m[0]<0?-34:34)-i*2,v=st.mobTo==='on'?1.1:4.2,e=gx-m[0];if(Math.abs(e)>.3){m[0]+=Math.sign(e)*Math.min(Math.abs(e),v*dt);m[5]=e>0?-Math.PI/2:Math.PI/2;}else if(st.mobTo==='off'&&i===2){st.mobTo=null;st.sheepAt=null;say('sheepoff');}if(Math.abs(m[0])<9)on++;});
 if(on&&!st.mobSaid&&S.pos.z>-40&&Math.abs(S.pos.x)<260&&S.tel.hdg!==undefined&&Math.cos(S.tel.hdg*D)>.6){st.mobSaid=1;say('sheep');}st.mobOn=on;}
function step(dt){
 if(S.crashed){st.on=st.dump=false;st.flow=0;return;}const gs=S.tel.gs||0,thr=S.thr||0;
 if(st.run&&!st.done)st.t+=dt;
 // the breeze up the strip builds as the ground warms: a tailwind for landing
 if(O.build&&st.run){const k=cl(st.t/1500,0,1)*5.1,a=st.wind0.dir*D,x=st.wind0.spd*Math.sin(a),z=st.wind0.spd*Math.cos(a)-k;S.wind.spd=Math.hypot(x,z);if(S.wind.spd>.05)S.wind.dir=(Math.atan2(x,z)/D+360)%360;S.wind.gust=Math.max(S.wind.gust,.08);}
 pour(dt);wires();sheep(dt);
 if(!S.onGround&&S.tel.agl>5&&st.ph!=='fly'&&!st.done){st.ph='fly';st.lap++;st.lapT=st.t;st.park=false;st.mobSaid=0;st.near=0;say('up',st.lap);if(O.sheep&&st.lap>=2&&!st.mobTo&&((st.lap*7+Math.floor(st.put))%5)<3)st.sheepAt=S.t+30;}
 if(st.ph==='fly'&&S.onGround&&gs<.5&&thr<.25){if(onPad()){say('pad',S.hop||0);if(st.lapT!==undefined)st.laps.push(st.t-st.lapT);if(O.tgt&&st.put>=O.tgt-1||O.mins&&st.t>O.mins*60){st.done=true;st.ph='end';st.park=true;say('done');}else{st.ph='truck';st.pt=0;st.park=true;st.tx=S.pos.x;st.tz=S.pos.z;const q=S.q;st.yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x));}}
  else if(!st.shortSaid){st.shortSaid=1;say('short');}}else if(gs>3)st.shortSaid=0;
 if(st.ph==='truck'){st.pt+=dt;st.truck=cl(st.pt/3,0,1);if(st.pt>3){st.ph='load';st.pt=0;}}
 else if(st.ph==='load'){st.pt+=dt;const want=Math.min(O.load,O.tgt?Math.max(60,O.tgt-st.put):1e9),n=Math.min(want,(S.hop||0)+60*dt);if(Math.abs(n-(st.ld2??-9))>5||n>=want){sim.setLoad(n);st.ld2=n;}else{S.hop=n;}if(n>=want||(S.hop||0)>=want){st.ph='back';st.pt=0;st.ld2=-9;say('loaded',S.hop);}}
 else if(st.ph==='back'){st.pt+=dt;st.truck=cl(1-st.pt/3,0,1);if(st.pt>3){st.pt=0;const off=Math.abs(((st.yaw-Math.PI)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);st.ph=O.crew&&off>.5?'turn':'ready';st.y0=st.yaw;if(st.ph==='turn')say('turn');else say('ready');}}
 else if(st.ph==='turn'){st.pt+=dt;const k=cl(st.pt/4,0,1),s=k*k*(3-2*k);let e=Math.PI-st.y0;e=((e%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;st.yaw=st.y0+e*s;sim.stand(st.tx,st.tz,st.yaw);if(k>=1){st.ph='ready';say('ready');}}
 if(st.ph==='ready'&&thr>.5){if(!st.run){st.run=true;}st.park=false;}
 if(st.park&&S.onGround){S.ctl.brL=S.ctl.brR=1;if(st.ph!=='turn'&&gs<.6){S.vel.x*=.9;S.vel.z*=.9;}}
}
// nearest swath line to the aircraft, and how far off it: + means the line is to the right
function guide(){const sw=OUT[O.out].sw,n=Math.round((PD.x1-PD.x0)/sw),i=cl(Math.round((S.pos.x-PD.x0)/sw-.5),0,n-1),x=PD.x0+(i+.5)*sw,s=Math.cos((S.tel.hdg||0)*D)>=0?1:-1;return{i,n,x,off:(x-S.pos.x)*s};}
return{O,st,PD,C,NX,NZ,CS,M,HA,OUT,W,wireY,begin,reset,step,spread,dump,figures,guide,onPad,lay,put,mob:()=>mob};}
//JOB-END
if(typeof module!=='undefined')module.exports=createJob;
