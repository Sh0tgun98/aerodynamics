// Scripted topdressing pilot, for tests only. node lapbot.js : flies laps in several winds, side by side
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=57.2958,ang=h=>((h+180)%360+360)%360-180,dt=1/240;
// c.hdg wanted heading, c.kt speed (stick holds it) or c.alt height (stick holds it)
function hold(S,c){const t=S.tel,rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D,pit=t.pitch||0,e=ang(c.hdg-(t.hdg||0)),mb=c.mb||38,bk=c.bank??cl(e*1.5,-mb,mb);S.bk=-rl;
 S.ctl.r=cl((bk+rl)*.05+S.w.z*.9,-1,1);S.ctl.y=cl((t.beta||0)*3.5+S.w.y*.6*(Math.abs(rl)<15)+S.ctl.r*.1,-1,1);
 const v=(t.ias||0)*1.944;let th=c.pitch;if(th===undefined){if(c.alt!==undefined){const er=cl((c.alt-S.pos.y)*.22,-5,6)-S.vel.y;c.ai=cl((c.ai||2)+er*dt*.6,-6,12);th=cl(c.ai+er*1.0+Math.abs(rl)*.06,-14,16);th=Math.min(th,9+(v-(c.vmin||62))*.9);}else{const q=v-c.kt;c.I=cl((c.I||0)+q*dt*.2,-10,10);th=cl(c.I+4+q*.9,-14,15);}}
 c.pi=cl((c.pi||0)+(th-pit)*dt*.12,-.9,.9);S.ctl.p=cl(c.pi+(th-pit)*.07-S.w.x*1.1,-1,1);}
function lap(S,j,c,rel){const P=S.pos,T=S.tel,V=(T.ias||0)*1.944,st=j.st,PD=j.PD,gp=rel(P.x,P.z);S.ctl.brL=S.ctl.brR=0;
 if(st.done){S.thr=0;return'done';}
 if(/truck|load|back|turn|end/.test(st.ph)){S.thr=0;c.leg='go';c.dn=0;S.flap=0;return'pad';}
 if(st.ph==='ready')c.leg='go';c.leg=c.leg||'go';
 if(c.leg==='go'){S.thr=1;S.flap=0;c.kt=78;c.pi=S.onGround?0:c.pi;c.I=0;const e=ang(180-(T.hdg||0)),rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D;
  if(S.onGround||T.agl<1){S.ctl.y=cl(e*.10+P.x*.08+S.vel.x*.12+S.w.y*1.3,-1,1);S.ctl.r=cl(rl*.06,-1,1);const gr=T.gs>5?Math.atan2(S.vel.y,T.gs)*D:-8,tg=V<30?null:V<62?gr+3:gr+10;S.ctl.p=tg===null?.4:cl((tg-T.pitch)*.08-S.w.x*1.1,-1,1);return'takeoff';}
  c.hdg=180;c.mb=P.z<120?8:30;c.bank=undefined;c.alt=undefined;if(T.agl<12)c.pitch=cl(2+(V-66)*.5,-1,9);else c.pitch=undefined;hold(S,c);if(P.z>230){c.leg=S.hop>0?'work':'home';c.i=c.i??0;c.dirn=0;c.st='turn';c.pitch=undefined;c.north=1;}return'climb';}
 const sw=j.OUT[j.O.out].sw,n=Math.round((PD.x1-PD.x0)/sw);
 if(c.leg==='work'){S.thr=cl(.66+(84-V)*.05,.2,1);const x=PD.x0+(c.i+.5)*sw,no=c.north,w=j.wd||{x:0},Hh=c.hh||24;
  // line up on the swath: steer back to it, looking a little way ahead
  const sg=no?1:-1,ex=(x-P.x)*sg,vx=S.vel.x*sg;let h=no?0:180;let co;if(c.st==='line'&&Math.abs(ex)<70)c.xi=cl((c.xi||0)+ex*dt*.09,-14,14);else c.xi=0;co=cl(ex*.55-vx*2.2+c.xi,-60,60);c.hdg=h+co;c.bank=undefined;
  const inl=no?(P.z<PD.z1+26&&P.z>PD.z0+22):(P.z>PD.z0-26&&P.z<PD.z1-22),e=Math.abs(ang((T.hdg||0)-h)),past=no?P.z<PD.z0-10:P.z>PD.z1+10;
  if(c.st==='turn'){ // go on past the end, swing out, then come round
   const side=no?1:-1,ax=x+side*400,az=no?PD.z1+200:PD.z0-200;if(!c.sub)c.sub=0;c.bank=undefined;
   if(c.sub===0){c.hdg=Math.atan2(ax-P.x,-(az-P.z))*D;if(Math.hypot(ax-P.x,az-P.z)<110||(no?P.z>az:P.z<az)&&Math.abs(P.x-ax)<250)c.sub=1;}
   if(c.sub===1){c.hdg=(T.hdg||0)+(x>P.x?1:-1)*(no?1:-1)*(no?1:1)*90*(no?1:1)*(no?1:1);
    // turn toward the line: on a southerly heading the line to the left is east
    const cr=Math.sign((x-P.x)*Math.cos((T.hdg||0)/D))||1;if(c.td===undefined)c.td=cr;c.hdg=(T.hdg||0)+c.td*90;if(e<75){c.st='line';c.sub=0;c.td=undefined;}}
   c.mb=42;{const hr=(T.hdg||0)/D;c.alt=Math.max(gp,rel(P.x+Math.sin(hr)*150,P.z-Math.cos(hr)*150),rel(P.x+Math.sin(hr)*300,P.z-Math.cos(hr)*300))+45;}}
  else{c.mb=38;const la=T.gs*2.2,ga=Math.max(gp,rel(P.x,P.z+(no?-la:la)));const far=no?P.z>PD.z1+70:P.z<PD.z0-90;c.alt=ga+(far||past?42:Hh);
   if(P.z>PD.z1-130&&P.z<PD.z1+90)c.alt=Math.max(c.alt,rel(P.x,580)+31);
   if(inl!==st.on&&S.hop>0&&(!inl||Math.abs(ex)<9))j.spread(inl);
   if(past){c.i++;if(c.i>=n)c.i=0;c.north=no?0:1;c.st='turn';c.sub=undefined;if(!(S.hop>0)){c.leg='home';c.h=0;}}}
  if(!(S.hop>0)&&!inl){c.leg='home';c.h=0;}
  hold(S,c);return'work';}
 // home: join a long final from the bottom, land uphill
 const pz=-255,aim=c.aim??-5;
 if(c.h===undefined)c.h=0;
 if(c.h===0){S.thr=cl(.5+(72-V)*.05,.1,1);const gx=-290,gz=860;c.alt=Math.max(100,gp+40);c.mb=35;c.hdg=Math.atan2(gx-P.x,-(gz-P.z))*D;c.bank=undefined;c.vmin=66;if(Math.hypot(P.x-gx,P.z-gz)<120)c.h=1;hold(S,c);return'home';}
 if(c.h===1){S.flap=P.z<650?2:1;if(Math.abs(P.x)<18&&!c.fl)c.hi=cl((c.hi||0)+P.x*dt*.07,-10,10);const co=cl(-P.x*.7-S.vel.x*2.4-(c.hi||0),-60,60);c.hdg=co;c.mb=P.z>250?34:12;const dz=P.z-aim,tgt=rel(0,aim)+3+Math.max(0,dz)*.045,er=tgt-P.y;c.alt=undefined;c.kt=dz>250?64:53;
  c.ti=cl((c.ti||0)+er*dt*.012,-.25,.4);S.thr=cl(.5+c.ti+er*.035-(S.vel.y+1.3)*.07,.05,1);
  const gr=(rel(P.x,P.z-14)-rel(P.x,P.z+4))/18;
  const sl=Math.atan(gr)*D;
  if(P.z<40&&T.agl<10||c.fl){c.fl=1; // close with the slope slower and slower, hold it just off until it is slow, then let it sit
   const want=V>47?cl((T.agl-.5)*.5,-.2,2.6):cl((T.agl-.1)*.5,.5,2.6),er=(S.sink||0)-want;c.fi=cl((c.fi??T.pitch)+er*dt*3.2,-3,sl+10);c.pitch=cl(c.fi+er*1.7,-4,sl+11);c.mb=6;c.hdg=cl(-S.vel.x*2-P.x*.6-(c.hi||0)*.8,-12,12);S.thr=cl(.3+(48-V)*.05,.05,1);}else c.pitch=undefined;
  if(S.onGround&&c.fl&&V<49)c.dn=1;if(c.dn&&!S.onGround&&T.agl>.9)c.dn=0;
  if(c.dn){const rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D,hd=ang(T.hdg||0),left=P.z-pz;S.ctl.r=cl(rl*.08+S.w.z*.9,-1,1);S.ctl.y=cl(-(hd*.08+P.x*.05+S.vel.x*.1)+S.w.y*1.4,-1,1);S.ctl.p=V<39?1:cl(.3+(sl+8.5-T.pitch)*.08-S.w.x*1.3,-.4,1);
   const vw=cl(Math.sqrt(Math.max(0,left)*2*1.7),0,13);S.thr=left<2?0:cl((vw-T.gs)*.12+.35,0,1);if(left<6||T.gs>vw+3)S.ctl.brL=S.ctl.brR=left<3?.9:T.gs>vw+3?(P.z<-235?1:.55):.25;if(T.gs<.5&&left<6){c.h=undefined;c.fl=0;c.fi=undefined;c.pit=c.pitch=undefined;c.ti=0;c.dn=0;}return'rollout';}
  hold(S,c);return'final';}
 return'?';}
module.exports=lap;
if(typeof require!=='undefined'&&require.main===module){const W=[{spd:0,dir:180},{spd:2.5,dir:200,gust:.1,therm:1},{spd:3.5,dir:270,gust:.15},{spd:3,dir:20,gust:.1}],one=process.argv[2];
 if(one===undefined){const {spawn}=require('child_process');let bad=0;Promise.all(W.map((w,i)=>new Promise(r=>{let o='';const c=spawn(process.execPath,[__filename,i]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{if(k)bad=1;console.log(o.trim());r();});}))).then(()=>process.exitCode=bad);}
 else{const T=require('three'),s=require('./phys2.js')(T),j=require('./job.js')(T,s),S=s.S;Object.assign(s.CFG,{plane:'paw',field:'topdress',strip:'grass',fuel:70,pilot:85,bag:0,pax:0,atrim:0,bumps:1,local:1,brk:1});S.wind={gust:0,therm:0,...W[one]};s.place('takeoff',{trim:.25});Object.assign(j.O,{load:+(process.argv[3]||300),tgt:+(process.argv[4]||900),sheep:0});j.begin();
  const c={},v=process.argv[5];let p='',L='';for(let i=0;i<240*1500;i++){const q=lap(S,j,c,s.relief);if(q!==p){L+=` ${q}@${S.t.toFixed(0)}(${S.pos.x|0},${S.pos.z|0},${S.tel.agl|0}m,${((S.tel.ias||0)*1.944)|0}kt)`;p=q;}if(v&&i%(+v)===0&&S.t>(+process.argv[6]||0))console.log(S.t.toFixed(1),q,c.st,c.i,'x',S.pos.x.toFixed(0),'z',S.pos.z.toFixed(0),'agl',(S.tel.agl||0).toFixed(1),'kt',((S.tel.ias||0)*1.944).toFixed(0),'hdg',(S.tel.hdg||0).toFixed(0),'pit',(S.tel.pitch||0).toFixed(0),'vy',S.vel.y.toFixed(1),'thr',S.thr.toFixed(2),'p',S.ctl.p.toFixed(2),'hop',(S.hop||0).toFixed(0),S.onGround);
   j.step(dt);s.step(dt);if(S.crashed||q==='done')break;}
  const f=j.figures(),ok=j.st.done&&!S.crashed;console.log(ok?'ok':'FAIL','wind',JSON.stringify(W[one]),'laps',j.st.lap,'time',(j.st.t/60).toFixed(1),'min',f.tph.toFixed(2),'t/h, CV',f.cv.toFixed(0),'covered',f.done.toFixed(0)+'% outside',f.out.toFixed(0)+'%',S.crashed||'',j.st.ev.map(e=>e[0]).join(' ').slice(0,200),v?'':L.slice(0,1500));process.exitCode=ok?0:1;}}
