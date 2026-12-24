//TRAFFIC-START
// Released gliders that stay up as traffic: they soar, keep clear, come home, fly a circuit and land beside the strip. No page code, so it runs in Node.
// Each is a point with an ASK 21's drag, bank limits and energy, in the same moving air as the tug. Call step(dt) once after every tow.step(dt).
function createTraffic(T,sim,tow){
const V3=T.Vector3,Q=T.Quaternion,S=sim.S,GL=tow.GL,D=Math.PI/180,G0=9.81,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const O={max:5,on:1,hand:45,stay:[900,2100]}; // most in the air, handover s after release, how long each one means to stay up, s
const L=[],ev=[],near={d:1e9,e:null},IDS=['Lima Kilo','Victor Papa','Hotel Mike','Romeo Tango','Golf November','Uniform Sierra','Papa Bravo','X-ray India'];let nid=0,al=null,alT=0;const st={hold:0,min:1e9};
const say=(k,e)=>ev.push([k,e,S.t]),up=e=>e.st!=='parked'&&e.st!=='fall',rnd=Math.random;
// where they land: a line beside the strip, clear of a tug on the centreline
function line(){const F=sim.fld(),sg=sim.rev()?1:-1,x=F.far?-21:28,z0=sg<0?0:-F.L;return{x,sx:Math.sign(x),sg,h0:sg<0?0:Math.PI,zt:z0+sg*115,mid:-F.L/2};}
function adopt(g,o={}){const sig=Math.sqrt(S.sig||1),e={id:IDS[nid++%IDS.length],pos:g.pos.clone(),vel:g.vel.clone(),q:g.q.clone(),m:g.m,V:Math.max(19,(g.ias||24)/sig),hdg:g.hdg||0,bank:g.bank||0,pitch:g.pitch||0,phi:g.bank||0,Vd:0,Vt:24,br:0,brT:0,st:'soar',leg:0,t:0,left:o.left??O.stay[0]+rnd()*(O.stay[1]-O.stay[0]),k:0,srch:0,cell:null,agl:g.agl||0,w:new V3(),far:0};
 L.push(e);const f=L.filter(up);if(f.length>O.max)f[0].left=0;return e;}
function clear(){L.length=0;ev.length=0;st.hold=0;st.min=1e9;tow.st.ent=null;}
const turned=()=>{const g=sim.rev()?1:-1;if(st.sg&&g!==st.sg)for(const e of L)if(e.st==='circuit'&&!e.roll){e.st='home';e.leg=0;}st.sg=g;};
// next launch: gliders on the ground have been wheeled away, wrecks are gone
function tidy(){for(let i=L.length-1;i>=0;i--)if(!up(L[i]))L.splice(i,1);st.min=1e9;st.hold=0;ev.length=0;al=null;turned();}
const toPt=(e,x,z)=>wrap(Math.atan2(x-e.pos.x,-(z-e.pos.z))-Math.atan2(e.vel.x,-e.vel.z))/D;
const err=(e,want)=>wrap(want-Math.atan2(e.vel.x,-e.vel.z))/D;
function think(e,h){const P=e.pos,c=line(),gy=sim.relief(P.x,P.z),fy=sim.relief(c.x,c.zt),H=P.y-.8-fy,dh=Math.hypot(P.x-c.x,P.z-c.mid);e.agl=P.y-.8-gy;let phi=0,Vt=24,br=0;
 const w=S.wind.therm||0;
 if(e.st==='soar'){
  if(e.left<=0||H<dh/20+235){e.st='home';e.leg=0;e.cell=null;}
  else{if((e.srch-=h)<=0){e.srch=2;let b=null,bs=.1;if(w)for(const q of sim.cellsNear(P.x,P.z,S.t,1)){const d=Math.hypot(q.x-P.x,q.z-P.z),hd=Math.hypot(q.x-c.x,q.z-c.mid);
      if(H-d/24<hd/20+250||hd>5000)continue;const same=e.cell&&Math.hypot(q.x-e.cell.x,q.z-e.cell.z)<60;if(same&&e.full)continue;const s=q.s*Math.exp(-d/800)*Math.exp(-hd/6000)*(same?1.5:1);if(s>bs){bs=s;b=q;}}
     if(b&&e.cell&&e.full&&Math.hypot(b.x-e.cell.x,b.z-e.cell.z)>60)e.full=0;if(b||!e.full)e.cell=b;}
   if(P.y-gy>sim.ZI*.88)e.full=1;
   const q=e.cell;if(q&&!e.full){const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz),r=62;if(d>r*2.2){phi=cl(toPt(e,q.x,q.z)*1.3,-32,32);Vt=27;}else{const tang=Math.atan2(dx,-dz)-Math.PI/2+cl((d-r)/r,-.6,.9);phi=cl(37+wrap(tang-e.hdg)/D*.9,-10,48);Vt=23.5;}}
   else{const a=(e.t*.012+L.indexOf(e)*1.7),x=c.x+Math.cos(a)*1100,z=c.mid+Math.sin(a)*1100;phi=cl(toPt(e,x,z)*1.2,-28,28);Vt=e.full?28:24;}}}
 if(e.st==='home'){const kx=c.x+c.sx*420,kz=c.mid,d=Math.hypot(P.x-kx,P.z-kz),busy=L.some(o=>o!==e&&o.st==='circuit');Vt=27;
  if(H>270&&d<1500)br=cl((H-250)/150,0,.9);
  if(d<260&&H<275&&!(busy&&H>190)||H<165){e.st='circuit';e.leg=1;say('down',e);}
  else phi=d<260?30:cl(toPt(e,kx,kz)*1.3,-35,35);}
 if(e.st==='circuit'){const a=(P.z-c.zt)*-c.sg,lat=Math.abs(P.x-c.x),U=S.wind.spd?Math.max(0,-(e.w.z*c.sg)):0,k=.075*27/Math.max(12,27-U),lx=c.x+c.sx*420;Vt=(e.leg===3?26:28)+U*.35;
  if(e.leg===1){phi=cl(err(e,c.h0+Math.PI-c.sg*Math.atan((P.x-lx)/170))*1.3,-32,32);if(a>300&&(a+lat)*k>=H-4||a>1100||H<75){e.leg=2;const used=L.filter(o=>o!==e&&(o.st==='parked'||o.slot!==undefined)).map(o=>o.slot);e.slot=0;while(used.includes(e.slot)&&e.slot<5)e.slot++;}}
  else if(e.leg===2){phi=cl(err(e,c.sx>0?-Math.PI/2:Math.PI/2)*1.4,-35,35);if(lat<125+Math.max(0,Math.abs(e.vel.x)-26)*7||P.x*c.sx<c.x*c.sx){e.leg=3;say('final',e);}}
  if(e.leg===3){const lim=H<12?6:H<40?15:35;phi=cl(err(e,c.h0+c.sg*Math.atan((P.x-c.x)/(H<40?90:120)))*1.5,-lim,lim);}
  if(e.leg===1&&H>175)br=cl((H-175)/60,0,.8);
  if(e.leg>1){br=cl((H-(Math.max(0,a-90)+(e.leg===2?lat:0))*k-3)*.07+.5,0,1);}
  if(e.leg===3&&e.agl<6)br=Math.max(.3,Math.min(br,.6));}
 // keep clear: gliders give each other room, and shy off the tug when it is close at the same height
 if(e.st!=='circuit'){const see=(p,R,dy)=>{const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);if(d>R||Math.abs(p.y-P.y)>dy||d<1)return;const b=wrap(Math.atan2(dx,-dz)-e.hdg)/D;if(R>200){if(Math.abs(b)<110)phi=b>0?-40:40;}else if(Math.abs(b)<100){phi=phi>8?phi-18:b>0?-25:35;Vt+=1.5;}};
  for(const o of L)if(o!==e&&up(o))see(o.pos,130,45);if(!tow.st.ent&&tow.st.on&&!tow.g.onG)see(tow.g.pos,220,60);if(!S.onGround&&!S.crashed)see(S.pos,320,60);}
 // ground coming up ahead
 if(e.st!=='circuit'){const f=9,x=P.x+e.vel.x*f,z=P.z+e.vel.z*f;if(sim.relief(x,z)>P.y-70)phi=toPt(e,c.x,c.mid)>0?42:-42;}
 e.phi=phi;e.Vt=Vt;e.brT=br;}
// drag and sink at this speed, bank and airbrake, from the same polar as the glider on the rope
function sinkOf(e,sg){const n=1/Math.max(.5,Math.cos(e.bank*D)),q=.612*sg*e.V*e.V*GL.S,W=e.m*G0,CL=n*W/q,CD=GL.CD0+GL.k*CL*CL+.085*e.br;e.CL=CL;return q*CD/W*e.V;}
function fly(e,dt,i){
 if(e.st==='parked')return;const P=e.pos,sg=S.sig||1;e.t+=dt;e.left-=dt;
 if(e.st==='fall'){e.vel.y=Math.max(-45,e.vel.y-G0*dt);e.bank+=140*dt;e.pitch=Math.max(-70,e.pitch-40*dt);P.addScaledVector(e.vel,dt);const y=sim.relief(P.x,P.z);if(P.y<y+.3){P.y=y+.3;e.vel.set(0,0,0);e.st='parked';e.wreck=1;}return;}
 if(e.roll){const c=line(),fx=Math.sin(e.hdg),fz=-Math.cos(e.hdg),go=Math.max(1,(e.zs-P.z)*c.sg);e.hdg=wrap(e.hdg+cl(wrap(c.h0+c.sg*cl((P.x-c.x)*.04,-.15,.15)-e.hdg),-.25,.25)*Math.min(1,e.V/6)*dt*2);e.V=Math.max(0,e.V-cl(e.V*e.V/2/go,.35,3)*dt);P.x+=fx*e.V*dt;P.z+=fz*e.V*dt;P.y=sim.relief(P.x,P.z)+.8;e.agl=0;e.bank+=((e.V<3?8:0)-e.bank)*dt;e.pitch+=(1-e.pitch)*dt;e.vel.set(fx*e.V,0,fz*e.V);if(e.V<.4){e.st='parked';e.roll=0;e.vel.set(0,0,0);say('landed',e);}return;}
 if((e.k-=dt)<=0){e.k=.05;e.w.copy(sim.windAt(P,S.t+(i+5)*1e-7));think(e,.05);}
 e.bank+=cl((e.phi-e.bank)*1.6,-24,24)*dt;e.br+=cl(e.brT-e.br,-.7*dt,.7*dt);
 const low=e.st==='circuit'&&e.leg===3&&e.agl<5;let vy;
 if(low){e.V=Math.max(18.5,e.V-(.6+e.br*.7)*dt);vy=-Math.max(.4,e.agl*.32);}
 else{e.Vd=cl((e.Vt-e.V)/3,-1.2,1.2);e.V+=e.Vd*dt;vy=e.w.y-sinkOf(e,sg)-e.V*e.Vd/G0;}
 e.vel.y+=(vy-e.vel.y)*Math.min(1,dt/(low?.35:.7));e.hdg=wrap(e.hdg+G0*Math.tan(e.bank*D)/e.V*dt);
 const u=Math.min(1,dt/.5);e.vel.x+=(Math.sin(e.hdg)*e.V+e.w.x-e.vel.x)*u;e.vel.z+=(-Math.cos(e.hdg)*e.V+e.w.z-e.vel.z)*u;P.addScaledVector(e.vel,dt);
 e.pitch+=((Math.asin(cl((e.vel.y-e.w.y)/e.V,-.5,.5))+((e.CL||.7)-GL.CL0)/GL.CLa)/D-e.pitch)*Math.min(1,dt*2);
 const gy=sim.relief(P.x,P.z)+.8;e.agl=P.y-gy;
 if(P.y<=gy){P.y=gy;const c=line();if(e.st==='circuit'&&e.leg===3){e.roll=1;e.zs=c.zt+c.sg*(330-42*(e.slot||0));say('down2',e);}else{e.st='parked';e.vel.set(0,0,0);e.out=1;say('out',e);}}}
const qy=new Q(),qx=new Q(),qz=new Q(),X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),v=new V3(),qi=new Q();
const pose=e=>e.q.copy(qy.setFromAxisAngle(Y,-e.hdg)).multiply(qx.setFromAxisAngle(X,e.pitch*D)).multiply(qz.setFromAxisAngle(Z,-e.bank*D));
const clock=e=>{const b=wrap(Math.atan2(e.pos.x-S.pos.x,-(e.pos.z-S.pos.z))-(S.tel.hdg||0)*D)/D;return(Math.round(b/30)+11)%12+1;};
function step(dt){const ts=tow.st,g=tow.g;
 if(O.on&&ts.on&&ts.rel&&!ts.gl&&!ts.ent&&!ts.noHand&&!g.crashed&&!g.onG&&S.t-ts.rel.t>O.hand)ts.ent=adopt(g);
 if(!L.length){near.e=null;near.d=1e9;ts.hold=0;return;}
 let nd=1e9,ne=null,hold=0;for(let i=0;i<L.length;i++){const e=L[i];fly(e,dt,i);pose(e);const d=e.pos.distanceTo(S.pos);e.d=d;
  if(up(e)){if(d<nd&&Math.abs(e.pos.y-S.pos.y)<400){nd=d;ne=e;}if(!S.onGround&&!e.roll)st.min=Math.min(st.min,d);if(e.st==='circuit'&&e.leg===3)hold=1;}
  if(d<16&&!S.crashed&&e.st!=='fall'){v.copy(S.pos).sub(e.pos).applyQuaternion(qi.copy(e.q).invert());if(Math.abs(v.x)<12.5&&Math.abs(v.y)<1.6&&Math.abs(v.z)<4.5){S.crashed='Hit a glider';if(!S.dmg.wing&&e.vel.distanceTo(S.vel)>10){v.copy(e.pos).sub(S.pos).applyQuaternion(qi.copy(S.q).invert());S.dmg.wing=v.x<0?-1:1;S.dmg.ev.push(['torn',0]);}if(e.agl>2)e.st='fall';}}}
 near.d=nd;near.e=ne;ts.hold=st.hold=hold;if(ts.ent){const e=ts.ent;g.pos.copy(e.pos);g.vel.copy(e.vel);g.q.copy(e.q);g.ctl.br=e.br;g.ctl.y=0;g.agl=e.agl;g.wind.copy(e.w);g.onG=!!e.roll||e.st==='parked';}
 // a warning when one will pass close in the next 20 s
 if((alT-=dt)<=0){alT=.25;if(al&&S.t>al.t+14)al=null;if(!al&&!S.onGround&&S.tel.agl>25)for(const e of L){if(!up(e)||e.roll||e.d>1100)continue;v.copy(e.pos).sub(S.pos);const x=e.vel.x-S.vel.x,y=e.vel.y-S.vel.y,z=e.vel.z-S.vel.z,vv=x*x+y*y+z*z||1,t=cl(-(v.x*x+v.y*y+v.z*z)/vv,0,20);if(Math.hypot(v.x+x*t,v.z+z*t)<110&&Math.abs(v.y+y*t)<45){al={t:S.t};say('near',e);break;}}}}
return{O,L,ev,near,st,up,adopt,clear,tidy,step,clock,line};
}
//TRAFFIC-END
if(typeof module!=='undefined')module.exports=createTraffic;
