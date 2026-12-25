// Scripted fire pilot, for tests only. node lapbot.js : flies whole jobs side by side
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=57.2958,ang=h=>((h+180)%360+360)%360-180,dt=1/240;
// c.hdg wanted heading, c.kt speed (stick holds it) or c.alt height (stick holds it)
function hold(S,c){const t=S.tel,rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D,pit=t.pitch||0,e=ang(c.hdg-(t.hdg||0)),mb=c.mb||38,bk=c.bank??cl(e*1.5,-mb,mb);S.bk=-rl;
 S.ctl.r=cl((bk+rl)*.05+S.w.z*.9,-1,1);S.ctl.y=cl((t.beta||0)*3.5+S.w.y*.6*(Math.abs(rl)<15)+S.ctl.r*.1,-1,1);
 const v=(t.ias||0)*1.944;let th=c.pitch;if(th===undefined){if(c.alt!==undefined){const er=cl((c.alt-S.pos.y)*.22,-5,6)-S.vel.y;c.ai=cl((c.ai||2)+er*dt*.6,-6,12);th=cl(c.ai+er*1.0+Math.abs(rl)*.06,-14,16);th=Math.min(th,9+(v-(c.vmin||62))*.9);}else{const q=v-c.kt;c.I=cl((c.I||0)+q*dt*.2,-10,10);th=cl(c.I+4+q*.9,-14,15);}}
 c.pi=cl((c.pi||0)+(th-pit)*dt*.12,-.9,.9);S.ctl.p=cl(c.pi+(th-pit)*.07-S.w.x*1.1,-1,1);}
// best place for one strip of water: most fire it can put out, along the wind or a little off it
function plan(S,j,P){const F=j.fire(),a=F.act(),w=S.wind.dir;let b=null;if(!a.length)return null;const sup=(j.big()?j.O.cover*.41:j.O.load/500*.42)*(j.O.foam?1.5:1);const A=a.map(c=>({x:j.cx(c),z:j.cz(c),v:F.need(c)<sup?1+Math.min(4,F.I[c]/350):.05}));
 for(const da of [0,-14,14,-28,28,90]){const h=(w+180+da)/D,ux=Math.sin(h),uz=-Math.cos(h),L=j.big()?130:70;for(let i=0;i<A.length;i+=Math.max(1,A.length>>6)){let v=0,m=0;const o=A[i];for(const q of A){const al=(q.x-o.x)*ux+(q.z-o.z)*uz,cr=(q.x-o.x)*uz-(q.z-o.z)*ux;if(al>-3&&al<L&&Math.abs(cr)<6){v+=q.v;m=Math.max(m,al);}}
   if(!b||v>b.v)b={v,ax:o.x,az:o.z,ux,uz,L:Math.max(20,m)};}}
 // either way along it: take the end that is quicker to reach, and stay out of the hill
 const x1=b.ax+b.ux*b.L,z1=b.az+b.uz*b.L,opt=[{x:b.ax,z:b.az,ux:b.ux,uz:b.uz,m:b.L},{x:x1,z:z1,ux:-b.ux,uz:-b.uz,m:b.L}].map(o=>{const bk=(o.x-P.x)*o.ux+(o.z-P.z)*o.uz<700?1000:750,k8=j.big()?2:1;o.ix=o.x-o.ux*bk*k8;o.iz=o.z-o.uz*bk*k8;o.d=Math.hypot(o.ix-P.x,o.iz-P.z)+(o.ix>-60&&!j.home()?1500:0)+(o.ux>.5&&!j.home()?600:0);return o;});return opt[0].d<opt[1].d?opt[0]:opt[1];}
// f: how much faster than a Pawnee, from the weight. The Air Tractor flies the same lap, stretched
function lap(S,j,c,rel){const B=j.big(),f=B?(c.leg==='home'&&c.h?1.64:1.41)*Math.sqrt((4153+(S.hop||0))/6353):1,P=S.pos,T=S.tel,V=(T.ias||0)*1.944/f,st=j.st,gp=rel(P.x,P.z),hr=(T.hdg||0)/D;S.ctl.brL=S.ctl.brR=0;
 if(st.done){S.thr=0;return'done';}
 if(/truck|load|back|turn|end/.test(st.ph)){S.thr=0;c.leg='go';c.dn=0;S.flap=0;return'pad';}
 if(st.ph==='ready')c.leg='go';c.leg=c.leg||'go';
 const clear=(m)=>{let h=gp;for(const k of [100,200,320])h=Math.max(h,rel(P.x+Math.sin(hr)*k,P.z-Math.cos(hr)*k));return h+m;};
 if(c.leg==='go'){const no=Math.cos(st.yaw)>0,h0=no?0:180,sg=no?-1:1;S.thr=1;S.flap=B&&T.agl<60?1:0;c.kt=78*f;c.pi=S.onGround?0:c.pi;c.I=0;const e=ang(h0-(T.hdg||0)),rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D;
  if(S.onGround||T.agl<1){S.ctl.y=cl(e*.10+sg*(P.x*.08+S.vel.x*.12)+S.w.y*1.3,-1,1);S.ctl.r=cl(rl*.06,-1,1);S.ctl.rev=0;const gr=T.gs>5?Math.atan2(S.vel.y,T.gs)*D:-8,tg=V<30?null:V<62?gr+3:gr+(B?9:10);S.ctl.p=tg===null?.4:cl((tg-T.pitch)*.08-S.w.x*1.1,-1,1);return'takeoff';}
  c.hdg=h0;c.mb=T.agl<25?8:25;c.bank=undefined;c.alt=undefined;if(T.agl<12)c.pitch=cl(2+(V-66)*.5,-1,9);else c.pitch=undefined;hold(S,c);if(j.home()?T.agl>45:P.z>200){c.leg='work';c.st='ip';c.pitch=undefined;c.tp=null;c.pt=0;S.flap=0;}return'climb';}
 if(st.ctrl&&S.hop>0&&c.leg==='home'&&T.agl>25)j.drop(1);
 if(c.leg==='work'){S.thr=cl((B?.5:.62)+(82-V)*.05,.1,1);c.vmin=66*f;S.flap=0;if((c.pt=(c.pt||0)-dt)<=0&&c.st!=='gone'&&!(c.st==='line'&&c.al>(B?-900:-330))){const n=plan(S,j,P);c.pt=c.st==='line'?1:3;if(!n){if(j.st.ctrl||c.none++>3){c.leg='home';c.h=0;return'work';}}else{c.none=0;if(c.st==='ip'||(n.ux*c.tp.ux+n.uz*c.tp.uz>.99&&Math.abs((n.x-c.tp.x)*-c.tp.uz+(n.z-c.tp.z)*c.tp.ux)<18))c.tp=n;}}
  const t=c.tp;if(!t)return'work';
  if(c.st==='ip'){c.hdg=Math.atan2(t.ix-P.x,-(t.iz-P.z))*D;c.mb=40;c.bank=undefined;c.alt=clear(48);if(Math.hypot(t.ix-P.x,t.iz-P.z)<(B?280:190)){c.st='line';c.xi=0;}hold(S,c);return'ip';}
  const h=Math.atan2(t.ux,-t.uz)*D,Q=B&&S.hop>0&&j.aim(1)||P,ex=-((Q.x-t.x)*-t.uz+(Q.z-t.z)*t.ux),vx=S.vel.x*-t.uz+S.vel.z*t.ux;c.al=(P.x-t.x)*t.ux+(P.z-t.z)*t.uz;c.ex=ex;c.xi=Math.abs(ex)<14?cl((c.xi||0)+ex*dt*.08,-7,7):(c.xi||0)*(1-dt*.5);{const off=ang(h-(T.hdg||0));if(Math.abs(off)>95){c.td=c.td||Math.sign(off);c.hdg=(T.hdg||0)+c.td*80;c.xi=0;}else{c.td=0;c.hdg=h+cl(B?(Math.abs(ex)<60?ex:Math.sign(ex)*(24+Math.abs(ex)*.6))*.6-vx*1.4+c.xi:ex*.75-vx*1.9+c.xi,-55,55);}}c.mb=38;c.bank=undefined;
  c.alt=c.al>-330&&c.al<60?Math.max(gp,rel(P.x+t.ux*70,P.z+t.uz*70))+(B?26:23):clear(40);if(j.O.wires){const w=j.W(),d=(w[0].z-P.z)*Math.sign(-Math.cos(hr));if(P.x>w[0].x-30&&P.x<w[4].x+30&&(d>-30&&d<230||Math.abs(w[0].z-P.z)<40)&&c.al>0)c.alt=Math.max(c.alt,rel(P.x,w[0].z)+28);}
  c.part=B?j.O.part:t.m<34&&S.hop>j.O.load*.6?.5:1;const m=j.aim(c.part);if(m&&c.st==='line'&&!st.dump&&Math.abs(ex)<(B?8:9)){const ma=(m.x-t.x)*t.ux+(m.z-t.z)*t.uz;if(ma>Math.min(-4,(t.m-m.L)/2+4)&&ma<60){j.drop(c.part);c.st='gone';c.gt=S.t;}}
  if(c.st==='gone'?S.t-c.gt>3.5:c.al>200){if(S.hop>0){c.st='ip';c.pt=0;}else{c.leg='home';c.h=0;}}
  hold(S,c);return'run';}
 // home: join a long final from the south and land north
 const flat=j.home(),pz=flat?-300:-255,aim=c.aim??-5;if(c.h===undefined)c.h=0;
 if(c.h===0){S.thr=cl((B?.35:.5)+(72-V)*.05,.05,1);const gx=B?-420:-290,gz=B?1350:860;c.alt=Math.max(flat?70:115,clear(65));c.mb=35;c.hdg=Math.atan2(gx-P.x,-(gz-P.z))*D;c.bank=undefined;c.vmin=66*f;if(Math.hypot(P.x-gx,P.z-gz)<(B?220:120))c.h=1;hold(S,c);return'home';}
 if(!B||!c.dn)S.flap=B?(P.z<900?3:1):P.z<650?2:1;if(Math.abs(P.x)<18&&!c.fl)c.hi=cl((c.hi||0)+P.x*dt*.07,-10,10);const co=cl(-P.x*.7-S.vel.x*2.4-(c.hi||0),-60,60);c.hdg=co;c.mb=P.z>250?34:12;const dz=P.z-aim,tgt=rel(0,aim)+3+Math.max(0,dz)*.045,er=tgt-P.y;c.alt=undefined;c.kt=cl(54+(dz-130)*.022,54,65)*f*(B?1.06:1);
 c.ti=cl((c.ti||0)+er*dt*.012,-.25,.4);S.thr=cl((B?.3:.5)+c.ti+er*(B?.022:.035)-(S.vel.y+1.3)*(B?.05:.07),B?.07:.05,1);
 const gr=(rel(P.x,P.z-14)-rel(P.x,P.z+4))/18,sl=Math.atan(gr)*D;
 if(P.z<40&&T.agl<(B?12:10)||c.fl){c.fl=1;const want=V>47?cl((T.agl-.5)*(B?.3:.5),-.2,2.6):cl((T.agl-.1)*.5,.5,2.6),er=(S.sink||0)-want;c.fi=cl((c.fi??T.pitch)+er*dt*3.2,-3,sl+10);c.pitch=cl(c.fi+er*1.7,-4,sl+11);c.mb=6;c.hdg=cl(-S.vel.x*2-P.x*.6-(c.hi||0)*.8,-12,12);S.thr=flat?(B&&T.agl>3?.1:0):cl(.3+(48-V)*.05,.05,1);}else c.pitch=undefined;
 if(S.onGround&&c.fl&&V<49)c.dn=1;if(c.dn&&!S.onGround&&T.agl>.9)c.dn=0;
 if(c.dn){const rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D,hd=ang(T.hdg||0),left=P.z-pz;S.ctl.r=cl(rl*.08+S.w.z*.9,-1,1);S.ctl.y=cl(-(hd*.08+P.x*.05+S.vel.x*.1)+S.w.y*1.4,-1,1);if(B)S.flap=0;S.ctl.p=V<39?1:cl((B?.1:.3)+(sl+(B?5:8.5)-T.pitch)*.08-S.w.x*1.3,-.4,1);
  const stop=()=>{c.h=undefined;c.fl=0;c.fi=undefined;c.pitch=undefined;c.ti=0;c.dn=0;};
  if(flat){S.thr=0;S.ctl.rev=B&&T.gs>3?1:0;S.ctl.brL=S.ctl.brR=V<30?.35:0;if(T.gs<.5)stop();return'rollout';}
  const vw=cl(Math.sqrt(Math.max(0,left)*2*1.7),0,13);S.thr=left<2?0:cl((vw-T.gs)*.12+.35,0,1);if(left<6||T.gs>vw+3)S.ctl.brL=S.ctl.brR=left<3?.9:T.gs>vw+3?(P.z<-235?1:.55):.25;if(T.gs<.5&&left<6)stop();return'rollout';}
 hold(S,c);return'final';}
module.exports=lap;lap.plan=plan;
if(typeof require!=='undefined'&&require.main===module){const J=[['topdress','grass','mild',400],['topdress','house','dry',400],['topdress','shift','dry',400],['home','grass','mild',400],['home','house','dry',450],['home','house','bad',450],['home','grass','mild',2200,'at8'],['home','house','dry',2200,'at8',3],['home','shift','dry',3000,'at8',3]],one=process.argv[2];
 if(one===undefined){const {spawn}=require('child_process');let bad=0,k=0;const next=()=>{if(k>=J.length)return Promise.resolve();const i=k++;return new Promise(r=>{let o='';const c=spawn(process.execPath,[__filename,i]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',q=>{if(q)bad=1;console.log(o.trim());r();});}).then(next);};Promise.all([next(),next(),next(),next()]).then(()=>process.exitCode=bad);}
 else{const [field,fire,day,load,pl='paw',cover=2]=J[one],T=require('three'),s=require('./phys2.js')(T),j=require('./job.js')(T,s),S=s.S;Object.assign(s.CFG,{plane:pl,tws:pl==='at8'?'lock':'std',field,strip:'grass',fuel:pl==='at8'?500:70,pilot:85,bag:0,pax:0,atrim:0,bumps:1,local:1,brk:1});S.wind={spd:3.6,dir:330,gust:.1,therm:1};s.place('takeoff',{trim:pl==='at8'?0:.25});Object.assign(j.O,{load,fire,day,cover,part:1/3});j.begin();
  const c={},v=process.argv[3];let p='',L='',n=0;for(let i=0;i<240*1500&&j.figures().ha<9;i++){const q=lap(S,j,c,s.relief);if(q!==p){L+=` ${q}@${S.t.toFixed(0)}(${S.pos.x|0},${S.pos.z|0},${S.tel.agl|0}m,${((S.tel.ias||0)*1.944)|0}kt)`;p=q;}if(v&&i%(+v)===0)console.log(S.t.toFixed(1),q,'x',S.pos.x.toFixed(0),'z',S.pos.z.toFixed(0),'agl',(S.tel.agl||0).toFixed(1),'kt',((S.tel.ias||0)*1.944).toFixed(0),'hdg',(S.tel.hdg||0).toFixed(0),'pit',(S.tel.pitch||0).toFixed(0),'thr',S.thr.toFixed(2),'hop',(S.hop||0).toFixed(0));
   j.step(dt);s.step(dt);if(j.st.drops.length>n){const d=j.st.drops[n++],f=j.figures();L+=` [drop ${n}: ${d.L|0} L, ${(d.on/d.L*100)|0}% on, ${d.kn*5} m out, from ${(d.agl*3.28)|0} ft; fire ${f.ha.toFixed(1)} ha edge ${f.edge}]`;}if(S.crashed||q==='done')break;}
  const f=j.figures(),ok=!S.crashed&&(j.st.done||day==='bad');console.log(ok?'ok':'FAIL',pl,field,fire,day,'laps',j.st.lap,'time',(j.st.t/60).toFixed(1),'min; burnt',f.ha.toFixed(1),'ha, alone',f.alone.toFixed(1),'; gorse',f.gorse.toFixed(1),'vs',f.gorse0.toFixed(1),'; house',f.house?'saved':'lost','alone',f.house0?'saved':'lost','; on target',f.on.toFixed(0)+'%',S.dmg.gL||S.dmg.gR?'gear bent':'',S.crashed||'','\n   ',L.slice(0,+process.argv[4]||900));process.exitCode=ok?0:1;}}
