// ---------- Air Tractor AT-802F: shape measured off the maker's three-view (z=0 is the wing leading edge, y=0 about the CG). Yellow and blue as many of them are; made-up registration, no logos ----------
const ATSI=[[0,0],[40,14],[60,40],[80,72],[100,104],[120,136],[140,166],[160,194],[180,220],[200,244],[220,266],[240,286],[260,304]],APN={w:1.10,h:0.42,top:1.215,z:1.74,X:x=>(x+0.55)/1.10*1650,Y:y=>(1.215-y)/0.42*630};
const N44=[[0,0],[.0125,.0307],[.05,.0574],[.1,.0784],[.2,.1025],[.3,.1125],[.4,.1080],[.55,.0915],[.70,.0650]],N44b=[[.70,-.0190],[.5,-.0245],[.3,-.0355],[.15,-.0390],[.05,-.0300],[.0125,-.0190]]; // NACA 4415 back to the flap hinge
let at8Tex=null;
function at8Textures(){if(at8Tex)return at8Tex;const blue='#1f4695';
 const side=dir=>canvasTex(2048,420,(g,W,H)=>{const z0=-2.72,z1=7.5,sx=W/(z1-z0),y1=1.25,sy=H/2.0,X=z=>dir>0?(z1-z)*sx:(z-z0)*sx,Y=y=>(y1-y)*sy,poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([z,y],i)=>i?g.lineTo(X(z),Y(y)):g.moveTo(X(z),Y(y)));g.fill();};
  poly([[-2.0,.22],[-.5,.32],[1.5,.52],[4.2,.70],[5.9,.84],[7.5,.90],[7.5,.10],[5.9,.10],[4.2,.12],[1.5,.10],[-.5,.10],[-2.0,.06]],blue);poly([[-2.0,.045],[-.5,.08],[1.5,.075],[4.2,.095],[5.9,.075],[5.9,.05],[4.2,.065],[1.5,.045],[-.5,.05],[-2.0,.02]],'#ffffff');
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font=`900 ${.36*sy}px "Gill Sans","Trebuchet MS",Arial,sans-serif`;g.save();g.translate(X(4.75),Y(.46));g.scale(sx/sy,1);g.fillText('FBT',0,0);g.restore();
  g.fillStyle='#22262b';g.font=`800 ${.10*sy}px Arial, sans-serif`;g.save();g.translate(X(2.75),Y(-.02));g.scale(sx/sy,1);g.fillText('RESCUE',0,0);g.restore();});
 return at8Tex={R:side(1),L:side(-1),panel:agPanel(PN8)};}
function at8Model({add,part,piv,tube,blade,A,E}){
 const Y=0xf4b81c,BL=0x1f4695,WH=0xf5f5f2,GY=0xd8a216,BK=0x1c1f22,tx=at8Textures(),dih=3.3*D,wy=-0.475;gauges=[];
 // stations: z, top, crown half width, crown drop, sill half width and height, side half width and height, bottom
 const F=[[-2.72,.27,.14,.03,.27,.14,.32,.02,-.20],[-2.50,.42,.22,.05,.37,.20,.41,.02,-.38],[-1.5,.64,.27,.06,.48,.34,.55,.08,-.54],[-.57,.85,.33,.08,.58,.52,.68,.14,-.66],[.35,1.0,.36,.09,.64,.62,.73,.18,-.66],[1.0,1.12,.36,.09,.65,.70,.73,.22,-.65],
  [1.30,1.16,.34,.09,.65,.74,.73,.24,-.645],[1.80,1.60,.27,.07,.62,.76,.71,.26,-.60],[2.15,1.755,.27,.07,.59,.77,.69,.28,-.57],[2.95,1.71,.25,.07,.53,.77,.62,.30,-.47],[3.62,1.50,.21,.07,.46,.77,.54,.31,-.38],[4.17,1.20,.16,.05,.39,.76,.47,.32,-.31],[4.49,.93,.12,.03,.34,.74,.42,.32,-.27],[5.53,.84,.07,.03,.20,.70,.27,.36,-.14],[6.62,.78,.025,.01,.05,.66,.09,.38,.02],[7.05,.70,.012,.01,.02,.60,.025,.38,.10]];
 const ring=([z,t,wt,a,wm,m,w,h,bo])=>{const q=[[0,t],[wt*.6,t-a*.25],[wt,t-a],[wm,m],[w,h],[w,(h+bo)/2],[w*.98,bo+.10],[w*.80,bo]],f=([x,y])=>[x,y,z];return[...q.map(f),f([0,bo]),...q.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map(ring),band=j=>j<8?j:15-j,glass=(i,b)=>i===6?b<=2:(i>=7&&i<=9)&&b===2;
 const paint=(i,b)=>i>=1&&i<=2&&b<=1?BK:Y,sk=add(loftTris(rings,(i,j)=>glass(i,band(j))?null:paint(i,band(j))));acInAdd(new THREE.Mesh(sk.geometry,innerM));
 acInAdd(soup(loftTris(rings,(i,j)=>glass(i,band(j))?0xffffff:null,false),glassM));
 for(const s of[1,-1]){const P=[],U=[],z0=-2.72,z1=7.5,v=y=>1-(1.25-y)/2.0,u=z=>s>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0); // side paint follows the skin
  for(let i=0;i<F.length-1;i++)for(const b of[3,4,5,6]){const q=[rings[i][b],rings[i][b+1],rings[i+1][b+1],rings[i+1][b]].map(([x,y,z])=>[s*(x+.005),y,z]);for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){P.push(...q[k]);U.push(u(q[k][2]),v(q[k][1]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();acInAdd(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:s>0?tx.R:tx.L,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}
 // cockpit frames, hopper lid, beacon, aerial
 const R=(i,j)=>rings[i][j],fy=mat.at8y=mat.at8y||M(Y);for(const [a,b] of[[2,3],[14,13]]){tube(R(6,b),R(7,a),.015,fy);for(let i=7;i<10;i++){tube(R(i,a),R(i+1,a),.018,fy);tube(R(i,b),R(i+1,b),.018,fy);}for(const i of[7,9,10])tube(R(i,a),R(i,b),.014,fy);tube(R(6,b),R(7,b),.018,fy);}
 tube(R(6,2),R(7,2),.014,fy);tube(R(6,14),R(7,14),.014,fy);tube(R(7,2),R(7,14),.013,fy);
 {const o=new THREE.Mesh(new THREE.CylinderGeometry(.27,.28,.04,18),fy);o.position.set(0,1.08,.55);o.rotation.x=.17;o.castShadow=true;acInAdd(o);const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.10,10),mat.red);b.position.set(0,2.62,6.45);acInAdd(b);tube([0,1.78,2.4],[.03,2.05,2.55],.007,mat.dark);tube([0,1.73,2.0],[0,2.60,6.4],.004,mat.metal);}
 // intake under the chin, oil cooler, exhaust stacks, spinner side
 part(.40,.10,.05,mat.dark,0,-.13,-2.73);{const o=add(loftTris([[-1.55,.0],[-1.25,.15],[-.85,.16],[-.65,.02]].map(([z,h])=>[[-.24,-.50+(z+1.5)*-.13,z],[.24,-.50+(z+1.5)*-.13,z],[.2,-.54+(z+1.5)*-.13-h,z],[-.2,-.54+(z+1.5)*-.13-h,z]]),()=>Y));o.castShadow=true;}part(.36,.10,.02,mat.dark,0,-.60,-1.22);
 for(const s of[-1,1]){tube([s*.40,.12,-2.18],[s*.60,.10,-2.10],.085,mat.metal);tube([s*.60,.10,-2.10],[s*.66,.09,-1.86],.085,mat.metal);const o=new THREE.Mesh(new THREE.CircleGeometry(.075,12),mat.dark);o.position.set(s*.665,.09,-1.835);acInAdd(o);}
 // fire gate box: a fat belly fairing, doors along the bottom
 {const sec=[[-.42,.06,-.62],[-.20,.42,-.84],[.10,.52,-.98],[1.35,.52,-1.02],[1.85,.44,-.90],[2.30,.10,-.60]];add(loftTris(sec.map(([z,w,b])=>[[-w*1.15,-.56,z],[w*1.15,-.56,z],[w*1.05,(b-.56)/2-.04,z],[w*.7,b+.03,z],[0,b,z],[-w*.7,b+.03,z],[-w*1.05,(b-.56)/2-.04,z]]),()=>WH));for(const s of[-1,1])part(.34,.015,1.15,mat.dark,s*.18,-1.012,.72);}
 // wings: constant chord, 2.5 degrees of washout, squared tips
 const cr=2.068,b2=9.03,cc=.76,x0=.70,tip=8.66,sec=(x,le,k,wash,aft=cc*cr)=>[...N44,...N44b].map(([u,v])=>{const z=le+u/.70*(aft-le);return[x,v*cr*k+(z-.5)*Math.tan(wash*D),z];}),ws=x=>2.5*Math.abs(x)/b2;
 for(const s of[-1,1]){const pd=piv(0,wy,0),pin=new THREE.Group();pd.rotation.z=s*dih;pd.add(pin);pin.rotation.x=1.9*D;if(s<0)wingL=pd;else wingR=pd;
  const q=[[x0,0,1],[1.25,0,1],[3,0,1],[5.05,0,1],[7.9,0,1],[8.25,0,1],[tip,0,1],[8.86,.10,.82],[8.98,.24,.60],[b2,.42,.35]];
  add(loftTris(q.map(([x,l,k])=>sec(s*x,l,k,ws(x))),i=>i===4?BL:i>=6?WH:Y),pin);
  for(let x=1.3;x<7.8;x+=.65)add(loftTris([sec(s*(x-.008),0,1.012,ws(x)),sec(s*(x+.008),0,1.012,ws(x))],()=>GY),pin);
  part(.55,.014,1.3,mat.dark,s*1.0,.235,.85,pin);
  add(plate([[tip,cc*cr],[tip,cr],[8.95,cr],[b2,1.75],[b2,cc*cr]],.05,(x,z,t)=>[s*x,.03+t+(z-.5)*Math.tan(ws(x)*D),z],WH),pin);
  const surf=(ya,yb,col)=>{const yh=x=>.045+(cc*cr-.5)*Math.tan(ws(x)*D),o=piv(s*ya,yh(ya),cc*cr,pin),h=new THREE.Group();o.add(h);const r=(x,d)=>[[x,d+.085,.0],[x,d-.075,.0],[x,d-.012,cr*(1-cc)*.98],[x,d+.004,cr*(1-cc)*.98]];add(loftTris([r(0,0),r(s*(yb-ya),yh(yb)-yh(ya))],()=>col),h);return h;};
  const fl=surf(.74,5.02,Y),ai=surf(5.05,tip-.01,Y);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  for(const x of[1.6,3.3,4.9,6.2,8.1])part(.03,.09,.34,mat.metal,s*x,-.10,1.55,pin);
  // root fairing
  add(loftTris([[-.16,.02],[.2,.26],[1.1,.24],[2.4,.03]].map(([z,h])=>[[s*.66,-.42+h,z],[s*.86,-.44+h*.35,z],[s*.86,-.56,z],[s*.66,-.66,z]]),()=>Y));
  // sprung main leg, big low-pressure tyre
  const gp=piv(s*.60,-.62,-.12),gi=new THREE.Group();gi.position.set(-s*.60,.62,.12);gp.add(gi);if(s<0)legL=gp;else legR=gp;const L=(x,y,c,t)=>[[x-t,y,-.20-c],[x+t,y,-.20-c],[x+t,y,-.20+c],[x-t,y,-.20+c]];
  add(loftTris([L(s*.58,-.60,.13,.035),L(s*.95,-1.15,.105,.030),L(s*1.33,-1.63,.085,.026)],()=>WH),gi);
  const cyl=(rr,w,m,x)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,24),m);o.rotation.z=Math.PI/2;o.position.set(s*x,-1.64,-.23);o.castShadow=true;gi.add(o);};cyl(.41,.17,mat.tyre,1.524);cyl(.365,.28,mat.tyre,1.524);cyl(.17,.285,mat.white,1.524);cyl(.06,.30,mat.metal,1.524);cyl(.13,.06,mat.dark,1.36);
  // tailplane, braced from below
  add(plate([[.05,5.88],[2.85,5.88],[3.0,6.02],[3.0,6.53],[.05,6.53]],.10,(x,z,t)=>[s*x,.68+t*(1-Math.max(0,z-6.2)*.8),z],Y));tube([s*1.75,.63,6.22],[s*.12,.08,6.15],.026,fy);tube([s*1.75,.63,6.42],[s*.12,.08,6.35],.022,fy);}
 elev=piv(0,.68,6.54);for(const s of[-1,1])add(plate([[.12,.005],[3.0,.005],[3.0,.45],[.26,.45]],.055,(x,z,t)=>[s*x,t*(1-z),z],BL),elev);
 const zy=(z,y,t)=>[t,y,z];add(plate([[5.50,.80],[6.06,2.20],[6.20,2.41],[6.62,2.52],[6.62,.60],[5.9,.66]],.10,zy,Y));add(plate([[5.95,.72],[6.62,1.42],[6.62,.60],[6.0,.62]],.108,zy,BL));
 rud=piv(0,0,6.63);add(plate([[0,1.45],[0,2.53],[.32,2.50],[.55,2.42],[.70,1.45]],.07,zy,WH),rud);add(plate([[0,.20],[0,1.45],[.70,1.45],[.86,.28]],.072,zy,BL),rud);
 // tail spring and lockable tailwheel
 for(const o of[-.03,.03])tube([o,-.06,6.15],[o*.4,-.30,6.72],.026,mat.dark);tw=piv(0,-.32,6.74);{const r=.222,o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.13,18),mat.tyre),h=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.14,14),mat.white);for(const m of[o,h]){m.rotation.z=Math.PI/2;m.position.set(0,-.358,.24);m.castShadow=true;tw.add(m);}for(const s of[-1,1])tube([s*.09,-.02,0],[s*.09,-.358,.24],.022,mat.metal,tw);part(.20,.05,.10,mat.metal,0,-.02,0,tw);}
 // five broad blades and a long spinner; the shaft points down a few degrees
 prop=piv(0,.15,-2.87);prop.rotation.x=-4.5*D;{const sp=new THREE.Mesh(new THREE.ConeGeometry(.225,.50,20),mat.white);sp.rotation.x=-Math.PI/2;sp.position.z=-.17;prop.add(sp);const c=new THREE.Mesh(new THREE.CylinderGeometry(.225,.225,.12,20),mat.white);c.rotation.x=Math.PI/2;c.position.z=.13;prop.add(c);}
 blades=new THREE.Group();prop.add(blades);const Rp=E.D/2;for(let i=0;i<5;i++){const b=new THREE.Group();b.rotation.z=i*2*Math.PI/5;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);add(loftTris([q(.16,.06,.05,1.1),q(.42,.10,.028,.85),q(Rp*.6,.135,.016,.5),q(Rp*.88,.115,.010,.36),q(Rp*.92,.110,.010,.35),q(Rp,.07,.006,.32)],k=>k<3?0x22262b:k===3?0xf5f5f2:0xc8232c),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,36),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 agCockpit({add,tube},A,rings,PN8,tx.panel);
}
// ---------- instrument panel and cockpit shared by the three turbine aircraft ----------
const PN8={top:1.215,z:1.74,fl:-.42,as:[107,162,222,91,142],tq:[5000,1000,'TORQUE',4170,[0,3770]],np:[2000,500,'PROP',1700,[1200,1600]],fu:1200,tag:['ZK-FBT','FLAPS 142 MPH MAX','OVER 12,500 LB: 167 MPH MAX','SPINS PROHIBITED']};
const agPanel=q=>canvasTex(1650,630,(g,W,H)=>{g.fillStyle='#1b1e22';g.fillRect(0,0,W,H);const X=APN.X,Y=APN.Y,k=1500;g.textAlign='center';g.textBaseline='middle';
  const T=(s,x,y,px,c='#e9e6da')=>{g.fillStyle=c;g.font=`800 ${px}px Arial, sans-serif`;g.fillText(s,x,y);};
  const dial=(x,y,r)=>{const cx=X(x),cy=Y(y),R=r*k;g.fillStyle='#6b7178';g.beginPath();g.arc(cx,cy,R*1.07,0,7);g.fill();g.fillStyle='#07090b';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
   return{cx,cy,R,at:(a,q)=>[cx+Math.sin(a*D)*R*q,cy-Math.cos(a*D)*R*q],tick(a,q0,q1,w,c='#e9e6da'){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...this.at(a,q0));g.lineTo(...this.at(a,q1));g.stroke();},arc(a0,a1,c,q=.95){g.strokeStyle=c;g.lineWidth=R*.07;g.beginPath();g.arc(cx,cy,R*q,(a0-90)*D,(a1-90)*D);g.stroke();}};};
  const as=v=>lerpTab(ATSI,v);let d=dial(-.40,1.10,.072);d.arc(as(q.as[0]),as(q.as[1]),'#3aa35a');if(q.as[2]>q.as[1])d.arc(as(q.as[1]),as(q.as[2]),'#d8b53a');d.arc(as(q.as[3]),as(q.as[4]),'#f2f0e6',.86);for(let v=40;v<=260;v+=10)d.tick(as(v),.72,.82,v%20?2:4);d.tick(as(q.as[2]),.66,1,7,'#e0392b');d.tick(as(q.as[1]),.66,1,5,'#f0d040');for(let v=40;v<=260;v+=20)T(v,...d.at(as(v),.56),20);T('MPH',d.cx,d.cy+d.R*.72,17);
  d=dial(-.235,1.10,.072);for(let v=0;v<50;v++)d.tick(v*7.2,v%5?.85:.76,.93,v%5?1.5:4);for(let v=0;v<10;v++)T(v,...d.at(v*36,.62),30);T('ALT',d.cx,d.cy-d.R*.3,17);
  // engine column: torque, prop rpm, gas generator, turbine temperature
  const e=(x,y,r,max,step,lab,red,gr,div=1)=>{const c=dial(x,y,r),A=v=>-130+260*v/max;if(gr)c.arc(A(gr[0]),A(gr[1]),'#3aa35a');for(let v=0;v<=max+1e-6;v+=step){c.tick(A(v),.74,.9,3);T(+(v/div).toFixed(1),...c.at(A(v),.56),r>.05?20:15);}c.tick(A(red),.62,1,6,'#e0392b');T(lab,c.cx,c.cy+c.R*.55,r>.05?16:13);};
  e(.235,1.10,.066,...q.tq,1000);e(.385,1.10,.066,...q.np,100);e(.20,.945,.046,110,20,'NG %',104,[56,104]);e(.31,.945,.046,1000,200,'ITT C',800,[400,800],100);e(.42,.945,.046,q.fu,q.fu/4,'FUEL L',0);
  // gate computer: screen, coverage switch, arm lights
  g.fillStyle='#0a0c0e';g.fillRect(X(-.095)-6,Y(1.175)-6,.20*k+12,.135*k+12);g.fillStyle='#39424a';g.fillRect(X(-.095),Y(.995),.20*k,.12*k);T('FIRE GATE',X(.005),Y(.975),18);T('COVERAGE',X(-.045),Y(.945),13);T('LITRES',X(.055),Y(.945),13);g.fillStyle='#3adf6b';g.beginPath();g.arc(X(.005),Y(.90),9,0,7);g.fill();T('ARMED',X(.005),Y(.88),13);
  g.fillStyle='#e8e4d4';g.fillRect(X(-.3175)-90,Y(.985)-15,180,30);g.fillStyle='#1b1e21';g.fillRect(X(-.3175)-17,Y(.985)-15,3,30);g.fillRect(X(-.3175)+14,Y(.985)-15,3,30);
  const tag=(s,x,y,w)=>{g.fillStyle='#0c0e10';g.fillRect(X(x)-w/2,Y(y)-13,w,26);T(s,X(x),Y(y),15);};q.tag.forEach((t,i)=>tag(t,-.3175,.945-i*.04,[110,220,300,220][i]));});
// Everything here is placed as it is in the 802; q.top and q.z move the lot to where another aircraft's panel is
function agCockpit({add,tube:tube0},A,rings,q,panel){
 const G=new THREE.Group();G.position.set(0,q.top-APN.top,q.z-APN.z);acIn.add(G);const acInAdd=o=>G.add(o),part=(w,h,d,m,x,y,z,p=G)=>{const o=box(w,h,d,m,x,y,z,p);o.castShadow=true;return o;},piv=(x,y,z,p=G)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;},tube=(a,b,r,m,p=G)=>tube0(a,b,r,m,p);
 {const g=new THREE.PlaneGeometry(APN.w,APN.h),m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:panel,emissive:0x0c0d0f,side:THREE.DoubleSide}));m.position.set(0,APN.top-APN.h/2,APN.z);acInAdd(m);part(1.14,.03,.30,mat.dark,0,APN.top+.012,APN.z-.13);}
 const need=(x,y,L,w,f,c=mat.dial)=>{const n=new THREE.Group();n.position.set(x,y,APN.z+.004+w*.2);acInAdd(n);box(w,L*1.2,.0008,c,0,L*.4,0,n);gauges.push(()=>{n.rotation.z=-f()*D;});return n;},frac=(v,m)=>-130+260*clamp(v/m,0,1.05);
 need(-.40,1.10,.050,.0036,()=>lerpTab(ATSI,(S.tel.ias||0)*2.237));const altf=()=>Math.max(0,S.pos.y-A.h0)*3.281;need(-.235,1.10,.030,.007,()=>altf()/10000*360);need(-.235,1.10,.054,.0034,()=>altf()/1000*360);
 need(.235,1.10,.046,.0034,()=>frac(S.tq||0,q.tq[0]));need(.385,1.10,.046,.0034,()=>frac(S.rpm,q.np[0]));need(.20,.945,.032,.003,()=>frac(S.engineOut?0:62+40*S.thrEff,110));need(.31,.945,.032,.003,()=>frac(S.engineOut?60:520+250*S.thrEff,1000));need(.42,.945,.032,.003,()=>frac(CFG.fuel,q.fu));
 {const b=new THREE.Mesh(new THREE.CircleGeometry(.0085,12),mat.dark);b.position.set(-.3175,.985,APN.z+.003);acInAdd(b);gauges.push(()=>{b.position.x=-.3175+clamp(S.tel.ball||0,-1,1)*.045;});}
 {const c=document.createElement('canvas');c.width=200;c.height=120;const t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(.20,.12),new THREE.MeshBasicMaterial({map:t}));m.position.set(.005,1.115,APN.z+.004);acInAdd(m);let was='';gauges.push(()=>{const cv=typeof JO!=='undefined'?JO.cover:2,s=(cv?'LEVEL '+cv:'SALVO')+'|'+Math.round((S.hop||0)/10)*10+' L';if(s===was)return;was=s;const g=c.getContext('2d');g.fillStyle='#06140c';g.fillRect(0,0,200,120);g.fillStyle='#5dff9a';g.textAlign='center';g.font='800 34px monospace';const [a,b]=s.split('|');g.fillText(a,100,46);g.fillText(b,100,96);t.needsUpdate=true;});}
 {const T=[],w=rings[6].map(([x,y,z])=>[x*.985,y-.008,z+.12]);for(let j=1;j<w.length-1;j++)T.push([w[0],w[j],w[j+1],0x23272c]);const o=add(T);o.material=new THREE.MeshLambertMaterial({color:0x23272c,side:THREE.DoubleSide});}
 part(1.1,.02,2.0,mat.dark,0,q.fl-q.top+APN.top,2.3);part(.07,.065,.06,mat.dark,0,APN.top+.06,APN.z-.05);
 const px=q.px||0;{part(.52,.10,.50,mat.dark,px,.42,2.45);const b=part(.50,.80,.08,mat.dark,px,.84,2.74);b.rotation.x=.14;const sb=q.sk??-.38,sh=.57-sb,k=piv(px,sb,1.98);tube([0,0,0],[0,sh,.08],.016,mat.dark,k);part(.045,.14,.045,mat.tyre,0,sh+.07,.085,k);part(.02,.02,.02,mat.red,0,sh+.15,.06,k);sticks.push(k);}
 part(.14,.05,.40,mat.dark,-.50,.70,2.05);{const o=new THREE.Group();acInAdd(o);tube([-.50,.70,0],[-.50,.88,0],.010,mat.metal,o);const b=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),mat.dark);b.position.set(-.50,.90,0);o.add(b);gauges.push(()=>{o.position.z=2.16-S.thrEff*.22+(S.revEff||0)*.08;});}
 head=new THREE.Group();G.add(head);{const g=piv(px,.55,2.45,head),k=.85+CFG.pilot/85*.15;part(.40*k,.50,.24*k,mat.shirt,0,.36,0,g);const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.115,1),mat.skin);h.position.set(0,.80,-.02);g.add(h);const c=new THREE.Mesh(new THREE.SphereGeometry(.145,14,10,0,7,0,1.75),mat.white);c.position.set(0,.82,0);g.add(c);part(.17,.06,.02,mat.dark,0,.81,-.135,g);}
}
