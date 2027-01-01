// ---------- Air Tractor AT-502B, Thrush 510 and Cresco: one builder, three sets of measurements (z=0 is the wing leading edge). Made-up registrations and markings, no logos ----------
// 502: read off the maker's dimensioned drawing. Thrush: off a photograph and a small three-view, scaled to the published length and span. Cresco: off a three-view and a photograph, the same way
// F: z, top, crown half width, crown drop, sill half width and height, side half width and height, bottom. Rings 6-10 are the glazing
const AGM={
at5:{col:{b:0xf5f3ec,t:0xc22a2f,l:0xf5f3ec,f:0xc22a2f,g:0xd8d5cb,s:0xc22a2f},css:['#c22a2f','#f0b429'],id:'FBL',tag:'FIRE',idz:4.25,idy:.50,idh:.30,tex:[-2.95,6.6,1.0,1.5],
 F:[[-2.95,.55,.15,.04,.26,.42,.30,.30,.06],[-2.55,.66,.21,.05,.35,.44,.39,.24,-.20],[-1.5,.80,.26,.06,.45,.50,.51,.20,-.28],[-.40,.95,.31,.07,.53,.60,.62,.20,-.36],[.35,1.06,.33,.08,.58,.66,.66,.20,-.38],[.90,1.17,.33,.08,.59,.72,.66,.24,-.40],
  [1.10,1.20,.32,.08,.59,.77,.66,.26,-.40],[1.62,1.67,.26,.07,.57,.77,.65,.28,-.36],[1.85,1.745,.26,.07,.56,.77,.64,.29,-.33],[2.33,1.66,.25,.07,.53,.77,.60,.30,-.28],[2.76,1.38,.21,.07,.46,.77,.53,.31,-.24],[3.10,1.10,.15,.05,.40,.76,.47,.32,-.20],
  [3.45,1.05,.12,.03,.35,.75,.42,.32,-.16],[4.95,.90,.06,.03,.19,.72,.25,.36,.02],[5.95,.80,.025,.01,.05,.66,.09,.40,.17],[6.10,.74,.012,.01,.02,.60,.025,.42,.22]],
 stripe:[[[-2.6,.18],[-1.4,.34],[.4,.56],[2.4,.70],[4.6,.74],[6.1,.76],[6.1,.60],[4.6,.36],[2.4,.20],[.4,.06],[-1.4,-.02],[-2.6,.02]],[[-2.6,-.02],[-1.4,-.06],[.4,.02],[2.4,.15],[4.6,.31],[6.1,.55],[6.1,.50],[4.6,.25],[2.4,.08],[.4,-.06],[-1.4,-.13],[-2.6,-.06]]],
 lid:[0,1.12,.55,.19],bk:(i,b)=>i>=1&&i<=2&&b<=1,exh:[-2.52,.33,.40],int:[-.02,-2.97],scoop:[-1.30,-.29,.62],
 gate:[[-.30,.06,-.40],[-.10,.40,-.56],[.15,.48,-.66],[1.15,.48,-.69],[1.6,.40,-.60],[2.0,.10,-.32]],gb:-.36,
 w:{c:1.829,b2:7.925,wy:-.42,dih:3.5,inc:1.9,x0:.62,tip:7.58,fl:[.66,4.55],ai:[4.58,7.55],wash:2.5,hinges:[1.5,3.0,4.4,5.6,7.0],flash:[6.6,7.0]},
 leg:{s:.56,y:-.40,z:-.17,x:1.562,wy:-1.342,r:.368,strut:0},tail:{y:.75,le:[[.05,5.31],[2.45,5.31],[2.60,5.45]],h:6.0,b:2.60,e:.40,br:[1.5,.70,.16,5.62,5.86]},
 fin:[[4.95,.88],[5.50,2.16],[5.60,2.24],[5.72,1.58],[6.05,1.56],[6.05,.24],[5.6,.60]],rh:6.05,rud:[[0,.22],[0,1.56],[.70,.96],[.69,.41]],rud2:[[-.41,1.58],[-.27,2.29],[-.05,2.30],[.41,2.20],[.55,1.56]],
 tw:[.02,6.02,.31,.18,.18],sp:[.26,5.65],pr:{y:.29,z:-3.05,t:-4,r:.21,l:.41,n:3,tip:0xf0b429},ant:[5.74,2.31],
 pn:{top:1.17,z:1.26,fl:-.34,as:[82,138,153,69,118],tq:[2400,400,'TORQUE',1795,[0,1795]],np:[2500,500,'PROP',2200,[1900,2200]],fu:800,tag:['ZK-FBL','FLAPS 118 MPH MAX','OVER 9,200 LB: 138 MPH MAX','SPINS PROHIBITED']}},
s2r:{col:{b:0xf7f8f8,t:0x1c5fb4,l:0xf7f8f8,f:0x1c5fb4,g:0xd9dcdd,s:0xc3c7ca},css:['#1c5fb4','#6fa3dc'],id:'FBR',tag:'510',idz:4.35,idy:.36,idh:.24,tex:[-2.66,6.6,1.0,1.8],
 F:[[-2.66,.10,.16,.04,.30,-.02,.34,-.10,-.34],[-2.30,.25,.22,.05,.38,.05,.42,-.10,-.40],[-1.78,.38,.26,.06,.45,.13,.49,-.10,-.45],[-1.04,.56,.30,.07,.53,.25,.58,-.12,-.55],[-.04,.74,.33,.08,.60,.38,.67,-.15,-.72],[.80,.85,.34,.08,.63,.48,.70,-.16,-.75],
  [1.49,.94,.34,.08,.63,.61,.70,-.10,-.70],[2.14,1.49,.27,.07,.60,.63,.68,-.05,-.60],[2.50,1.545,.27,.07,.58,.65,.66,.0,-.55],[2.95,1.52,.26,.07,.54,.67,.62,.02,-.46],[3.70,1.24,.20,.06,.44,.68,.52,.08,-.34],[4.20,1.00,.14,.05,.36,.66,.42,.15,-.24],
  [4.91,.74,.08,.03,.26,.58,.31,.22,-.11],[5.6,.68,.04,.02,.14,.54,.18,.28,-.03],[6.05,.62,.015,.01,.04,.50,.06,.30,.03]],
 stripe:[[[-.95,-.55],[-.35,-.05],[.6,.28],[1.7,.42],[3.2,.44],[1.9,.33],[1.0,.12],[.35,-.18],[.0,-.50],[-.2,-.72]],[[.12,-.50],[.55,-.16],[1.2,.10],[2.2,.27],[3.2,.34],[2.1,.20],[1.3,-.02],[.75,-.30],[.45,-.62]]],
 lid:[0,.80,.45,.13],bk:(i,b)=>0,mt:(i,b)=>(i===4||i===5)&&b<=2,exh:[-2.36,-.05,.42],int:[-.36,-2.62],scoop:null,
 gate:[[-.10,.06,-.76],[.10,.40,-.92],[.35,.50,-1.02],[1.35,.50,-1.02],[1.8,.42,-.90],[2.2,.10,-.62]],gb:-.70,
 w:{c:2.341,b2:7.24,wy:-.58,dih:3.5,inc:1.6,x0:.66,tip:6.98,fl:[.70,4.10],ai:[4.13,6.95],wash:2.0,hinges:[1.5,2.9,4.1,5.2,6.5],flash:[5.3,6.98]},
 leg:{s:.56,y:-.72,z:.10,x:1.30,wy:-1.462,r:.368,strut:1},tail:{y:.55,le:[[.05,4.92],[1.2,5.05],[2.55,5.38],[2.70,5.55]],h:5.96,b:2.72,e:.50,br:[1.3,.50,-.02,5.40,5.66]},
 fin:[[5.08,.66],[5.56,1.76],[5.70,1.86],[6.05,1.86],[6.05,.30],[5.6,.40]],rh:6.05,rud:[[0,.10],[0,.42],[.77,.42],[.80,.24]],rud2:[[0,.42],[0,1.86],[.55,1.84],[.77,.42]],
 tw:[-.24,5.77,.31,.18,.21],sp:[.02,5.35],pr:{y:-.05,z:-2.80,t:-2,r:.20,l:.36,n:4,tip:0xf5f5f2},ant:[5.7,1.88],
 pn:{top:.95,z:1.70,fl:-.52,as:[87,165,187,83,157],tq:[3000,500,'TORQUE',2396,[0,2200]],np:[2500,500,'PROP',1900,[1700,1900]],fu:900,tag:['ZK-FBR','FLAPS 157 MPH MAX','WATER ABOARD: 120 MPH MAX','SPINS PROHIBITED']}},
// z=0 is the wing leading edge and y=0 the propeller axis. crank: where the wing starts to rise, and by how much
cre:{col:{b:0xf6f7f6,t:0x1f9d63,l:0xf6f7f6,f:0xf6f7f6,g:0xdcdfdd,s:0xf6f7f6},css:['#16181b','#1f9d63'],id:'FBC',tag:'',idz:4.6,idy:.14,idh:.24,tex:[-2.93,7.55,.9,1.7],
 F:[[-2.93,.20,.13,.04,.22,.05,.25,-.08,-.42],[-2.58,.235,.22,.05,.36,.08,.40,-.08,-.52],[-2.2,.25,.26,.06,.45,.08,.48,-.10,-.56],[-1.84,.265,.28,.06,.50,.08,.53,-.10,-.58],[-1.47,.28,.30,.07,.54,.09,.57,-.10,-.61],[-1.20,.32,.33,.07,.56,.12,.60,-.10,-.64],
  [-1.13,.35,.36,.08,.57,.15,.61,-.10,-.64],[-.65,.76,.36,.11,.59,.17,.63,-.10,-.67],[-.30,.775,.36,.11,.60,.17,.63,-.10,-.68],[.0,.76,.37,.12,.60,.17,.63,-.10,-.69],[.04,.745,.37,.12,.60,.17,.63,-.10,-.69],[1.9,.735,.36,.13,.60,.20,.63,-.10,-.69],
  [3.6,.65,.26,.09,.44,.28,.48,.0,-.49],[5.5,.55,.12,.05,.29,.34,.34,.08,-.30],[6.6,.48,.07,.03,.20,.32,.25,.11,-.19],[7.55,.28,.03,.02,.05,.22,.07,.14,.04]],
 stripe:[[[1.5,-.66],[2.2,-.44],[3.0,-.28],[4.2,-.16],[3.3,-.36],[2.6,-.66]],[[2.75,-.66],[3.3,-.42],[4.5,-.20],[3.9,-.40],[3.5,-.55]]],
 lid:[0,.755,.90,0],bk:(i,b)=>i<=5&&b<=2,exh:[-2.50,.0,.42],int:[-.53,-2.92],scoop:null,chin:[[-2.90,.20,-.72],[-2.60,.22,-.74],[-2.25,.20,-.70],[-2.0,.12,-.57]],
 gate:[[.10,.06,-.70],[.30,.36,-.82],[.50,.42,-.90],[1.0,.42,-.90],[1.3,.34,-.82],[1.6,.08,-.71]],gb:-.66,
 w:{c:2.132,b2:6.405,wy:-.42,dih:0,crank:[4.02,8],inc:2,x0:.58,tip:6.10,fl:[.66,4.0],ai:[4.05,6.05],wash:0,hinges:[1.5,2.6,3.6,4.7,5.6],flash:[5.5,6.1]},
 leg:{s:1.72,y:-.50,z:1.06,x:1.87,wy:-1.295,r:.325,strut:2},slab:{y:.36,h:6.92,f:-.30,a:.84,b:2.31},
 fin:[[5.53,.52],[5.99,2.11],[6.10,2.18],[6.66,2.14],[6.66,.42],[6.2,.40]],rh:6.66,rud:null,rud2:[[0,.48],[0,2.14],[.36,2.07],[.58,.48]],
 nw:[-.60,-1.58,-1.39,-1.69,.29],pr:{y:0,z:-2.95,t:0,r:.21,l:.50,n:3,tip:0xf5f5f2},ant:[6.45,2.17],
 pn:{top:.30,z:-.94,fl:-.58,px:-.24,sk:.32,as:[83,162,197,68,135],tq:[2400,400,'TORQUE',1795,[0,1510]],np:[2500,500,'PROP',2200,[1800,2200]],fu:600,tag:['ZK-FBC','FLAPS 135 MPH MAX','NEVER EXCEED 197 MPH','SPINS PROHIBITED']}}};
const agTex={};
function agTextures(id){if(agTex[id])return agTex[id];const M=AGM[id],[z0,z1,y1,hh]=M.tex;
 const side=dir=>canvasTex(2048,360,(g,W,H)=>{const sx=W/(z1-z0),sy=H/hh,X=z=>dir>0?(z1-z)*sx:(z-z0)*sx,Y=y=>(y1-y)*sy;M.stripe.forEach((p,k)=>{g.fillStyle=M.css[k];g.beginPath();const n=p.length,m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];g.moveTo(X(p[0][0]),Y(p[0][1]));for(const q of id==='s2r'?p:p)g.lineTo(X(q[0]),Y(q[1]));g.fill();});
  g.textAlign='center';g.textBaseline='middle';const T=(s,z,y,h,c)=>{g.fillStyle=c;g.font=`900 ${h*sy}px "Gill Sans","Trebuchet MS",Arial,sans-serif`;g.save();g.translate(X(z),Y(y));g.scale(sx/sy,1);g.fillText(s,0,0);g.restore();};T(M.id,M.idz,M.idy,M.idh,id==='at5'?'#fff':id==='cre'?'#16181b':M.css[0]);});
 return agTex[id]={R:side(1),L:side(-1),panel:agPanel(M.pn)};}
function agModel({add,part,piv,tube,A,E}){
 const M_=AGM[A.id],{col:K,F,w:W_,leg:L_,tail:H_,pr:P_}=M_,S2=A.id==='s2r',CR=A.id==='cre',yo=x=>W_.crank?Math.max(0,Math.abs(x)-W_.crank[0])*Math.tan(W_.crank[1]*D):0,tx=agTextures(A.id),BK=0x1c1f22,MT=0xa9adb0;gauges=[];
 const ring=([z,t,wt,a,wm,m,w,h,bo])=>{const lo=Math.min(.10,(h-bo)*.35),q=[[0,t],[wt*.6,t-a*.25],[wt,t-a],[wm,m],[w,h],[w,(h+bo)/2],[w*.98,bo+lo],[w*.80,bo]],f=([x,y])=>[x,y,z];return[...q.map(f),f([0,bo]),...q.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map(ring),band=j=>j<8?j:15-j,glass=(i,b)=>i===6?b<=2:(i>=7&&i<=9)&&b===2;
 const paint=(i,b)=>M_.bk(i,b)?BK:M_.mt&&M_.mt(i,b)?MT:K.b,sk=add(loftTris(rings,(i,j)=>glass(i,band(j))?null:paint(i,band(j))));acIn.add(new THREE.Mesh(sk.geometry,innerM));
 acIn.add(soup(loftTris(rings,(i,j)=>glass(i,band(j))?0xffffff:null,false),glassM));
 {const [z0,z1,y1,hh]=M_.tex;for(const s of[1,-1]){const P=[],U=[],v=y=>1-(y1-y)/hh,u=z=>s>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0);
  for(let i=0;i<F.length-1;i++)for(const b of[3,4,5,6]){const q=[rings[i][b],rings[i][b+1],rings[i+1][b+1],rings[i+1][b]].map(([x,y,z])=>[s*(x+.005),y,z]);for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){P.push(...q[k]);U.push(u(q[k][2]),v(q[k][1]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();acIn.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:s>0?tx.R:tx.L,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}}
 // cockpit frames, hopper lid, beacon, aerial
 const R=(i,j)=>rings[i][j],fy=mat['ag'+A.id]=mat['ag'+A.id]||M(K.b);for(const [a,b] of[[2,3],[14,13]]){tube(R(6,b),R(7,a),.015,fy);for(let i=7;i<10;i++){tube(R(i,a),R(i+1,a),.018,fy);tube(R(i,b),R(i+1,b),.018,fy);}for(const i of[7,9,10])tube(R(i,a),R(i,b),.014,fy);tube(R(6,b),R(7,b),.018,fy);}
 tube(R(6,2),R(7,2),.014,fy);tube(R(6,14),R(7,14),.014,fy);tube(R(7,2),R(7,14),.013,fy);
 {const o=new THREE.Mesh(new THREE.CylinderGeometry(.24,.25,.04,18),S2?mat.metal:fy);o.position.set(...M_.lid.slice(0,3));o.rotation.x=M_.lid[3];o.castShadow=true;acIn.add(o);const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.09,10),mat.red);b.position.set(0,M_.ant[1]+.05,M_.ant[0]);acIn.add(b);const t=R(8,0);tube(t,[.03,t[1]+.28,t[2]+.14],.007,mat.dark);tube(R(7,0),[0,M_.ant[1],M_.ant[0]],.004,mat.metal);}
 // intake, cooler scoop, exhaust stacks
 if(M_.chin){add(loftTris(M_.chin.map(([z,w,b])=>[[-w*1.1,-.44,z],[w*1.1,-.44,z],[w,b+.06,z],[w*.7,b,z],[-w*.7,b,z],[-w,b+.06,z]]),()=>K.b));part(.34,.16,.02,mat.dark,0,-.60,-2.905);}else
 part(.32,.08,.05,mat.dark,0,M_.int[0]+.09,M_.int[1]);if(M_.scoop){const [z,y,l]=M_.scoop,o=add(loftTris([[0,.0],[.12,.12],[.5,.13],[l,.02]].map(([d,h])=>[[-.19,y+.03-d*.09,z+d],[.19,y+.03-d*.09,z+d],[.16,y-d*.09-h,z+d],[-.16,y-d*.09-h,z+d]]),()=>K.b));o.castShadow=true;part(.28,.08,.02,mat.dark,0,y-.07,z+.10);}
 {const [z,y,x]=M_.exh;for(const s of[-1,1]){tube([s*(x-.06),y,z],[s*(x+.12),y-.02,z+.08],.075,mat.metal);tube([s*(x+.12),y-.02,z+.08],[s*(x+.17),y-.03,z+.30],.075,mat.metal);const o=new THREE.Mesh(new THREE.CircleGeometry(.066,12),mat.dark);o.position.set(s*(x+.175),y-.03,z+.325);acIn.add(o);}}
 // fire gate box under the belly (made up: a smaller one than the 802's)
 {const g=M_.gb;add(loftTris(M_.gate.map(([z,w,b])=>[[-w*1.15,g,z],[w*1.15,g,z],[w*1.05,(b+g)/2-.03,z],[w*.7,b+.03,z],[0,b,z],[-w*.7,b+.03,z],[-w*1.05,(b+g)/2-.03,z]]),()=>K.g));const m=M_.gate[2],n=M_.gate[3];for(const s of[-1,1])part(.32,.015,n[0]-m[0]-.05,mat.dark,s*.17,(m[2]+n[2])/2-.005,(m[0]+n[0])/2);}
 // wings: constant chord, squared tips
 const cr=W_.c,b2=W_.b2,cc=.76,sec=(x,le,k,wash,aft=cc*cr)=>[...N44,...N44b].map(([u,v])=>{const z=le+u/.70*(aft-le);return[x,yo(x)+v*cr*k+(z-.5)*Math.tan(wash*D),z];}),ws=x=>W_.wash*Math.abs(x)/b2,tp=W_.tip,e2=b2-tp;
 for(const s of[-1,1]){const pd=piv(0,W_.wy,0),pin=new THREE.Group();pd.rotation.z=s*W_.dih*D;pd.add(pin);pin.rotation.x=W_.inc*D;if(s<0)wingL=pd;else wingR=pd;
  const q=[[W_.x0,0,1],[1.25,0,1],[3,0,1],[W_.fl[1]+.02,0,1],[W_.flash[0],0,1],[W_.flash[1]-.01,0,1],[tp,0,1],[tp+e2*.55,.10,.82],[tp+e2*.85,.24,.60],[b2,.42,.35]];
  add(loftTris(q.map(([x,l,k])=>sec(s*x,l,k,ws(x))),i=>CR?i>5?K.t:K.b:i===4||S2&&i>4?K.t:K.b),pin);
  for(let x=1.3;x<tp-.2;x+=.65)if(x<W_.flash[0]||x>W_.flash[1]&&A.id!=='s2r')add(loftTris([sec(s*(x-.008),0,1.012,ws(x)),sec(s*(x+.008),0,1.012,ws(x))],()=>K.g),pin);
  part(.45,.014,cr*.6,mat.dark,s*.92,cr*.114,cr*.42,pin);
  add(plate([[tp,cc*cr],[tp,cr],[b2-.08,cr],[b2,cr*.85],[b2,cc*cr]],.05,(x,z,t)=>[s*x,yo(x)+.03+t+(z-.5)*Math.tan(ws(x)*D),z],S2||CR?K.t:K.b),pin);
  const surf=(ya,yb,c)=>{const yh=x=>yo(x)+.04+(cc*cr-.5)*Math.tan(ws(x)*D),o=piv(s*ya,yh(ya),cc*cr,pin),h=new THREE.Group();o.add(h);const k=cr/2.068,r=(x,d)=>[[x,d+.085*k,.0],[x,d-.075*k,.0],[x,d-.012,cr*(1-cc)*.98],[x,d+.004,cr*(1-cc)*.98]];add(loftTris([r(0,0),r(s*(yb-ya),yh(yb)-yh(ya))],()=>c),h);return h;};
  const fl=surf(...W_.fl,K.b),ai=surf(...W_.ai,S2?K.t:K.b);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  for(const x of W_.hinges)part(.03,.08,.30,mat.metal,s*x,yo(x)-.09,cr*.75,pin);
  {const w=Math.max(...F.map(f=>f[6]))-.02,y=W_.wy;add(loftTris([[-.12,.02],[.2,.24],[cr*.5,.22],[cr*1.1,.03]].map(([z,h])=>[[s*w,y+.05+h,z],[s*(w+.20),y+.03+h*.35,z],[s*(w+.20),y-.08,z],[s*w,y-.18,z]]),()=>K.b));}
  // main leg
  const gp=piv(s*L_.s,L_.y,L_.z),gi=new THREE.Group();gi.position.set(-s*L_.s,-L_.y,-L_.z);gp.add(gi);if(s<0)legL=gp;else legR=gp;gp.userData.y0=L_.y;const x1=L_.x-.17,y1=L_.wy,zz=L_.z;
  if(L_.strut===2){tube([s*L_.s,L_.y+.06,zz],[s*L_.s,-.86,zz],.075,fy);tube([s*L_.s,-.55,zz],[s*L_.s,y1+.02,zz],.045,mat.metal,gi);tube([s*L_.s,y1,zz],[s*L_.x,y1,zz],.04,mat.metal,gi);tube([s*L_.s,-.84,zz+.10],[s*L_.s,y1+.06,zz+.10],.02,mat.dark,gi);}
  else if(L_.strut){tube([s*.50,L_.y+.05,zz-.20],[s*x1,y1+.02,zz],.055,fy,gi);tube([s*.50,L_.y+.05,zz+.55],[s*x1,y1+.02,zz+.03],.045,fy,gi);tube([s*.20,L_.y-.05,zz],[s*(x1-.10),y1+.10,zz],.035,mat.metal,gi);}
  else{const L=(x,y,c,t)=>[[x-t,y,zz-.0-c],[x+t,y,zz-c],[x+t,y,zz+c],[x-t,y,zz+c]];add(loftTris([L(s*(L_.s-.04),L_.y+.06,.12,.032),L(s*(L_.s+x1)/2,(L_.y+y1)/2+.02,.095,.028),L(s*x1,y1,.075,.024)],()=>K.b),gi);}
  const cyl=(rr,w,m,x)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,24),m);o.rotation.z=Math.PI/2;o.position.set(s*x,y1,zz);o.castShadow=true;gi.add(o);};cyl(L_.r,.15,mat.tyre,L_.x);cyl(L_.r*.88,.26,mat.tyre,L_.x);cyl(.155,.265,mat.white,L_.x);cyl(.055,.28,mat.metal,L_.x);cyl(.12,.06,mat.dark,x1+.03);
  // tailplane, braced from below
  if(H_){const T=H_,z0=T.le[0][1];add(plate([...T.le,[T.b,T.h],[.05,T.h]],.09,(x,z,t)=>[s*x,T.y+t*(1-Math.max(0,z-z0-.3)*.6),z],S2?K.t:K.b));const [bx,by,b0,za,zb]=T.br;tube([s*bx,by,za],[s*.12,b0,za-.04],.022,fy);tube([s*bx,by,zb],[s*.12,b0,zb-.04],.019,fy);}}
 if(M_.slab){const q=M_.slab;elev=piv(0,q.y,q.h);for(const s of[-1,1])for(const [a,b,c] of[[.16,q.b-.18,K.b],[q.b-.18,q.b,K.t]])add(loftTris([a,b].map(x=>[[s*x,0,q.f+(x>q.b-.1?.10:0)],[s*x,.05,q.f+.22],[s*x,.045,.30],[s*x,.006,q.a],[s*x,-.006,q.a],[s*x,-.045,.30],[s*x,-.05,q.f+.22]]),()=>c),elev);} // the whole tailplane moves
 else{elev=piv(0,H_.y,H_.h+.01);for(const s of[-1,1])add(plate([[.12,.005],[H_.b,.005],[H_.b,H_.e],[.28,H_.e]],.05,(x,z,t)=>[s*x,t*(1-z),z],K.t),elev);}
 const zy=(z,y,t)=>[t,y,z];add(plate(M_.fin,.09,zy,K.f));rud=piv(0,0,M_.rh+.01);if(M_.rud)add(plate(M_.rud,.065,zy,S2?K.b:K.f),rud);add(plate(M_.rud2,.067,zy,S2?K.f:K.b),rud);
 // nose leg and steerable wheel, or tail spring and lockable tailwheel
 if(M_.nw){const [y,z,wy,wz,r]=M_.nw;tube([0,y+.18,z+.02],[0,y-.16,z-.01],.06,mat.white);tw=piv(0,y,z);tube([0,-.05,0],[0,-.42,-.03],.042,mat.metal,tw);part(.24,.05,.10,mat.white,0,-.42,-.03,tw);for(const s of[-1,1])tube([s*.11,-.42,-.03],[s*.11,wy-y,wz-z],.022,mat.white,tw);
  for(const [q,w,m] of[[r,.13,mat.tyre],[r*.86,.19,mat.tyre],[.10,.20,mat.white]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(q,q,w,20),m);o.rotation.z=Math.PI/2;o.position.set(0,wy-y,wz-z);o.castShadow=true;tw.add(o);}}
 else{const [y,z,dy,dz,r]=M_.tw,[ay,az]=M_.sp;for(const o of[-.03,.03])tube([o,ay-.02,az],[o*.4,y+.02,z-.02],.024,mat.dark);tw=piv(0,y,z);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.12,18),mat.tyre),h=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.13,14),mat.white);for(const m of[o,h]){m.rotation.z=Math.PI/2;m.position.set(0,-dy,dz);m.castShadow=true;tw.add(m);}for(const s of[-1,1])tube([s*.08,-.02,0],[s*.08,-dy,dz],.020,mat.metal,tw);part(.18,.05,.09,mat.metal,0,-.02,0,tw);}
 prop=piv(0,P_.y,P_.z);prop.rotation.x=P_.t*D;{const sp=new THREE.Mesh(new THREE.ConeGeometry(P_.r,P_.l,20),S2?mat.metal:mat.white);sp.rotation.x=-Math.PI/2;sp.position.z=-P_.l/2+.05;prop.add(sp);const c=new THREE.Mesh(new THREE.CylinderGeometry(P_.r,P_.r,.12,20),sp.material);c.rotation.x=Math.PI/2;c.position.z=.10;prop.add(c);}
 blades=new THREE.Group();prop.add(blades);const Rp=E.D/2;for(let i=0;i<P_.n;i++){const b=new THREE.Group();b.rotation.z=i*2*Math.PI/P_.n;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);add(loftTris([q(.15,.055,.045,1.1),q(.38,.09,.026,.85),q(Rp*.6,.125,.015,.5),q(Rp*.9,.105,.010,.36),q(Rp,.075,.006,.32)],k=>k<3?0x22262b:P_.tip),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,36),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 agCockpit({add,tube},A,rings,M_.pn,tx.panel);
}
