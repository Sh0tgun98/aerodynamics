// ---------- aircraft model: S-6ES taildragger, measured off the RANS factory three-view (airframe coords, nose -z; inner group offset so the CG is the origin) ----------
const ac=new THREE.Group();scene.add(ac);
const C={w:0xf3f1ec,r:0xd92b38,n:0x1d3557,d:0x2a2f36,g:0xd9d6cd,m:0x9aa3ab};
const vcM=new THREE.MeshLambertMaterial({vertexColors:true});
const glassM=new THREE.MeshLambertMaterial({color:0x5d9cc0,transparent:true,opacity:0.38,depthWrite:false,side:THREE.DoubleSide});
mat.metal=M(C.m);mat.fabric=M(C.g);mat.cabin=M(0x59636e);mat.shirt=M(0x3f6f9e);mat.shirt2=M(0x8a5a3c);mat.skin=M(0xd9a679);mat.dial=M(0xe9eef2);
// triangle soup -> flat-shaded mesh. tris: [a,b,c,colour]; winding fixed by signed volume
function soup(tris,m=vcM){let vol=0;for(const [a,b,c] of tris)vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
 const P=[],Cc=[],k=new THREE.Color();for(const [a,b,c,col] of tris){P.push(...a,...(vol<0?c:b),...(vol<0?b:c));k.set(col??C.w);for(let i=0;i<3;i++)Cc.push(k.r,k.g,k.b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.computeVertexNormals();
 const o=new THREE.Mesh(g,m);o.castShadow=m===vcM;return o;}
// rings of equal length; col(i,j) returns a colour, or null to leave the panel out
function loftTris(rings,col,cap=true){const T=[],n=rings[0].length;
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const c=col(i,j);if(c===null)continue;const a=rings[i][j],b=rings[i][(j+1)%n],d=rings[i+1][j],e=rings[i+1][(j+1)%n];T.push([a,b,e,c],[a,e,d,c]);}
 if(cap)for(const [i,f] of[[0,0],[rings.length-1,1]]){const R=rings[i],c=col(Math.min(i,rings.length-2),0)??C.w;for(let j=1;j<n-1;j++)T.push(f?[R[0],R[j],R[j+1],c]:[R[0],R[j+1],R[j],c]);}
 return T;}
// thin plate from a convex outline in the plane given by map(u,v,t)
function plate(pts,t,map,col=C.w){const a=pts.map(p=>map(p[0],p[1],t/2)),b=pts.map(p=>map(p[0],p[1],-t/2));return loftTris([a,b],()=>col);}
const AF=[[0,0],[0.025,0.038],[0.1,0.07],[0.3,0.088],[0.55,0.072],[0.78,0.04]],AFb=[[0.78,-0.018],[0.4,-0.03],[0.1,-0.032],[0.02,-0.02]];
mat.face=M(0x14181d);let needles=[],sticks=[];const innerM=new THREE.MeshLambertMaterial({color:0x77808a,side:THREE.BackSide});
let wingL,wingR,legL,legR;let acIn,ailL,ailR,flL,flR,elev,rud,tw,prop,blades,disc,head;
// low-pressure tyre with a rounded section, on a small hub
function balloon(p,x,y,z,R,w){w/=2;const pr=[[0.10*Math.min(1,R/0.26),-w*.62],[R*.55,-w*.96],[R*.78,-w],[R*.94,-w*.72],[R,-w*.30],[R,w*.30],[R*.94,w*.72],[R*.78,w],[R*.55,w*.96],[0.10*Math.min(1,R/0.26),w*.62]].map(([a,b])=>new THREE.Vector2(a,b)),h=Math.min(0.098,R*.42);
 const o=new THREE.Mesh(new THREE.LatheGeometry(pr,26),mat.balloon=mat.balloon||new THREE.MeshLambertMaterial({color:0x222222,side:THREE.DoubleSide}));o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;p.add(o);
 for(const [r,l,mm] of[[h,w*1.3,mat.metal],[h*.3,w*1.45,mat.dark]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,16),mm);c.rotation.z=Math.PI/2;c.position.set(x,y,z);p.add(c);}}
// 11 in soft tailwheel on a wide fork. y0, r0: the standard wheel it replaces
function bigTail(tube,tw,y0,r0,z){const y=y0-(0.14-r0)*0.6,yt=Math.max(y+0.165,0.02);balloon(tw,0,y,z,0.14,0.115);for(const s of[-1,1])tube([s*0.068,yt,-0.01],[s*0.068,y,z],0.010,mat.metal,tw);tube([-0.068,yt,-0.01],[0.068,yt,-0.01],0.012,mat.metal,tw);}
// vortex generators: rows of small angled tabs, dropped on to whatever wing is there
function vgTabs(){acIn.updateMatrixWorld(true);const rc=new THREE.Raycaster(),A=sim.AC,b2=A.span/2,q=A.plane,dih=q.dih*D,n=30,V3=THREE.Vector3,up=new V3(0,1,0).applyQuaternion(ac.getWorldQuaternion(new THREE.Quaternion())),dn=up.clone().negate();
 for(const [g,s] of[[wingL,-1],[wingR,1]]){const T=[],L=g.matrixWorld.clone().invert(),hit=(x,z)=>{const o=acIn.localToWorld(new V3(s*x,q.wy+1.2,z));rc.set(o,dn);const h=rc.intersectObject(g,true)[0];return h?h.point.applyMatrix4(L):null;};
  for(let i=0;i<n;i++){const x=0.75+(b2-1.15)*i/(n-1);let le=null;for(let z=q.LE-0.25;z<q.LE+0.5;z+=0.02)if(hit(x,z)){le=z;break;}if(le===null)continue;const a=(i%2?1:-1)*0.26,z0=le+0.10,l=0.045,p=hit(x,z0),e=hit(x+Math.sin(a)*l,z0+l);if(!p||!e)continue;
   const p2=p.clone(),e2=e.clone();p2.y+=0.012;e2.y+=0.026;const c=0x30363c;for(const [u,v,w] of[[p,e,e2],[p,e2,p2],[e,p,e2],[e2,p,p2]])T.push([u.toArray(),v.toArray(),w.toArray(),c]);}
  if(T.length)g.add(soup(T));}}
function buildModel(){buildAc();if(CFG.vg)vgTabs();}
function buildAc(){
 if(acIn){ac.remove(acIn);acIn.traverse(o=>o.geometry&&o.geometry.dispose());}
 acIn=new THREE.Group();ac.add(acIn);needles=[];sticks=[];
 const A=sim.AC,W=A.W,E=A.E,b2=W.span/2,fi=0.55,LE=-0.30,ch=y=>W.cr+(W.ct-W.cr)*y/b2,four=E.hp>=80;
 acIn.position.copy(A.cg).multiplyScalar(-1);
 const add=(tris,p=acIn)=>{const o=soup(tris);p.add(o);return o};
 const part=(w,h,d,m,x,y,z,p=acIn)=>{const o=box(w,h,d,m,x,y,z,p);o.castShadow=true;return o};
 const piv=(x,y,z,p=acIn)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
 const tube=(a,b,r,m,p=acIn)=>{const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),m);
  o.position.copy(va).add(vb).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;p.add(o);return o};
 // flat strut: chord c along z, thickness t along x
 const blade=(a,b,c,t,col)=>add(loftTris([a,b].map(([x,y,z])=>[[x-t/2,y,z-c/2],[x+t/2,y,z-c/2],[x+t/2,y,z+c/2],[x-t/2,y,z+c/2]]),()=>col));
 gauges=[];if(A.id==='cub')return cubModel({add,part,piv,tube,blade,A,E});if(A.id==='cat')return catModel({add,part,piv,tube,blade,A,E});if(A.id==='paw')return pawModel({add,part,piv,tube,blade,A,E});if(A.id==='at8')return at8Model({add,part,piv,tube,blade,A,E});if(AGM[A.id])return agModel({add,part,piv,tube,A,E});
 // --- fuselage stations: z, half width, top, belt (bottom of glazing, then side stringer), stripe top, stripe bottom, bottom
 const HS=0.4167; // rudder hinge slope from the drawing (dz/dy)
 const F=[[-1.475,0.20,0.265,0.19,0.13,0.10,0.045],[-1.43,0.36,0.325,0.19,0.08,0.03,-0.05],[-1.26,0.43,0.356,0.20,0.03,-0.05,-0.165],[-0.769,0.49,0.396,0.274,-0.02,-0.11,-0.307],
  [-0.28,0.55,0.735,-0.073,-0.12,-0.20,-0.317],[0.455,0.56,0.745,-0.073,-0.12,-0.20,-0.317],[0.842,0.53,0.655,0.172,-0.08,-0.16,-0.272],
  [1.80,0.364,0.605,0.244,0.02,-0.055,-0.165],[2.75,0.20,0.545,0.315,0.11,0.045,-0.058],[3.678,0.035,0.462,0.385,0.215,0.165,0.05]];
 const ring=([z,w,t,be,s1,s2,bo],k,all)=>{const sh=z>-0.5&&z<0.8,h=[[0,t],[w*(sh?0.93:0.88),t-(sh?0.03:0.045)],[w,be],[w,s1],[w,s2],[w,bo+0.05*(z<3?1:0.4)],[w*0.88,bo]];
  const f=([x,y])=>[x,y,k===all-1?3.678+(y-0.05)*HS:z];return[...h.map(f),f([0,bo]),...h.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map((f,k)=>ring(f,k,F.length)),band=j=>j<7?j:13-j,N=F.length-1;
 const glass=(i,b)=>b<=1&&i>=3&&i<=5;
 const paint=(i,b)=>i<=2?(b===3?C.n:b===2&&i===2?C.w:b>=4&&i===2?C.w:C.r):b===3?(i>=6?C.n:C.r):C.w;
 const skin=loftTris(rings,(i,j)=>glass(i,band(j))?null:paint(i,band(j)));
 const sk=add(skin);const lin=new THREE.Mesh(sk.geometry,innerM);acIn.add(lin); // same skin seen from inside
 const gl=soup(loftTris(rings,(i,j)=>glass(i,band(j))?C.w:null,false),glassM);acIn.add(gl);
 const P=(i,j)=>rings[i][j];
 // cabin tubes along the edges of the glazing, front and rear posts, roof bows
 for(const [a,b] of[[1,2],[13,12]]){for(const i of[3,4,5]){tube(P(i,a),P(i+1,a),0.009,mat.dark);tube(P(i,b),P(i+1,b),0.009,mat.dark);}
  tube(P(3,a),P(3,b),0.009,mat.dark);tube(P(4,a),P(4,b),0.010,mat.dark);tube(P(6,a),P(6,b),0.010,mat.dark);
  const s=a===1?1:-1;part(0.02,0.025,0.11,mat.dark,s*0.565,-0.10,0.36);tube([s*0.557,-0.073,-0.28],[s*0.553,-0.27,-0.24],0.006,mat.metal);tube([s*0.553,-0.27,-0.24],[s*0.555,-0.27,0.50],0.006,mat.metal);tube([s*0.555,-0.27,0.50],[s*0.545,0.10,0.76],0.006,mat.metal);}
 for(const i of[4,6])tube(P(i,1),P(i,13),0.010,mat.dark);tube(P(3,1),P(3,13),0.009,mat.dark);
 // --- cowl: twin inlets, louvres, stub exhaust, radiator on the liquid-cooled engines
 for(const s of[-1,1]){part(0.13,0.075,0.02,mat.dark,s*0.145,0.155,-1.478);for(let k=0;k<4;k++){const l=part(0.15,0.012,0.028,mat.dark,s*0.13,0.357+k*0.006,-1.10+k*0.075);l.rotation.x=-0.08;}}
 tube([0.06,-0.18,-1.02],[0.08,-0.385,-0.99],0.03,mat.metal);
 if(E.name!=='Rotax 503')part(0.40,0.10,0.26,mat.dark,0,-0.235,-1.12-0.02*four);
 // --- wings: constant thickness aft to the hinge line at 84% chord, rounded leading-edge tip corner, 5 deg incidence
 const dih=2.5*D,cc=0.84,inc=5*D;
 const sec=(x,c,le=0,k=1,g=1)=>[...AF,...AFb].map(([u,v])=>[x,v*1.58*k*g+(1-k)*0.02,le+u/0.78*(cc*c-le)]);
 for(const s of[-1,1]){
  const pd=piv(0,0.62,LE),pin=new THREE.Group();pd.rotation.z=s*dih;pd.add(pin);if(s<0)wingL=pd;else wingR=pd;pin.rotation.x=inc;const x0=0.565,X=v=>s*v;
  const sq=CFG.wing!=='std',q=sq?[[x0,0,1],[b2-1.05,0,1],[b2-0.80,0,1],[b2-0.72,0,1],[b2-0.20,0,1],[b2-0.11,0.015,0.92],[b2-0.05,0.06,0.72],[b2-0.015,0.12,0.5],[b2,0.20,0.3]]:[[x0,0,1],[b2-1.25,0,1],[b2-1.0,0,1],[b2-0.92,0,1],[b2-0.53,0,1],[b2-0.30,0.05,0.93],[b2-0.13,0.19,0.75],[b2-0.03,0.42,0.5],[b2,0.66,0.28]];
  add(loftTris(q.map(([x,l,k])=>sec(X(x),ch(x),l,k)),i=>[C.w,C.n,C.w,C.r,C.r,C.r,C.r,C.r][i]),pin);
  for(let x=x0+0.27;x<b2-(sq?1.1:1.3);x+=sq?0.33:0.49)add(loftTris([sec(X(x-0.013),ch(x),0,1,1.03),sec(X(x+0.013),ch(x),0,1,1.03)],()=>C.g),pin);
  {const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.02,12),mat.dark);cap.position.set(X(0.73),0.13,0.53);pin.add(cap);}
  const surf=(ya,yb,col)=>{const za=cc*ch(ya),zb=cc*ch(yb),k=(zb-za)/(yb-ya),o=piv(X(ya),0.008,za,pin);o.rotation.y=-s*Math.atan(k);const L=Math.hypot(yb-ya,zb-za),h=new THREE.Group();o.add(h);
   const r=(x,c)=>[[x,0.036,0.01],[x,-0.024,0.01],[x,-0.012,c*(1-cc)*0.97],[x,-0.002,c*(1-cc)*0.97]];add(loftTris([r(0,ch(ya)),r(s*L,ch(yb))],()=>col),h);return h;};
  const fl=surf(x0,fi*b2-0.012,C.w),ai=surf(fi*b2+0.012,b2-0.02,C.r);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  // V struts to 62% span: front strut vertical in side view on the front spar, rear strut to the rear spar; vertical jury struts
  const wy=(x,z)=>0.62+x*Math.tan(dih)-(z-LE)*Math.sin(inc)-0.035,ys=b2*0.62,lo=[s*0.545,-0.275,-0.205],f=[s*ys,wy(ys,-0.21),-0.21],zr=LE+0.80*ch(ys),r=[s*ys,wy(ys,zr),zr];
  blade(lo,f,0.075,0.028,C.w);blade([lo[0],lo[1],lo[2]+0.04],r,0.065,0.026,C.w);
  const t=(b2*0.352-0.52)/(ys-0.52),mid=p=>p.map((v,i)=>lo[i]+(v-lo[i])*t),jf=mid(f),jr=mid(r),jx=Math.abs(jf[0]);
  tube(jf,[jf[0],wy(jx,jf[2]),jf[2]],0.011,mat.metal);tube(jr,[jr[0],wy(jx,jr[2]),jr[2]],0.011,mat.metal);tube(jf,jr,0.011,mat.metal);
  // faired gear leg, wheel, hub, brake
  const gp=piv(s*0.44,-0.30,-0.106),gi=new THREE.Group();gi.position.set(-s*0.44,0.30,0.106);gp.add(gi);if(s<0)legL=gp;else legR=gp;
  const gl2=(x,y,c,t)=>[[x-t,y,-0.106-c],[x+t,y,-0.106-c],[x+t,y,-0.106+c],[x-t,y,-0.106+c]];add(loftTris([gl2(s*0.44,-0.30,0.066,0.022),gl2(s*0.785,-0.74,0.05,0.016)],()=>C.w),gi);
  const cyl=(rr,w,m,x)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,16),m);o.rotation.z=Math.PI/2;o.position.set(x,-0.766,-0.106);o.castShadow=true;gi.add(o);};
  if(CFG.styre!=='std'){const X=A.plane.ax[0];balloon(gi,s*X,-0.766,-0.106,A.plane.tyre.d/2,A.plane.tyre.w);tube([s*0.78,-0.766,-0.106],[s*X,-0.766,-0.106],0.022,mat.metal,gi);}else{cyl(0.204,0.13,mat.tyre,s*0.865);cyl(0.095,0.145,mat.white,s*0.865);cyl(0.03,0.155,mat.metal,s*0.865);cyl(0.075,0.02,mat.metal,s*0.785);}
  // tailplane, with struts to the lower fuselage and wires to the fin
  add(plate([[0.03,3.07],[0.15,3.09],[1.05,3.42],[1.21,3.56],[1.21,3.795],[0.03,3.795]],0.045,(x,z,t)=>[s*x,0.44+t,z],C.w));
  tube([s*0.12,0.0,2.99],[s*0.76,0.42,3.50],0.013,mat.metal);tube([s*0.76,0.46,3.72],[0,1.12,3.86],0.005,mat.metal);
 }
 elev=piv(0,0.44,3.80);
 for(const s of[-1,1])add(plate([[0.06,0.005],[1.21,0.005],[1.21,0.30],[0.28,0.42],[0.06,0.10]],0.036,(x,z,t)=>[s*x,t,z],C.r),elev);
 // --- swept fin and rudder on a swept hinge line
 const hz=y=>3.678+(y-0.05)*HS,zy=(z,y,t)=>[t,y,z];
 add(plate([[3.046,0.47],[3.474,1.029],[3.698,1.284],[hz(1.284)-0.012,1.284],[hz(0.43)-0.012,0.43]],0.05,zy,C.w));
 const hp=piv(0,0.05,3.678);hp.rotation.x=Math.atan(HS);rud=new THREE.Group();hp.add(rud);
 const sn=Math.sin(Math.atan(HS)),cs=Math.cos(Math.atan(HS)),loc=(z,y,t)=>{const dy=y-0.05,dz=z-3.678;return[t,dy*cs+dz*sn,dz*cs-dy*sn];},te=y=>4.229+(y-0.152)*0.4;
 const rp=(pts,c)=>add(plate(pts,0.042,loc,c),rud);
 rp([[hz(1.0),1.0],[hz(1.284),1.284],[4.52,1.284],[4.60,1.22],[4.616,1.12],[te(1.0),1.0]],C.r);rp([[hz(0.9),0.9],[hz(1.0),1.0],[te(1.0),1.0],[te(0.9),0.9]],C.n);rp([[hz(0.055),0.055],[hz(0.9),0.9],[te(0.9),0.9],[te(0.152),0.152]],C.w);
 // --- tailwheel hung well below the tailpost on its spring
 tube([0,0.08,3.69],[0,-0.03,3.66],0.02,mat.dark);tube([0,-0.03,3.66],[0,-0.10,3.92],0.018,mat.dark);tube([0,-0.10,3.92],[0,-0.19,4.13],0.016,mat.dark);
 for(const s of[-1,1])tube([s*0.09,0.09,3.80],[s*0.09,-0.19,4.13],0.005,mat.metal);
 tw=piv(0,-0.265,4.165);if(CFG.tws==='big')bigTail(tube,tw,0,0.073,0.06);else{const twh=new THREE.Mesh(new THREE.CylinderGeometry(0.073,0.073,0.05,12),mat.tyre);twh.rotation.z=Math.PI/2;twh.position.z=0.06;twh.castShadow=true;tw.add(twh);for(const s of[-1,1])tube([s*0.034,0.06,-0.01],[s*0.034,0,0.06],0.009,mat.metal,tw);}part(0.18,0.014,0.03,mat.metal,0,0.07,-0.01,tw);
 // --- prop
 prop=piv(0,0.15,-1.54);
 const spin=new THREE.Mesh(new THREE.ConeGeometry(0.105,0.21,12),mat.white);spin.rotation.x=-Math.PI/2;spin.position.z=-0.11;prop.add(spin);const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.105,0.05,12),mat.white);hub.rotation.x=Math.PI/2;hub.position.z=0.015;prop.add(hub);
 blades=new THREE.Group();prop.add(blades);const nb=four?3:2,Rp=E.D/2;
 for(let i=0;i<nb;i++){const b=new THREE.Group();b.rotation.z=i*2*Math.PI/nb;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);
  add(loftTris([q(0.08,0.04,0.02,0.8),q(Rp*0.45,0.065,0.012,0.45),q(Rp*0.88,0.048,0.007,0.25),q(Rp*0.9,0.047,0.007,0.25),q(Rp,0.03,0.005,0.2)],(k)=>k<2?(four?C.d:0x8a5a33):C.w),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,28),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:0.14,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 // --- cabin: firewall, panel, seats, sticks, people, baggage
 s6Cockpit({add,part,piv,tube,A,E});
 add(loftTris([[...ring([0.86,0.52,0.64,0.172,-0.08,-0.16,-0.262],0,99)],[...ring([0.87,0.52,0.64,0.172,-0.08,-0.16,-0.262],0,99)]],()=>0x8b949d));
 if(CFG.bag>0)part(0.6,0.12+CFG.bag*0.005,0.30,mat.sock,0,-0.12,0.72);
 head=new THREE.Group();acIn.add(head);
 for(const [x,m,sh] of[[-0.26,CFG.pilot,mat.shirt],[0.26,CFG.pax,mat.shirt2]])if(m>0){const g=piv(x,-0.16,0.30,head),k=0.85+m/85*0.15;part(0.36*k,0.44,0.20*k,sh,0,0.24,0,g);part(0.30*k,0.13,0.42,mat.cabin,0,0.03,-0.25,g);
  for(const s of[-1,1])tube([s*0.18*k,0.40,0],[s*0.08,0.18,-0.34],0.04,sh,g);
  const h=new THREE.Mesh(new THREE.IcosahedronGeometry(0.11,1),mat.skin);h.position.set(0,0.62,-0.02);g.add(h);const c=new THREE.Mesh(new THREE.TorusGeometry(0.115,0.018,5,12,Math.PI),mat.dark);c.position.set(0,0.62,-0.02);g.add(c);for(const s of[-1,1])part(0.04,0.09,0.07,mat.dark,s*0.115,0.61,-0.02,g);}
}
