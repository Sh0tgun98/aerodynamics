//TOW-START
// Rope, glider, glider pilot, launch signals and engine temperature. No page code, so it runs in Node.
// Call step(dt) once before every sim.step(dt): it reads the tug's state and leaves the rope's pull in S.ext.
function createTow(T,sim){
const V3=T.Vector3,Q=T.Quaternion,S=sim.S,D=Math.PI/180,G0=9.81,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const O={len:55,link:400,hook:'nose',pilot:'club',crew:165,target:610,lapse:0,stuck:0,brakes:0,dead:0}; // rope m, weak link daN, glider hook, glider pilot, crew kg, release height above the field, m
const SKILL={ // tc: how old the picture is that the pilot reacts to, s. wan: how far they wander, m. gain: how firmly they correct. slip: lapses a minute
 instr:{name:'Instructor',tc:.12,wan:.5,gain:1,slip:0,bail:1.0},club:{name:'Club pilot',tc:.22,wan:1.1,gain:.9,slip:.10,bail:1.3},
 early:{name:'Early solo',tc:.38,wan:2.2,gain:.75,slip:.45,bail:2.2}};
const ROPE={N:11,EA:50000,mu:.075,d:.011,cd:1.05,ct:.02,tau:.006,hys:110,sub:8,ring:.35};
// ASK 21: span, area, empty and gross weight, best glide 34 at 48.5 kt, min sink 0.65 m/s and stall 65 km/h are published. The derivatives and inertias are estimates.
const GL={name:'ASK 21',empty:360,gross:600,S:17.95,b:17,c:1.06,CL0:.50,CLa:5.6,CLm:1.38,el:.155,CD0:.01055,k:.0205,I:[950,4100,3400],
 hook:{nose:[0,-.28,-2.45],belly:[0,-.52,-.35]},pts:[[0,-.80,.18,42000,2600],[0,-.74,-1.85,16000,1300],[0,-.30,4.7,9000,500],[-8.45,.42,.3,2500,260],[8.45,.42,.3,2500,260]]};
const N=ROPE.N,P=new Float64Array(3*(N+1)),U=new Float64Array(3*(N+1)),A=new Float64Array(3*(N+1)),nm=new Float64Array(N+1);
const g={pos:new V3(),vel:new V3(),q:new Q(),w:new V3(),m:525,ctl:{p:0,r:0,y:0,br:0},onG:true,ias:0,alpha:0,agl:0,crashed:null,wy:0,wind:new V3(),wL:0,wR:0,wT:0,bank:0,pitch:0};
const st={on:false,tug:true,gl:true,ten:0,tenG:0,peak:0,phase:'slack',t:0,ev:[],up:0,upG:0,snag:-1,off:[0,0],rel:null,wings:0,wag:0,lapse:0,strN:0};
const say=(k,v)=>st.ev.push([k,v,S.t]);
const rnd=(()=>{let s=1;const f=()=>(s=(s*16807)%2147483647)/2147483647;f.seed=v=>{s=v%2147483646+1;for(let i=0;i<5;i++)f();};return f;})();
const hookT=new V3(),hookG=new V3(),ext=[{r:hookT,F:new V3()},{r:new V3(),F:new V3()}],TOWCD=.355,tmp=new V3(),tmp2=new V3();
let trail=[],trT=0,wT=0,per={h:0,d:0,vy:0,dv:0,phi:0},wan={h:0,d:0,th:0,td:0,t:0},ph0=0,I_h=0,rock={},wagl={},bias=[0,0],lap=null,react=null,sepT=0,goal=null,slackT=0,outT=0,liftAv=0,srch=0,relAgl=0;
const L=()=>O.len/N;
function hooks(){hookT.set(0,-.02,5.05).sub(sim.AC.cg);hookG.set(...GL.hook[O.hook]);}
const tugPt=o=>o.copy(hookT).applyQuaternion(S.q).add(S.pos),glPt=o=>o.copy(hookG).applyQuaternion(g.q).add(g.pos);
const ptV=(o,r,q,w,v)=>o.crossVectors(w,r).applyQuaternion(q).add(v);
const fwdOf=(q,o=new V3())=>o.set(0,0,-1).applyQuaternion(q);
// ---------- set up on the ground: glider straight behind the tug, rope snaked on the grass ----------
function place(gap=.82){
 hooks();const f=fwdOf(S.q);f.y=0;f.normalize();const a=tugPt(new V3()),yaw=Math.atan2(-f.x,-f.z);
 g.m=O.dead||GL.empty+O.crew;g.q.setFromAxisAngle(new V3(0,1,0),yaw);const hz=GL.hook[O.hook][2];
 g.pos.copy(a).addScaledVector(f,-(O.len*gap)+hz);
 const h0=relief(g.pos.x,g.pos.z),sl=(relief(g.pos.x+f.x*2,g.pos.z+f.z*2)-relief(g.pos.x-f.x*2,g.pos.z-f.z*2))/4;g.pos.y=h0+.80-.05;g.q.multiply(new Q().setFromAxisAngle(new V3(1,0,0),Math.atan(sl)+.01));
 g.vel.set(0,0,0);g.w.set(0,0,0);Object.assign(g.ctl,{p:0,r:0,y:0,br:0});g.crashed=null;g.onG=true;g.ias=0;g.hdg=-yaw;g.Ia=0;g.beta=0;g.alpha=0;g.bank=0;g.pitch=0;g.agl=0;g.wind.set(0,0,0);
 const b=glPt(new V3()),sx=-f.z,sz=f.x,d=a.distanceTo(b),snake=w=>{let l=0,p=0;for(let i=1;i<=N;i++){const q=Math.sin(i/N*Math.PI*3)*w;l+=Math.hypot(d/N,q-p);p=q;}return l;};let wob=0;while(wob<20&&snake(wob)<O.len*.985)wob+=.1; // enough snake to use up the spare rope
 for(let i=0;i<=N;i++){const k=i/N,s=Math.sin(k*Math.PI*3)*wob,x=a.x+(b.x-a.x)*k+sx*s,z=a.z+(b.z-a.z)*k+sz*s;P[i*3]=x;P[i*3+2]=z;P[i*3+1]=i&&i<N?relief(x,z)+.02:i?b.y:a.y;U[i*3]=U[i*3+1]=U[i*3+2]=0;}
 nm.fill(ROPE.mu*L());nm[0]=nm[N]=ROPE.mu*L()/2+ROPE.ring;
 Object.assign(st,{on:true,tug:true,gl:true,ten:0,tenG:0,peak:0,phase:'slack',t:0,ev:[],up:0,upG:0,snag:-1,rel:null,wings:0,wag:0,lapse:0,off:[0,0],strN:0,brk:0,ropeGone:0,ent:null,noHand:0,hold:0});
 trail=[];for(let i=60;i>=0;i--)trail.push([S.pos.x-f.x*i*2,S.pos.y,S.pos.z-f.z*i*2,Math.atan2(f.x,-f.z),0,0,-1e3]);trT=0;
 per={h:0,d:0,vy:0,dv:0,phi:0};wan={h:0,d:0,th:0,td:0,t:0};I_h=0;rock={};wagl={};lap=null;react=null;sepT=0;goal=null;slackT=0;outT=0;liftAv=0;relAgl=0;
 rnd.seed(1+Math.floor((O.seed??Math.random())*2e9));st.lapAt=O.lapse?150+rnd()*200:null;st.brakeAt=O.brakes?40+rnd()*110:null;st.isStuck=!!O.stuck;st.stuckSaid=0;
 S.ext=ext;loss=0;ext[1].F.set(0,0,0);S.cht=S.cht||0;}
const relief=(x,z)=>sim.relief(x,z),fieldY=()=>sim.relief(0,-20); // heights asked for are above the field, as a glider's altimeter reads them, not above the ground below
// ---------- rope: a chain of weights on springs, run eight times inside each physics step ----------
const a0=new V3(),a1=new V3(),v0=new V3(),v1=new V3(),F0=new V3(),FN=new V3(),wind=new V3();
function rope(dt){
 ext[0].F.set(0,0,0);FN.set(0,0,0);F0.set(0,0,0);if(!st.on||st.ropeGone)return;
 const h=dt/ROPE.sub,l=L(),k=ROPE.EA/l,c=k*ROPE.tau,rho=1.225*(S.sig||1);let taut=0;
 if(st.tug){tugPt(a0);ptV(v0,hookT,S.q,S.w,S.vel);}if(st.gl){glPt(a1);ptV(v1,hookG,g.q,g.w,g.vel);}
 if((wT-=dt)<=0){wT=.05;const m=(N>>1)*3;wind.copy(sim.windAt(tmp.set(P[m],P[m+1],P[m+2]),S.t+1e-7));}
 const gy=[];for(let i=0;i<=N;i++)gy.push(relief(P[i*3],P[i*3+2])+.02);
 for(let s=0;s<ROPE.sub;s++){const tt=s*h;
  if(st.tug){P[0]=a0.x+v0.x*tt;P[1]=a0.y+v0.y*tt;P[2]=a0.z+v0.z*tt;U[0]=v0.x;U[1]=v0.y;U[2]=v0.z;}
  if(st.gl){const j=N*3;P[j]=a1.x+v1.x*tt;P[j+1]=a1.y+v1.y*tt;P[j+2]=a1.z+v1.z*tt;U[j]=v1.x;U[j+1]=v1.y;U[j+2]=v1.z;}
  for(let i=0;i<=N;i++){A[i*3]=0;A[i*3+1]=-G0*nm[i];A[i*3+2]=0;}
  for(let i=0;i<N;i++){const p=i*3,q=p+3;let x=P[q]-P[p],y=P[q+1]-P[p+1],z=P[q+2]-P[p+2];const d=Math.hypot(x,y,z)||1e-6;x/=d;y/=d;z/=d;const e=d-l;
   if(e>0){const f=Math.max(0,k*e+c*((U[q]-U[p])*x+(U[q+1]-U[p+1])*y+(U[q+2]-U[p+2])*z));if(i===N>>1)taut=f;
    A[p]+=f*x;A[p+1]+=f*y;A[p+2]+=f*z;A[q]-=f*x;A[q+1]-=f*y;A[q+2]-=f*z;}
   // air drag, across and along the rope, shared between the two ends
   const wx=(U[p]+U[q])/2-wind.x,wy=(U[p+1]+U[q+1])/2-wind.y,wz=(U[p+2]+U[q+2])/2-wind.z,al=wx*x+wy*y+wz*z,nx=wx-al*x,ny=wy-al*y,nz=wz-al*z,vn=Math.hypot(nx,ny,nz),cn=.25*rho*ROPE.cd*ROPE.d*l*vn,ca=.25*rho*ROPE.ct*Math.PI*ROPE.d*l*Math.abs(al)*al;
   A[p]-=cn*nx+ca*x;A[p+1]-=cn*ny+ca*y;A[p+2]-=cn*nz+ca*z;A[q]-=cn*nx+ca*x;A[q+1]-=cn*ny+ca*y;A[q+2]-=cn*nz+ca*z;}
  if(st.tug){F0.x+=A[0];F0.y+=A[1];F0.z+=A[2];}if(st.gl){FN.x+=A[N*3];FN.y+=A[N*3+1];FN.z+=A[N*3+2];}
  for(let i=st.tug?1:0;i<=(st.gl?N-1:N);i++){if(i===st.snag){U[i*3]=U[i*3+1]=U[i*3+2]=0;continue;}const p=i*3,m=h/nm[i];U[p]+=A[p]*m;U[p+1]+=A[p+1]*m;U[p+2]+=A[p+2]*m;
   if(P[p+1]<gy[i]){P[p+1]=gy[i];if(U[p+1]<0)U[p+1]=0;const v=Math.hypot(U[p],U[p+2]),f=v>0?Math.max(0,1-.6*G0*h/v):0;U[p]*=f;U[p+2]*=f;} // drags on the grass
   P[p]+=U[p]*h;P[p+1]+=U[p+1]*h;P[p+2]+=U[p+2]*h;}
 }
 F0.multiplyScalar(1/ROPE.sub);FN.multiplyScalar(1/ROPE.sub);
 // rope stretch loses energy each cycle. Lumped as one damper between the two aircraft, only while it is tight
 if(st.tug&&st.gl&&taut>1){const u=tmp.subVectors(a1,a0),d=u.length();u.multiplyScalar(1/d);if(d>O.len*.97){const f=cl(ROPE.hys*(tmp2.subVectors(v1,v0).dot(u)),-taut*.8,2500);F0.addScaledVector(u,f);FN.addScaledVector(u,-f);}}
 st.ten=st.tug?F0.length():0;st.tenG=st.gl?FN.length():0;st.peak=Math.max(st.peak,st.ten);
 if(st.tug){ // how far up and across the rope pulls, seen from the tug
  const f=fwdOf(S.q,tmp),hz=Math.hypot(F0.x,F0.z)||1;st.up=Math.atan2(F0.y,hz)/D;ext[0].F.copy(F0);
  if(st.ten>O.link*10){say('link',st.ten);st.tug=false;st.rel=st.rel||{by:'link',t:S.t};ext[0].F.set(0,0,0);}}
 // fences catch a trailing rope
 const FN_=sim.fld().fences;if(st.tug&&!st.gl&&FN_&&st.snag<0&&S.tel.gs>5)for(let i=N;i>N-5;i--){const p=i*3,x=P[p],z=P[p+2],y=P[p+1]-relief(x,z);if(y>1.2)continue;
  for(const [x0,z0,x1,z1,H] of FN_){const Lf=Math.hypot(x1-x0,z1-z0),ex=(x1-x0)/Lf,ez=(z1-z0)/Lf,s=-(x-x0)*ez+(z-z0)*ex,al=(x-x0)*ex+(z-z0)*ez,vs=-U[p]*ez+U[p+2]*ex;if(al<0||al>Lf||y>H||s*(s-vs*dt)>0||Math.abs(vs)<1)continue;st.snag=i;say('fence',0);break;}if(st.snag>=0)break;}
}
// ---------- glider: one rigid body with lumped derivatives, stall, airbrakes and wheels ----------
const Fg=new V3(),Mg=new V3(),vb=new V3(),qi=new Q(),rr=new V3(),vv=new V3(),ff=new V3();let gwT=0;
function glider(dt){
 if(g.crashed)return;qi.copy(g.q).invert();Fg.set(0,-g.m*G0,0);Mg.set(0,0,0);
 if((gwT-=dt)<=0){gwT=1/60;const e=S.t+2e-7,r=tmp.set(7,.4,0).applyQuaternion(g.q);g.wind.copy(sim.windAt(tmp2.copy(g.pos),e));const c=g.wind.y;
  const R=sim.windAt(tmp2.copy(g.pos).add(r),e).y,Lf=sim.windAt(tmp2.copy(g.pos).sub(r),e).y;g.wR=R-c;g.wL=Lf-c;
  // the tug's slipstream and wing wake, sinking behind it
  if(trk&&!S.crashed&&!st.rel){const dy=trk.dy+1.6,dd=trk.d,q=Math.exp(-(dy*dy+dd*dd)/9)*cl((S.tel.ias||0)/20,0,1);st.wake=q;if(q>.03){const a=q*1.5;g.wind.y+=a*Math.sin(S.t*9.1)-q*.8;g.wR+=a*1.2*Math.sin(S.t*7.3);g.wL-=a*1.2*Math.sin(S.t*7.3+.6);}}else st.wake=0;}
 vb.copy(g.vel).sub(g.wind).applyQuaternion(qi);const u=Math.max(.1,-vb.z),V=vb.length(),sig=S.sig||1,qS=.612*sig*V*V*GL.S,al=Math.atan2(-vb.y,u),be=Math.atan2(vb.x,u),c=g.ctl;
 g.ias=V*Math.sqrt(sig);g.alpha=al;g.beta=be;
 if(V>1){let CL=GL.CL0+GL.CLa*al-.18*c.br,as=(GL.CLm-GL.CL0)/GL.CLa,CD=GL.CD0+GL.k*CL*CL+.048*c.br+.35*be*be;g.stall=al>as||al<-.21;
  if(al>as){const x=Math.exp(-(al-as)/.10);CL=GL.CLm*x+(1-x)*.85*Math.cos(al);CD+=(1-x)*1.1*Math.sin(al)**2+.03;}else if(al<-.21){CL=-.68;CD+=Math.sin(al)**2;}
  if(g.agl<12)CD-=GL.k*CL*CL*.45*Math.exp(-Math.max(0,g.agl)/4.5);
  const ux=vb.x/V,uy=vb.y/V,uz=vb.z/V,Lx=qS*CL,Dr=qS*CD,n=Math.hypot(uy,uz)||1;
  ff.set(-Dr*ux,-Dr*uy-Lx*uz/n,-Dr*uz+Lx*uy/n);ff.x-=qS*.38*be;Fg.add(ff.applyQuaternion(g.q));
  const w=g.w,pq=w.x*GL.c/(2*V),pr=w.z*GL.b/(2*V),py=w.y*GL.b/(2*V),dp=c.p*(c.p>0?GL.el:GL.el*1.35),wr=(g.wR-g.wL)/(2*7)*GL.b/(2*V); // gusts that differ from tip to tip roll it
  Mg.set(qS*GL.c*(.075-.62*al-21*pq+1.05*dp-(al>as?(al-as)*1.2:0)),qS*GL.b*(-.075*be-.055*py-CL*.11*pr-.050*c.y*.5+.010*CL*c.r),
   qS*GL.b*(.085*be-.52*(pr-wr)+CL*.24*py-.24*c.r*.33));}
 // wheels, skid and tips
 g.onG=false;const hG=relief(g.pos.x,g.pos.z);g.agl=g.pos.y-hG-.8;
 if(g.agl<7){const f=fwdOf(g.q,tmp);f.y=0;f.normalize();for(const [x,y,z,k,cd] of GL.pts){rr.set(x,y,z);ptV(vv,rr,g.q,g.w,g.vel);rr.applyQuaternion(g.q);const px=g.pos.x+rr.x,pz=g.pos.z+rr.z,pen=relief(px,pz)+.012*Math.sin(px*2.1)*Math.sin(pz*1.3)-g.pos.y-rr.y;if(pen<=0)continue;
   if(pen>.4||z===.18&&vv.y<-5.5){g.crashed='hit the ground';say('gcrash',0);return;}
   const Nn=Math.max(0,k*pen-cd*vv.y),fw=vv.dot(f),lat=vv.x*-f.z+vv.z*f.x,tip=Math.abs(x)>1,tail=z>1;if(!tip)g.onG=true;
   const mf=(tip?.3:tail?.2:.045+.5*(g.wb||0))*Math.tanh(fw/.15),ml=(tip?.3:.6)*Math.tanh(lat/.3);ff.set((-f.x*mf+f.z*ml)*Nn,Nn,(-f.z*mf-f.x*ml)*Nn);Fg.add(ff);Mg.add(rr.cross(ff).applyQuaternion(qi));}
  if(g.onG&&V<9&&!st.rel)Mg.z+=-1400*g.bank*D*2-900*g.w.z;} // the wing runner
 if(st.gl&&st.on){Fg.add(FN);Mg.add(rr.copy(hookG).cross(ff.copy(FN).applyQuaternion(qi)));}
 const [Ix,Iy,Iz]=GL.I,w=g.w,lx=Ix*w.x,ly=Iy*w.y,lz=Iz*w.z;w.x+=(Mg.x-(w.y*lz-w.z*ly))/Ix*dt;w.y+=(Mg.y-(w.z*lx-w.x*lz))/Iy*dt;w.z+=(Mg.z-(w.x*ly-w.y*lx))/Iz*dt;
 const wl=w.length();if(wl>4)w.multiplyScalar(4/wl);
 g.vel.addScaledVector(Fg,dt/g.m);g.pos.addScaledVector(g.vel,dt);const q=g.q,h=.5*dt,{x,y,z,w:o}=q;
 q.x+=h*(o*w.x+y*w.z-z*w.y);q.y+=h*(o*w.y+z*w.x-x*w.z);q.z+=h*(o*w.z+x*w.y-y*w.x);q.w+=h*(-x*w.x-y*w.y-z*w.z);q.normalize();
 g.bank=-Math.asin(cl(2*(q.x*q.y+q.w*q.z),-1,1))/D;fwdOf(q,tmp);g.pitch=Math.asin(cl(tmp.y,-1,1))/D;g.hdg=Math.atan2(tmp.x,-tmp.z);}
// ---------- the pilot in the glider ----------
// Flies the path the tug has already flown, a little above the wake. trk is the glider's place on that path: d metres right of it, dy metres above it
let trk=null;
function follow(dt){
 if((trT-=dt)<=0){trT=.2;const f=fwdOf(S.q),h=Math.atan2(S.vel.length()>3?S.vel.x:f.x,S.vel.length()>3?-S.vel.z:-f.z),b=trail[trail.length-1],r=b[6]>0?wrap(h-b[3])/(S.t-b[6]||1):0;trail.push([S.pos.x,S.pos.y,S.pos.z,h,b[4]+(r-b[4])*.35,S.vel.y,S.t]);if(trail.length>90)trail.shift();}
 let bi=1,bd=1e9;for(let i=1;i<trail.length;i++){const a=trail[i],d=(a[0]-g.pos.x)**2+(a[2]-g.pos.z)**2;if(d<bd){bd=d;bi=i;}}
 const a=trail[bi-1],b=trail[bi],n=trail[Math.min(trail.length-1,bi+1)],h=b[3],fx=Math.sin(h),fz=-Math.cos(h),dx=g.pos.x-b[0],dz=g.pos.z-b[2],al=dx*fx+dz*fz,sl=(n[1]-a[1])/Math.max(1,Math.hypot(n[0]-a[0],n[2]-a[2]));
 trk={d:-dx*fz+dz*fx,dy:g.pos.y-(b[1]+al*sl),h,r:b[4],vy:b[5],sl};}
function setBank(c,phi,dt,k=1){const e=phi-g.bank;c.r=cl(e*.055*k+g.w.z*.9,-1,1);}
function pilot(dt){
 const c=g.ctl,sk=SKILL[O.pilot]||SKILL.club;if(g.crashed)return;follow(dt);
 if(O.dead){c.p=c.r=c.y=0;return;}
 const V=Math.max(12,g.ias),qS=.612*(S.sig||1)*V*V*GL.S,on=st.gl&&!st.rel;let ay=0,phi=0;
 if(on){
  // where they mean to be: just above the wake, wandering a bit
  if((wan.t-=dt)<=0){wan.t=3+rnd()*4;wan.th=(rnd()-.5)*2*sk.wan;wan.td=(rnd()-.5)*2.4*sk.wan;}wan.h+=(wan.th-wan.h)*dt*.5;wan.d+=(wan.td-wan.d)*dt*.5;
  let off=2.6+wan.h,sd=wan.d;if(st.phase==='stuck'){sd=-11;off=3.5;}
  let dyT=trk.dy-off;if(S.tel.agl<4)dyT=Math.max(g.agl-1.7,-2); // the glider flies first: hold it low until the tug is away
  const k=Math.min(1,dt/sk.tc);per.h+=(dyT-per.h)*k;per.d+=(trk.d-sd-per.d)*k;const rv=g.vel.y-(S.tel.agl<4?0:trk.vy);per.vy+=(rv-per.vy)*k;const dv=g.vel.x*Math.cos(trk.h)+g.vel.z*Math.sin(trk.h);per.dv+=(dv-per.dv)*k;
  I_h=cl(I_h+per.h*dt*.05,-1.5,1.5);ay=((cl(-per.h*.42,-1.6,1.6)-per.vy)*1.25-I_h)*sk.gain;
  const ff_=Math.atan(V*trk.r/G0)/D,lim=g.agl<8?5:32;phi=cl(ff_*.95+cl(-per.d*1.15-per.dv*3.4,-16,16)*sk.gain,-lim,lim);if(st.phase==='stuck'&&Math.abs(per.d)<4){phi+=14*Math.sin(S.t*3.2);}
  if(st.phase==='slack'){c.p=.1;c.r=cl(-g.bank*.05,-1,1);c.y=0;g.wb=st.ten<120?1:0;return;}g.wb=0;
  // a lapse: eyes in the cockpit, and the stick comes back
  if(!lap&&!st.stuckSaid&&g.agl>60&&(!O.noSlip&&rnd()<sk.slip/60*dt&&S.t>(st.lapNo||0)||st.lapAt&&g.agl>st.lapAt)){const big=!!st.lapAt;st.lapAt=null;lap={t:big?(O.lapT||8):1.1+rnd()*1.2,p:big?(O.lapP||.75):.2+rnd()*.25,big};st.lapNo=S.t+25;}
  if(lap){lap.t-=dt;st.lapse=1;if(lap.t<=0){lap=null;st.lapse=0;}}
  // out of position and losing it: a sharp pilot lets go
  const ang=Math.asin(cl((g.pos.y-S.pos.y)/O.len,-1,1))/D;st.high=ang;if(!lap&&g.agl>25&&(ang>26||Math.abs(trk.d)>26))sepT+=dt;else sepT=Math.max(0,sepT-dt);if(sepT>sk.bail&&!st.isStuck)release('gl','lost it');
 }else if(g.onG||g.agl<1){c.p=.15;phi=0;g.wb=.5;c.br=1;}
 else free(dt);
 if(!on&&!g.onG&&g.agl>=1){phi=goal?goal.phi:0;ay=goal?goal.ay:0;}
 const nz=cl(1+ay/G0,.45,1.9)/Math.max(.5,Math.cos(g.bank*D)),CLw=cl(nz*g.m*G0*Math.cos((g.pitch||0)*D)/qS,-.3,GL.CLm*.93),aw=(CLw-GL.CL0)/GL.CLa,hk=on?(-GL.hook[O.hook][1]*st.tenG)/(qS*GL.c)*.9:0; // he holds against the pull of a belly hook
 let p=(.62*aw-.075-hk)/(1.05*GL.el*.93)+(aw-g.alpha)*8+(g.Ia=cl((g.Ia||0)+(lap||g.onG?0:(aw-g.alpha)*dt*7),-.5,.5))-(g.w.x-G0/V*(nz-Math.cos(g.bank*D)))*2.4;if(lap)p=Math.max(p*.15,0)+lap.p;const s=Math.min(1,dt*9);c.p+=(cl(p,-1,1)-c.p)*s;
 setBank(c,phi,dt);c.y=cl(g.onG?-(wrap(g.hdg-trk.h)*2.2+trk.d*.05)+g.w.y*1.2:g.beta*6+c.r*.35,-1,1);
 if(st.brk>0){c.br=Math.min(.75,c.br+dt*.8);}else if(on)c.br=Math.max(0,c.br-dt*1.2);}
// after release: clear to the right, then go and work the best lift nearby
function free(dt){const c=g.ctl;goal=goal||{phi:35,ay:0,t:0,c:null};goal.t+=dt;c.br=0;const Vt=goal.t<4?30:23;let phi=35;
 if(goal.t>7){if((srch-=dt)<=0){srch=1;let b=null,bs=-1;for(const q of sim.cellsNear(g.pos.x,g.pos.z,S.t,1,g.agl)){const d=Math.hypot(q.x-g.pos.x,q.z-g.pos.z),s=q.s*Math.exp(-d/700)*(goal.c&&q.id===goal.c.id?1.4:1);if(s>bs){bs=s;b=q;}}goal.c=(S.wind.therm||0)>0?b:null;}
  const q=goal.c;if(q&&g.agl>90){const dx=q.x-g.pos.x,dz=q.z-g.pos.z,d=Math.hypot(dx,dz),r=62;if(d>r*2.2){phi=cl(wrap(Math.atan2(dx,-dz)-g.hdg)/D*1.4,-32,32);}else{const s=goal.sd||(goal.sd=1),tang=Math.atan2(dx,-dz)-s*Math.PI/2+s*cl((d-r)/r,-.6,.9);phi=cl(s*37+wrap(tang-g.hdg)/D*.9,-50,50);}}
  else phi=0;}
 goal.phi=phi;const e=g.ias-Vt;goal.th=cl((e*1.6)-3.5,-14,10);goal.ay=cl(((V=>V*Math.tan(goal.th*D))(g.ias)-(g.vel.y-g.wind.y))*.6,-3.5,3.5);
 if(g.agl<25)goal.ay=cl((-Math.max(.25,g.agl*.09)-g.vel.y)*1.4,-3,4);}
// ---------- letting go ----------
function release(by,why){if(!st.on)return false;
 if(by==='tug'){if(!st.tug)return false;st.tug=false;const live=st.gl&&!st.rel;say('tugrel',live?1:0);ext[0].F.set(0,0,0);st.ten=0;if(!st.rel)st.rel=mk('tug',why);if(live)react={t:.8,k:'drop'};return true;}
 if(!st.gl)return false;st.gl=false;if(!st.rel)st.rel=mk('gl',why);say('glrel',why||'');relAgl=g.agl;return true;}
const mk=(by,why)=>({by,why,t:S.t,h:g.pos.y,agl:g.agl,aal:g.pos.y-.8-fieldY(),x:g.pos.x,z:g.pos.z,lift:g.wind.y,liftAv,gmax:g.pos.y});
// ---------- signals: rocking the wings and waggling the rudder are read from what the tug is really doing ----------
function signals(dt){const b=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))/D,y=S.ctl.y,air=S.tel.agl>8;
 // counts swings bigger than amp either way inside the last win seconds
 const osc=(o,v,amp,win)=>{if(o.lo===undefined){o.lo=o.hi=v;o.d=0;o.f=[];}o.lo=Math.min(o.lo,v);o.hi=Math.max(o.hi,v);if(o.d<=0&&v>o.lo+amp){o.d=1;o.hi=v;o.f.push(S.t);}else if(o.d>=0&&v<o.hi-amp){o.d=-1;o.lo=v;o.f.push(S.t);}while(o.f.length&&S.t-o.f[0]>win)o.f.shift();return o.f.length;};
 if(air&&st.gl&&st.tug&&st.phase!=='slack'){
  if(osc(rock,b,13,4.2)>=3&&!react){react={t:.9+rnd()*(O.pilot==='early'?1.4:.6),k:'rock'};rock={};say('rock',0);}
  if(osc(wagl,y,.55,3.2)>=3&&!react){react={t:1.1+rnd()*.8,k:'wag'};wagl={};say('wag',0);}}
 if(react&&(react.t-=dt)<=0){const k=react.k;react=null;if(k==='drop')release('gl','tug let go');else if(k==='rock'){if(st.isStuck)stuck();else release('gl','wing rock');}else{if(st.brk){st.brk=0;say('brkfix',0);}else say('brkok',0);}}}
function stuck(){if(st.phase!=='stuck'){st.phase='stuck';st.stuckSaid=S.t;say('stuck',0);}}
// ---------- the launch, from slack rope to the top ----------
function launch(dt){st.t+=dt;const ds=tugPt(a0).distanceTo(glPt(a1));st.gap=ds;
 if(st.phase==='slack'){if(S.thr>.6&&S.tel.gs>1&&!st.early&&ds<O.len*.97){st.early=1;}
  if(ds>O.len*.985&&st.ten>70){if(!st.took){st.took=1;st.snatch=Math.hypot(S.vel.x-g.vel.x,S.vel.z-g.vel.z);say('taut',st.snatch);}slackT+=dt;}
  if(slackT>.5&&!st.hold||g.vel.length()>(st.hold?4:1.5)){st.phase='roll';st.t0=S.t;if(st.hold)st.early=1;say('allout',0);}return;}
 if(st.phase==='roll'){if(!g.onG&&!st.gup&&g.agl>.4){st.gup=S.t;say('gup',0);}if(S.tel.agl>15){st.phase='tow';say('climb',0);}return;}
 if(st.phase==='tow'||st.phase==='stuck'){liftAv+=(g.wind.y-liftAv)*Math.min(1,dt/4);st.liftAv=liftAv;
  if(st.brakeAt&&g.agl>st.brakeAt){st.brakeAt=null;st.brk=1;say('brk',0);}
  if(st.phase==='tow'&&st.gl&&st.tug&&!O.noAuto&&O.target){const h=g.pos.y-.8-fieldY(),w=S.wind.therm||0,good=liftAv>.35+.35*w;if((h>O.target||h>O.target-60&&good)&&g.agl>90){if(st.isStuck)stuck();else if(!st.wantT){st.wantT=S.t+1.2;}else if(S.t>st.wantT)release('gl',good?'found lift':'height');}else st.wantT=0;}}
 if(st.rel&&!g.crashed){st.rel.gmax=Math.max(st.rel.gmax,g.pos.y);}}
// the wash of rope and glider on the ground: once the tug has let go, the rope belongs to the glider or falls away
function after(){if(!st.tug&&!st.gl&&!st.ropeGone){let low=0;for(let i=0;i<=N;i++)if(P[i*3+1]-relief(P[i*3],P[i*3+2])<.2)low++;if(low>N-1)st.ropeGone=1;}}
// ---------- cylinder head temperature, deg C ----------
// Two published anchors: about 200 in a normal tow and never above 260 (Darling Downs Pawnee notes), and no more than 28 C (50 F) a minute of cooling (Lycoming). The heat balance between them is an estimate
const PK=1;
const CHT={max:260,warn:235,cool:28,low:170};
function engine(dt){const oat=sim.CFG.temp-.0065*S.pos.y,E=sim.AC.E;if(!S.cht)S.cht=oat+110;const w=S.rpm/E.rpm,on=!S.engineOut&&S.rpm>300,p=on?cl(Math.pow(w,1.2)*(sim.AC.thrIdle+(1-sim.AC.thrIdle)*S.thrEff),0,1.1):0;st.pow=p;
 const v=Math.hypot(S.tel.ias||0,8+10*w*(S.thrEff||0)),cool=.0055*Math.pow(v/33,.35),heat=.0055*(24+195*Math.pow(p,.8))*(on?1:0),d=heat-cool*(S.cht-oat);S.cht+=d*dt;st.dT=(st.dT||0)+(d*60-(st.dT||0))*Math.min(1,dt/2.5);
 const fast=Math.max(0,-st.dT-CHT.cool);if(S.cht>110&&fast>0){S.shock=(S.shock||0)+fast*dt/60;st.shockNow=1;}else st.shockNow=0;if(S.cht>CHT.max)S.cook=(S.cook||0)+(S.cht-CHT.max)*dt/60;st.chtMax=Math.max(st.chtMax||0,S.cht);
 const wear=(S.shock||0)/45+(S.cook||0)/25;S.pk=PK*(wear>1?Math.max(.72,1-.14*Math.min(2,wear-.4)):1);if(wear>1&&!S.cracked){S.cracked=1;say('crack',0);}st.wear=wear;}
// ---------- tow loss: with rope and glider alone the tug climbs about 700 fpm, against a measured 500 or so.
// The difference is put back as drag on the tug (N per (m/s)^2), only while a glider is being towed in the air.
let loss=0;
function towLoss(dt){const on=st.tug&&st.gl&&!st.rel&&!st.ropeGone&&!S.onGround&&!O.dead&&S.tel.agl>3;loss=cl(loss+(on?dt/4:-dt/2),0,1);const V=S.vel.length();ext[1].F.copy(S.vel).multiplyScalar(V>1?-TOWCD*loss*(S.tel.ias||0)**2/V:0);}
function step(dt){engine(dt);if(!st.on||sim.CFG.plane!=='paw')return;hooks();rope(dt);towLoss(dt);if(!st.ent){pilot(dt);glider(dt);}signals(dt);launch(dt);after();}
return{O,SKILL,ROPE,GL,CHT,g,st,P,U,N,place,step,release,stuck,off(){st.on=false;st.ent=null;S.ext=null;},trk:()=>trk,lap:()=>lap};
}
//TOW-END
if(typeof module!=='undefined')module.exports=createTow;
