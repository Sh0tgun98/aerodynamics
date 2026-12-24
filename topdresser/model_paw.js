// ---------- ZK-TPO: PA-25-235 Pawnee D, shape from the owner's handbook three-view, paint from the owner's photo (z=0 is the wing leading edge) ----------
const PASIT=[[0,0],[40,28],[60,62],[80,102],[100,143],[120,184],[140,224],[160,262],[180,300]],PTACH=[[0,225],[5,263],[10,301],[15,339],[20,377],[25,415],[30,453],[35,491]];
const PPN={w:0.72,top:0.70,h:0.30,z:0.98,X:x=>(x+0.36)/0.72*1200,Y:y=>(0.70-y)/0.30*500};
let pawTex=null;
function pawTextures(){if(pawTex)return pawTex;const red='#cf2027';
 // side decal in airframe metres; dir=1 is the right side (nose to the right)
 const side=dir=>canvasTex(2048,360,(g,W,H)=>{const z0=-1.82,z1=4.9,sx=W/(z1-z0),y1=0.75,sy=H/1.25,X=z=>dir>0?(z1-z)*sx:(z-z0)*sx,Y=y=>(y1-y)*sy;
  g.fillStyle=red;g.beginPath();[[-1.82,0.10],[-1.0,0.17],[0.4,0.30],[1.5,0.33],[3.9,0.41],[4.9,0.42],[4.9,-0.06],[3.9,-0.03],[1.5,-0.04],[0.4,-0.03],[-1.0,0.0],[-1.82,0.0]].forEach(([z,y],i)=>i?g.lineTo(X(z),Y(y)):g.moveTo(X(z),Y(y)));g.fill();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fbfaf6';const txt=(s,z,y,h,k)=>{g.save();g.translate(X(z),Y(y));g.scale(sx/sy*k,1);g.font='800 '+h*sy+'px "Gill Sans","Trebuchet MS",Arial,sans-serif';g.fillText(s,0,0);g.restore();};
  txt('TPO',3.40,0.185,0.40,1.0);txt('235',-1.38,0.075,0.12,1.4);});
 const panel=canvasTex(1200,500,(g,W,H)=>{g.fillStyle='#191c1f';g.fillRect(0,0,W,H);const X=PPN.X,Y=PPN.Y,k=1200/0.72;g.textAlign='center';g.textBaseline='middle';
  const T=(s,x,y,px,c='#e9e6da',w=800)=>{g.fillStyle=c;g.font=`${w} ${px}px Arial, sans-serif`;g.fillText(s,x,y);};
  const dial=(x,y,r)=>{const cx=X(x),cy=Y(y),R=r*k;g.fillStyle='#767c82';g.beginPath();g.arc(cx,cy,R*1.07,0,7);g.fill();g.fillStyle='#090b0d';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
   return{cx,cy,R,at:(a,q)=>[cx+Math.sin(a*D)*R*q,cy-Math.cos(a*D)*R*q],tick(a,q0,q1,w,c='#e9e6da'){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...this.at(a,q0));g.lineTo(...this.at(a,q1));g.stroke();},arc(a0,a1,c,q=0.95){g.strokeStyle=c;g.lineWidth=R*0.07;g.beginPath();g.arc(cx,cy,R*q,(a0-90)*D,(a1-90)*D);g.stroke();}};};
  const as=v=>lerpTab(PASIT,v),ta=v=>lerpTab(PTACH,v);
  let d=dial(-0.16,0.60,0.052);d.arc(as(61),as(124),'#3aa35a');d.arc(as(124),as(156),'#d8b53a');d.arc(as(60),as(109),'#f2f0e6',0.86);for(let v=40;v<=180;v+=10)d.tick(as(v),0.72,0.82,v%20?2:4);d.tick(as(156),0.66,1,6,'#e0392b');for(let v=40;v<=180;v+=20)T(v,...d.at(as(v),0.55),19);T('MPH',d.cx,d.cy-d.R*0.28,13);
  d=dial(-0.04,0.60,0.052);for(let v=0;v<50;v++)d.tick(v*7.2,v%5?0.85:0.76,0.93,v%5?1.5:4);for(let v=0;v<10;v++)T(v,...d.at(v*36,0.62),24);T('ALT',d.cx,d.cy-d.R*0.3,13);
  d=dial(0.08,0.60,0.052);d.arc(ta(5),ta(25.75),'#3aa35a');for(let v=0;v<=35;v++)d.tick(ta(v),v%5?0.80:0.72,0.88,v%5?1.5:4);for(let v=0;v<=35;v+=5)T(v,...d.at(ta(v),0.55),19);d.tick(ta(25.75),0.66,1,6,'#e0392b');T('RPM ×100',d.cx,d.cy+d.R*0.3,12);
  d=dial(0.195,0.60,0.046);for(let v=0;v<=5;v++){d.tick(-75+v*30,0.76,0.9,3);d.tick(105+v*30,0.76,0.9,3);}T('OIL PRESS',d.cx,d.cy-d.R*0.34,11);T('OIL TEMP',d.cx,d.cy+d.R*0.38,11);d.tick(40,0,0.68,4,'#e9d98a');d.tick(170,0,0.68,4,'#e9d98a');
  d=dial(-0.265,0.60,0.036);for(let v=0;v<=4;v++)d.tick(-60+v*30,0.7,0.9,3);T('E',...d.at(-60,0.5),16);T('F',...d.at(60,0.5),16);T('FUEL',d.cx,d.cy+d.R*0.45,13);
  g.fillStyle='#e8e4d4';g.fillRect(X(-0.10)-78,Y(0.505)-15,156,30);g.fillStyle='#1b1e21';g.fillRect(X(-0.10)-15,Y(0.505)-15,3,30);g.fillRect(X(-0.10)+13,Y(0.505)-15,3,30);
  const tag=(s,x,y,w,c='#0c0e10',f='#e9e6da')=>{g.fillStyle=c;g.fillRect(X(x)-w/2,Y(y)-13,w,26);T(s,X(x),Y(y),14,f,800);};tag('ZK-TPO',0.03,0.505,92,'#55604e','#e6e2d2');tag('SPINS PROHIBITED',0.175,0.505,170);tag('ROUGH AIR 120 MPH',0.175,0.47,170);tag('FLAPS 109 MPH',-0.10,0.462,150);
  for(let i=0;i<6;i++){g.fillStyle='#050607';g.fillRect(X(0.262)-26+(i%2)*40,Y(0.64)+Math.floor(i/2)*44,24,34);}});
 return pawTex={R:side(1),L:side(-1),panel};}
function pawModel({add,part,piv,tube,blade,A,E}){
 const wy=-0.41,dih=7*D,RED=0xcf2027,WH=0xf5f5f2,GY=0xd2d5d8,tx=pawTextures();gauges=[];
 // stations: z, top, crown half width, crown drop, hood/sill half width and height, side half width and height, bottom
 const F=[[-1.81,0.15,0.13,0.03,0.24,0.07,0.29,-0.04,-0.22],[-1.73,0.225,0.20,0.03,0.33,0.13,0.39,-0.02,-0.35],[-1.55,0.265,0.24,0.035,0.365,0.165,0.43,0.0,-0.42],[-1.0,0.37,0.26,0.04,0.40,0.26,0.46,0.10,-0.45],[0.28,0.62,0.27,0.045,0.41,0.50,0.485,0.36,-0.48],
  [0.92,0.745,0.27,0.045,0.40,0.64,0.49,0.50,-0.49],[1.28,1.155,0.19,0.05,0.335,0.655,0.49,0.51,-0.495],[1.83,1.12,0.19,0.05,0.335,0.64,0.485,0.49,-0.50],[2.31,0.87,0.15,0.05,0.28,0.62,0.43,0.46,-0.41],[2.52,0.80,0.14,0.05,0.255,0.60,0.405,0.44,-0.38],[3.87,0.68,0.05,0.03,0.11,0.54,0.20,0.40,-0.18],[4.85,0.60,0.015,0.01,0.022,0.50,0.03,0.38,-0.035]];
 const ring=([z,t,wt,a,wm,m,w,h,bo])=>{const q=[[0,t],[wt*0.6,t-a*0.25],[wt,t-a],[wm,m],[w,h],[w,(h+bo)/2],[w,bo+0.05],[w*0.86,bo]],f=([x,y])=>[x,y,z];return[...q.map(f),f([0,bo]),...q.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map(ring),band=j=>j<8?j:15-j,glass=(i,b)=>i===5?b<=2:(i===6||i===7)&&b===2;
 const sk=add(loftTris(rings,(i,j)=>glass(i,band(j))?null:WH));acInAdd(new THREE.Mesh(sk.geometry,innerM));
 acInAdd(soup(loftTris(rings,(i,j)=>glass(i,band(j))?0xffffff:null,false),glassM));
 // side decals follow the skin
 for(const s of[1,-1]){const P=[],U=[],z0=-1.82,z1=4.9,v=y=>1-(0.75-y)/1.25,u=z=>s>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0);
  for(let i=0;i<F.length-1;i++)for(const b of[3,4,5]){const q=[rings[i][b],rings[i][b+1],rings[i+1][b+1],rings[i+1][b]].map(([x,y,z])=>[s*(x+0.004),y+(b===3?0.002:0),z]);for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){P.push(...q[k]);U.push(u(q[k][2]),v(q[k][1]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();acInAdd(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:s>0?tx.R:tx.L,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}
 // canopy frames
 const Rg=(i,j)=>rings[i][j];for(const [a,b] of[[2,3],[14-1,13-1]].map(([p,q],n)=>n?[14,13]:[p,q])){tube(Rg(5,b),Rg(6,a),0.014,mat.white);tube(Rg(6,a),Rg(7,a),0.012,mat.white);tube(Rg(6,b),Rg(7,b),0.012,mat.white);tube(Rg(7,a),Rg(7,b),0.016,mat.white);tube(Rg(5,b),Rg(6,b),0.012,mat.white);}
 tube(Rg(5,0),Rg(6,0),0.010,mat.white);tube(Rg(6,2),Rg(6,14),0.012,mat.white);
 // hopper lid, beacon, aerials, tow mirror
 {const o=new THREE.Mesh(new THREE.CylinderGeometry(0.21,0.22,0.03,18),mat.white);o.position.set(0,0.683,0.55);o.rotation.x=0.19;o.castShadow=true;acInAdd(o);const b=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.04,0.09,10),mat.red);b.position.set(0,1.185,1.62);acInAdd(b);}
 tube([0,0.78,2.75],[0,1.12,3.05],0.006,mat.white);tube([0.05,0.71,3.5],[0.05,0.90,3.55],0.005,mat.dark);
 {const m=part(0.10,0.13,0.09,mat.dark,0.47,0.76,1.0);m.rotation.y=-0.3;part(0.075,0.105,0.01,mat.glass,0.455,0.76,1.052).rotation.y=-0.3;tube([0.41,0.65,0.98],[0.46,0.72,1.0],0.010,mat.metal);}
 // cowl openings, exhaust, spinner
 for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.03,16),mat.dark);o.rotation.x=Math.PI/2;o.position.set(s*0.20,0.03,-1.80);acInAdd(o);}
 part(0.22,0.09,0.03,mat.dark,0,-0.17,-1.80);tube([0.27,-0.40,-1.05],[0.28,-0.56,-0.92],0.035,mat.metal);
 // wings: constant chord, metal leading edge, big rounded tips
 const cr=1.60,cc=0.82,b2=5.51,tip=4.63,rt=b2-tip,eT=q=>Math.sqrt(Math.max(0,1-q*q)),sec=(x,le,k,aft=cc*cr)=>[...AF,...AFb].map(([u,v])=>[x,v*1.62*k,le+u/0.78*(aft-le)]),te=k=>cr*(0.42+0.58*eT(k));
 for(const s of[-1,1]){const pd=piv(0,wy,0),pin=new THREE.Group();pd.rotation.z=s*dih;pd.add(pin);pin.rotation.x=1.5*D;if(s<0)wingL=pd;else wingR=pd;const x0=0.44,q=[[x0,0,1]];for(const k of[0,0.35,0.6,0.8,0.92,0.985])q.push([tip+rt*k,cr*0.42*(1-eT(k)),0.35+0.65*eT(k),Math.min(cc*cr,te(k))]);
  add(loftTris(q.map(([x,l,k,a])=>sec(s*x,l,k,a)),()=>WH),pin);
  for(let x=x0+0.34;x<tip;x+=0.34)add(loftTris([sec(s*(x-0.012),0,1.02),sec(s*(x+0.012),0,1.02)],()=>GY),pin);
  part(0.36,0.012,1.05,mat.dark,s*0.74,0.105,0.75,pin); // walkway
  add(plate([[x0,cc*cr],[1.0,cc*cr],[1.0,cr],[x0,cr]],0.035,(x,z,t)=>[s*x,0.012+t,z],WH),pin);
  {const o=[];for(const k of[0,0.25,0.45,0.6,0.72,0.8,0.92,0.985])o.push([tip+rt*k,te(k)]);add(plate([[tip,te(0.985)],...o],0.03,(x,z,t)=>[s*x,0.012+t,z],WH),pin);}
  const surf=(ya,yb)=>{const o=piv(s*ya,0.012,cc*cr,pin),h=new THREE.Group();o.add(h);const r=x=>[[x,0.036,0.01],[x,-0.028,0.01],[x,-0.012,cr*(1-cc)*0.98],[x,-0.002,cr*(1-cc)*0.98]];add(loftTris([r(0),r(s*(yb-ya))],()=>WH),h);return h;};
  const fl=surf(1.01,2.14),ai=surf(2.16,tip-0.01);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  // compression struts run from the upper fuselage down onto the wing, with jury struts
  const Wy=x=>wy+0.10+x*Math.tan(dih),up=[s*0.47,0.44,0.21],f=[s*3.34,Wy(3.34),0.235],r=[s*3.34,Wy(3.34)-0.02,1.02];blade(up,f,0.085,0.035,WH);blade([up[0],up[1],up[2]+0.05],r,0.075,0.032,WH);
  const t=0.51,m=p=>p.map((v,i)=>up[i]+(v-up[i])*t),jf=m(f),jr=m(r),jx=Math.abs(jf[0]);tube(jf,[jf[0],Wy(jx),jf[2]],0.012,mat.white);tube(jr,[jr[0],Wy(jx),jr[2]],0.012,mat.white);tube(jf,[jr[0],Wy(jx),jr[2]],0.010,mat.white);
  // root fairing
  add(loftTris([[-0.10,0.02],[0.25,0.12],[0.9,0.13],[1.7,0.03]].map(([z,h])=>[[s*0.46,-0.36+h,z],[s*0.60,-0.33+h*0.35,z],[s*0.60,-0.43,z],[s*0.46,-0.47,z]]),()=>WH));
  // main gear: hinged vee from the lower longeron, shock strut to the centreline, 8.00-6 tyres
  const gp=piv(s*0.42,-0.50,-0.07),gi=new THREE.Group();gi.position.set(-s*0.42,0.50,0.07);gp.add(gi);if(s<0)legL=gp;else legR=gp;const ax=[s*0.96,-0.945,-0.07];
  tube([s*0.42,-0.48,-0.10],ax,0.024,mat.white,gi);tube([s*0.42,-0.48,0.33],ax,0.022,mat.white,gi);tube([s*0.02,-0.50,-0.07],ax,0.020,mat.white,gi);tube([s*0.22,-0.595,-0.07],[s*0.58,-0.765,-0.07],0.036,mat.metal,gi);
  const cyl=(rr,w,mm,x)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,20),mm);o.rotation.z=Math.PI/2;o.position.set(s*x,-0.945,-0.07);o.castShadow=true;gi.add(o);};cyl(0.25,0.13,mat.tyre,1.067);cyl(0.215,0.20,mat.tyre,1.067);cyl(0.09,0.205,mat.metal,1.067);
  // tailplane, tip horn balances on the elevator, brace struts below and wires above
  add(plate([[0.03,4.17],[0.5,4.22],[0.85,4.33],[1.09,4.46],[1.09,4.885],[0.03,4.885]],0.045,(x,z,t)=>[s*x,0.51+t,z],WH));tube([s*0.95,0.54,4.62],[0,1.22,4.86],0.006,mat.metal);tube([s*0.95,0.48,4.62],[s*0.05,0.0,4.55],0.013,mat.white);tube([s*0.6,0.54,4.32],[0,1.0,4.55],0.005,mat.metal);}
 elev=piv(0,0.51,4.90);for(const s of[-1,1]){const m=(x,z,t)=>[s*x,t,z];add(plate([[0.10,0.005],[1.11,0.005],[1.11,0.43],[0.85,0.52],[0.55,0.53],[0.32,0.46],[0.16,0.28]],0.04,m,WH),elev);add(plate([[1.112,-0.42],[1.30,-0.28],[1.42,-0.10],[1.448,0.05],[1.40,0.22],[1.27,0.36],[1.112,0.43]],0.04,m,WH),elev);}
 // fin and rudder: red with a white leading edge, white horn and white foot
 const zy=(z,y,t)=>[t,y,z];add(plate([[4.02,0.68],[4.16,0.75],[4.32,0.98],[4.60,1.245],[4.895,1.245],[4.895,0.40],[4.2,0.52]],0.05,zy,WH));add(plate([[4.40,0.62],[4.895,1.14],[4.895,0.42],[4.5,0.50]],0.056,zy,RED));
 add(plate([[4.35,0.42],[4.895,0.42],[4.895,-0.03],[4.55,-0.06]],0.05,zy,RED));
 rud=piv(0,0,4.905);add(plate([[0,0.30],[0,1.13],[0.10,1.30],[0.20,1.37],[0.36,1.10],[0.48,0.80],[0.53,0.48],[0.50,0.30]],0.042,zy,RED),rud);add(plate([[0,0.30],[0.50,0.30],[0.44,0.16],[0.28,0.03],[0.02,-0.02]],0.042,zy,WH),rud);add(plate([[-0.30,1.26],[-0.18,1.50],[-0.02,1.60],[0.10,1.53],[0.20,1.37],[0.10,1.30],[0,1.26]],0.043,zy,WH),rud);
 // leaf spring, tailwheel, tow hook and a length of rope
 for(const o of[-0.015,0.015])tube([o*2,-0.05,4.60],[0,-0.11,5.10],0.014,mat.dark);tw=piv(0,-0.09,5.13);if(CFG.tws==='big')bigTail(tube,tw,-0.092,0.115,0.07);else{const o=new THREE.Mesh(new THREE.CylinderGeometry(0.115,0.115,0.075,14),mat.tyre);o.rotation.z=Math.PI/2;o.position.set(0,-0.092,0.07);o.castShadow=true;tw.add(o);for(const s of[-1,1])tube([s*0.05,0,-0.01],[s*0.05,-0.09,0.07],0.011,mat.metal,tw);}
 part(0.07,0.06,0.14,mat.dark,0,-0.04,5.22);mat.rope=mat.rope||M(0xc9b27a);tube([0,-0.05,5.28],[0.01,-0.22,5.40],0.009,mat.rope);tube([0.01,-0.22,5.40],[0.03,-0.34,5.52],0.009,mat.rope);
 prop=piv(0,0.03,-1.90);{const sp=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.32,16),mat.white);sp.rotation.x=-Math.PI/2;sp.position.z=-0.05;prop.add(sp);}
 blades=new THREE.Group();prop.add(blades);const Rp=E.D/2;for(let i=0;i<2;i++){const b=new THREE.Group();b.rotation.z=i*Math.PI;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);add(loftTris([q(0.10,0.06,0.026,0.9),q(Rp*0.45,0.085,0.014,0.5),q(Rp*0.88,0.072,0.009,0.28),q(Rp*0.9,0.071,0.009,0.28),q(Rp,0.05,0.005,0.24)],k=>k<2?0x25282d:0xe8e6de),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,28),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 // ---- cockpit
 {const sh=new THREE.Shape(),n=20;sh.moveTo(-0.355,0.40);sh.lineTo(-0.355,0.58);for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);sh.lineTo(0.355*Math.cos(a),0.58+0.11*Math.pow(Math.sin(a),0.6));}sh.lineTo(0.355,0.40);const g=new THREE.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,PPN.X(p.getX(i))/1200,1-PPN.Y(p.getY(i))/500);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx.panel,emissive:0x0c0d0f,side:THREE.DoubleSide}));m.position.z=PPN.z;acInAdd(m);}
 const need=(x,y,L,w,f,c=mat.dial)=>{const n=new THREE.Group();n.position.set(x,y,PPN.z+0.004+w*0.2);acInAdd(n);box(w,L*1.2,0.0008,c,0,L*0.4,0,n);gauges.push(()=>{n.rotation.z=-f()*D;});return n;};
 need(-0.16,0.60,0.036,0.0026,()=>lerpTab(PASIT,(S.tel.ias||0)*2.237));need(0.08,0.60,0.036,0.0026,()=>lerpTab(PTACH,S.rpm/100));const altf=()=>Math.max(0,S.pos.y-A.h0)*3.281;need(-0.04,0.60,0.022,0.005,()=>altf()/10000*360);need(-0.04,0.60,0.040,0.0024,()=>altf()/1000*360);need(-0.265,0.60,0.024,0.0024,()=>-60+120*Math.min(1,CFG.fuel/136));
 {const b=new THREE.Mesh(new THREE.CircleGeometry(0.0072,12),mat.dark);b.position.set(-0.10,0.505,PPN.z+0.003);acInAdd(b);gauges.push(()=>{b.position.x=-0.10+clamp(S.tel.ball||0,-1,1)*0.036;});}
 {const T=[],q=rings[5].map(([x,y])=>[x*0.985,y-0.006,0.925]);for(let j=1;j<q.length-1;j++)T.push([q[0],q[j],q[j+1],0x23272c]);const o=add(T);o.material=new THREE.MeshLambertMaterial({color:0x23272c,side:THREE.DoubleSide});}
part(0.80,0.02,1.2,mat.dark,0,-0.40,1.45);
 // compass on the glareshield
 part(0.07,0.065,0.06,mat.dark,0,0.745,1.02);
 {part(0.46,0.08,0.44,mat.dark,0,0.12,1.62);const b=part(0.44,0.66,0.06,mat.dark,0,0.45,1.86);b.rotation.x=0.14;const k=piv(0,-0.36,1.26);tube([0,0,0],[0,0.62,0.06],0.013,mat.dark,k);part(0.04,0.13,0.04,mat.tyre,0,0.67,0.065,k);sticks.push(k);}
 tube([-0.40,0.36,1.10],[-0.40,0.36,1.60],0.008,mat.metal);{const o=new THREE.Mesh(new THREE.SphereGeometry(0.022,10,8),mat.dark);o.position.set(-0.385,0.40,1.3);acInAdd(o);gauges.push(()=>{o.position.z=1.42-S.thrEff*0.18;});}
 tube([-0.36,-0.1,1.55],[-0.36,0.28,1.38],0.013,mat.red); // hopper gate handle
 head=new THREE.Group();acInAdd(head);
 {const m=CFG.pilot,g=piv(0,0.19,1.70,head),k=0.85+m/85*0.15,sh=mat.shirt;part(0.36*k,0.46,0.20*k,sh,0,0.24,0,g);part(0.30*k,0.13,0.44,mat.cabin,0,0.03,-0.26,g);for(const s of[-1,1])tube([s*0.18*k,0.40,0],[s*0.06,0.14,-0.36],0.04,sh,g);
  const h=new THREE.Mesh(new THREE.IcosahedronGeometry(0.11,1),mat.skin);h.position.set(0,0.63,-0.02);g.add(h);const c=new THREE.Mesh(new THREE.TorusGeometry(0.115,0.018,5,12,Math.PI),mat.dark);c.position.set(0,0.63,-0.02);g.add(c);for(const s of[-1,1])part(0.04,0.09,0.07,mat.dark,s*0.115,0.62,-0.02,g);}
}
